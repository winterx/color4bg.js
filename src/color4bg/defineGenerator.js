import { Plane, Program, Mesh, RenderTarget, Camera, Color } from "../ogl/src/index.js"
import { ColorBg } from "./ColorBg.js"
import { classNameOf } from "./naming.js"
import { loopAngle, loopPath } from "./loop.js"
import { vertexPrelude, fragmentPrelude, feedbackPrelude, defaultVertex, grain } from "./glsl.js"

/**
 * 定义一个背景生成器，返回可以直接 new 的类。
 *
 * 颜色、时间、随机种子、尺寸、参数更新、销毁都由这里负责，生成器只写自己独有的部分。
 * 按写法分三档，由定义里出现的字段决定：
 *
 *   1. 单 shader：只写 fragment
 *   2. 多 pass：  写 passes，可选 output。passes 按顺序绘制到贴图，output 把结果画到屏幕
 *   3. 自由模式： 写 setup，自己往 scene 里放物体。也可以同时用 passes 和 materials
 *
 * 通用字段：
 *   id        名称，如 "curve-gradient"
 *   colors    颜色数量，默认 6
 *   params    可调参数，见下方
 *   uniforms  启动时计算一次的 uniform。对象，或 (bg) => 对象
 *   seed      (bg) => uniforms。启动和 reset 时调用，用 bg.rng() 取随机数
 *   time      (bg) => u_time 的值，默认每个循环转一圈，即 loopAngle(frame)
 *   seeded    false 表示随机种子不影响画面。默认 true
 *   draft     true 表示还没完成：可以从代码里引用，但不进清单，也不单独打包
 *   loop      false 表示动画无法首尾相接，如带 feedback 的 pass。默认 true
 *   frame     (bg) => uniforms。动画每推进一帧时调用，返回值可省略
 *   recolor   (bg) => void。颜色变化时调用，u_color_N 不需要自己更新
 *   resize    (bg) => void。画布尺寸变化时调用
 *   dispose   (bg) => void。销毁时调用，GPU 资源不需要自己释放
 *
 * 单 shader 专有：
 *   fragment  fragment shader
 *   size      先画到多大的贴图上，再拉伸到屏幕。数字，或 (bg) => [宽, 高]。不写则直接画到屏幕
 *   grain     颗粒强度，写了 size 才有效，默认 0
 *   vertex    自定义 vertex shader，不写 size 才有效
 *   geometry  (bg) => Geometry，自定义形状，默认是铺满画布的平面，不写 size 才有效
 *
 * 多 pass 专有：
 *   passes    { 名称: { fragment, size, feedback, float } }，结果贴图是 t_名称
 *               feedback: true 可以用 t_prev 读取自己上一帧的结果，
 *                         u_step 是从启动或 reset 算起的步数，为 0 时应写入初始状态
 *               steps: 8       配合 feedback，每帧演化多少步，默认 1
 *               float: true    使用半精度浮点贴图，设备不支持时自动退回 8 位
 *   output    { fragment, vertex, geometry: (bg) => Geometry }。不写则把最后一个 pass 加颗粒画到屏幕
 *
 * 自由模式专有：
 *   materials { 名称: { fragment, vertex } }，在 setup 里用 bg.materials.名称
 *   setup     (bg) => void。启动和 reset 时调用，调用前场景已清空
 *
 * 让动画首尾相接（循环长度见 loop.js）：
 *   周期运动  sin(u_time)。需要改变快慢时，time 用 loopAngle(frame, 圈数)
 *   噪声      noise(p + u_loop * 速度)，绕一圈回到起点。不要直接用 u_time，否则循环时会跳变
 *   其他      time 用 loopSwing(frame, 距离)，走过去再原路退回
 *
 * 参数 params：{ 名称: { default, min, max, step, label, uniform, fixed, hidden } }
 *   uniform   对应的 uniform 名，或 (值) => uniforms。不写则自己用 bg.options.名称 读取
 *   label     界面上显示的名称，不写则由参数名得出
 *   hidden    可以用 update 修改，但不显示在界面上
 *   fixed     只能在创建时通过构造参数传入，之后不能修改
 *
 * 钩子收到的 bg 就是背景实例，常用的有：
 *   gl scene width height frame rng seed palette options uniforms materials
 *   state     空对象，用来存放生成器自己的数据
 *
 * shader 里可以直接使用，不需要声明：
 *   fragment：vUv u_time u_loop u_resolution u_color_0…N，各 pass 的 t_名称，以及带 feedback 的 pass 里的 t_prev 和 u_step
 *   vertex：  position uv modelViewMatrix projectionMatrix vUv u_time u_loop
 *   params 和 uniforms 里的值需要自己声明，如 uniform float u_scale;
 *   噪声、调色、颗粒等公共函数见 glsl.js
 */
export function defineGenerator(definition) {
	const def = normalize(definition)

	const Class = class extends ColorBg {
		static definition = def

		constructor(params = {}) {
			super(params, def.colors)
			this.name = def.id

			this.state = {}
			this.materials = {}
			// 所有 shader 共用的 uniform，改一处全部生效
			this.uniforms = { u_time: { value: 0 }, u_loop: { value: [0, 0] } }

			this.options = {}
			for (const [key, param] of Object.entries(def.params)) {
				const given = param.fixed ? params[key] : params.options && params.options[key]
				this._setOption(key, given ?? param.default)
			}

			this.start()
		}

		// 场景的尺寸，启动或 reset 时确定
		get width() {
			return this.originW
		}

		get height() {
			return this.originH
		}

		_init() {
			this._setColors()
			this._setUniforms(typeof def.uniforms === "function" ? def.uniforms(this) : def.uniforms)

			this._passCamera = new Camera(this.gl, { left: -0.5, right: 0.5, bottom: -0.5, top: 0.5, zoom: 1 })
			this._passCamera.position.z = 1
			this._passPlane = new Plane(this.gl)
			this._passes = Object.entries(def.passes).map(([name, pass]) => this._createPass(name, pass))

			for (const [name, material] of Object.entries(def.materials)) {
				this.materials[name] = this._createProgram(material, [this.width, this.height])
			}
		}

		_build() {
			this._passes.forEach((pass) => (pass.step.value = 0))
			if (def.seed) this._setUniforms(def.seed(this))
			def.setup(this)
		}

		_createProgram({ vertex = defaultVertex, fragment, feedback }, resolution, own) {
			// 继承共用的 uniform。自己的 u_resolution 默认是绘制目标的尺寸，生成器可以在 uniforms 里覆盖
			const uniforms = Object.assign(Object.create(this.uniforms), own)
			if (!this.uniforms.u_resolution) uniforms.u_resolution = { value: resolution }
			return new Program(this.gl, {
				vertex: vertexPrelude + vertex,
				fragment: fragmentPrelude(def) + (feedback ? feedbackPrelude : "") + fragment,
				uniforms,
			})
		}

		_createPass(name, { fragment, vertex, size, feedback, steps = 1, float }) {
			const resolved = typeof size === "function" ? size(this) : size
			const [width, height] = Array.isArray(resolved) ? resolved : [resolved, resolved]

			// 读取上一帧时不能边读边写同一张贴图，所以用两张轮换
			const targets = Array.from({ length: feedback ? 2 : 1 }, () => new RenderTarget(this.gl, { width, height, ...(float ? floatFormat(this.gl) : {}) }))
			const prev = { value: targets[0].texture }
			const step = { value: 0 }
			const program = this._createProgram({ vertex, fragment, feedback }, [width, height], feedback ? { t_prev: prev, u_step: step } : {})

			const texture = (this.uniforms["t_" + name] = { value: targets[0].texture })
			return { targets, prev, step, texture, feedback, steps, mesh: new Mesh(this.gl, { geometry: this._passPlane, program }) }
		}

		_render(advanced) {
			super._render(advanced)

			this._passes.forEach((pass) => {
				// 有上一帧状态的 pass，暂停时不能继续演化
				if (pass.feedback && !advanced && pass.step.value > 0) return
				for (let i = 0; i < pass.steps; i++) this._renderPass(pass)
			})
		}

		_renderPass(pass) {
			if (pass.feedback) {
				pass.prev.value = pass.targets[0].texture
				pass.targets.reverse()
			}

			const target = pass.targets[0]
			this.gl.clearColor(0.0, 0.0, 0.0, 1)
			this.renderer.render({ scene: pass.mesh, camera: this._passCamera, target })
			pass.texture.value = target.texture
			pass.step.value++
		}

		_animate() {
			this.uniforms.u_time.value = def.time(this)
			this.uniforms.u_loop.value = loopPath(this.frame)
			if (def.frame) this._setUniforms(def.frame(this))
		}

		_setUniforms(values) {
			for (const name in values) {
				if (this.uniforms[name]) this.uniforms[name].value = values[name]
				else this.uniforms[name] = { value: values[name] }
			}
		}

		_setColors() {
			this.palette.forEach((color, i) => this._setUniforms({ ["u_color_" + i]: new Color(color) }))
		}

		_resetColors() {
			this._setColors()
			if (def.recolor) def.recolor(this)
		}

		_setOption(key, value) {
			if (value === undefined) return
			this.options[key] = value

			const { uniform } = def.params[key]
			if (uniform) this._setUniforms(typeof uniform === "function" ? uniform(value) : { [uniform]: value })
		}

		update(option, val) {
			const param = def.params[option]
			const value = parseFloat(val)
			if (param && !param.fixed && !Number.isNaN(value)) this._setOption(option, value)
		}

		resize() {
			super.resize()
			if (def.resize && !this._destroyed && !this._pendingStart) def.resize(this)
		}

		destroy() {
			if (def.dispose && !this._destroyed && !this._pendingStart) def.dispose(this)
			super.destroy()
		}
	}

	// 打包压缩后仍能看到原来的类名，便于排查问题
	return Object.defineProperty(Class, "name", { value: classNameOf(def.id) })
}

// 把三档写法统一成同一种结构：passes（画到贴图）+ materials + setup（搭建场景）
function normalize(definition) {
	const def = { colors: 6, params: {}, passes: {}, materials: {}, time: ({ frame }) => loopAngle(frame), ...definition }

	if (def.setup) return def

	if (def.fragment && def.size) {
		def.passes = { main: { fragment: def.fragment, size: def.size } }
	} else if (def.fragment) {
		def.output = { fragment: def.fragment, vertex: def.vertex, geometry: def.geometry }
	}

	if (!def.output) {
		const last = Object.keys(def.passes).pop()
		if (!last) throw new Error(`[color4bg] "${def.id}" needs one of: fragment, passes, setup`)
		def.output = { fragment: grainFragment("t_" + last) }
		def.params = { noise: { min: 0, max: 0.5, step: 0.01, default: def.grain || 0, uniform: "u_noise" }, ...def.params }
	}

	def.materials = { output: def.output }
	def.setup = (bg) => {
		const { gl, scene, width, height, materials } = bg
		const geometry = def.output.geometry ? def.output.geometry(bg) : new Plane(gl, { width, height })
		new Mesh(gl, { geometry, program: materials.output }).setParent(scene)
	}

	return def
}

const grainFragment = (texture) => /* glsl */ `
	uniform float u_noise;

	${grain}

	void main() {
		vec4 color = texture2D(${texture}, vUv);
		gl_FragColor = vec4(grain(color.rgb, u_noise), color.a);
	}
`

// 半精度浮点贴图。不支持时返回空对象，使用默认的 8 位贴图
function floatFormat(gl) {
	const { renderer } = gl
	const supported = renderer.isWebgl2 && (renderer.getExtension("EXT_color_buffer_float") || renderer.getExtension("EXT_color_buffer_half_float"))
	return supported ? { type: gl.HALF_FLOAT, internalFormat: gl.RGBA16F } : {}
}

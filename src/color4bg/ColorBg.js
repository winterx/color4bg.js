import { Renderer, Camera, Transform } from "../ogl/src/index.js"
import seedrandom from "../ogl/src/utils/SeedRandom.js"
// import Stats from "../ogl/src/utils/stats.module.js"

const DEFAULT_COLORS = ["#F00911", "#F3AA00", "#F6EE0B", "#39E90D", "#195ED2", "#F00911"]

// 动画固定为每秒 60 帧，避免在 120Hz 等高刷屏上速度翻倍
const FRAME_DURATION = 1000 / 60
// rAF 时间戳有抖动，允许的误差（毫秒）
const FRAME_TOLERANCE = 2

// 容器从无尺寸变为有尺寸后，等它稳定这么久（毫秒）再使用，避免取到展开动画中途的尺寸
const SIZE_SETTLE_DELAY = 100

const hasSize = (w, h) => w > 0 && h > 0

// const stats = new Stats();
// document.body.appendChild( stats.dom );

export class ColorBg {
	constructor(params = {}, num) {
		this.params = params

		this.options = {}

		this.loop = params.loop || false

		// Color init
		this.colors_num = num
		this.colors_init = params.colors || []
		this.palette = []
		this.colors(this.colors_init)

		// Seed random
		this.seed = params.seed ?? 1000
		this.rng = seedrandom(this.seed)

		// time track keyframe
		this.frame = 0

		// DOM
		this.parentDom = params.dom ? document.getElementById(params.dom) : document.body
		const parentDomStyle = window.getComputedStyle(this.parentDom)
		if (parentDomStyle.position === "static") {
			this.parentDom.style.position = "relative"
		}
		const wh = this._getParentRect(this.parentDom)
		this.canvasW = this.originW = wh.w
		this.canvasH = this.originH = wh.h

		this.originRatio = this.originW / this.originH
		this.resize_mode = params.resize_mode

		// GL
		this.renderer = new Renderer()
		this.renderer.setSize(this.canvasW, this.canvasH)
		this.gl = this.renderer.gl
		this.gl.canvas.id = "colorbgcanvas"
		this.gl.canvas.style.position = "absolute"
		this.gl.canvas.style.top = 0
		this.gl.canvas.style.left = 0
		this.gl.canvas.style.zIndex = 0

		this.parentDom.appendChild(this.gl.canvas)

		this.camera = new Camera(this.gl, { near: 0.1, far: 10001, left: -this.canvasW / 2, right: this.canvasW / 2, bottom: -this.canvasH / 2, top: this.canvasH / 2, zoom: 1 })
		this.camera.position.z = 8000

		this.isRenderTarget = false

		this.scene = new Transform()

		// RESIZE
		this._onResize = () => this.resize()
		window.addEventListener("resize", this._onResize)
	}

	_getParentRect(dom) {
		// clientWidth / clientHeight 是布局尺寸，不受父元素 transform: scale() 影响
		// 行内元素的 clientWidth 为 0，此时退回 getBoundingClientRect
		const rect = dom.getBoundingClientRect()
		return { w: dom.clientWidth || rect.width, h: dom.clientHeight || rect.height }
	}

	colors(colors_list) {
		// 如果不是首次创建，则 _resetColors 更新数据
		// 如果传入的颜色数目少于该BG要求的颜色数，则循环填充
		// 如果传入的颜色数目多于该BG要求的颜色数，则切掉多出

		const isUpdate = this.palette.length > 0
		const source = colors_list && colors_list.length ? colors_list : DEFAULT_COLORS
		const num = this.colors_num || DEFAULT_COLORS.length

		// 始终生成新数组，不改动调用方传入的数组
		this.palette = Array.from({ length: num }, (_, i) => source[i % source.length])

		// 还没启动时只更新 palette，启动时会用到
		if (isUpdate && !this._pendingStart) {
			this._resetColors()
		}
	}

	start() {
		// 容器没有宽或高（未设置高度、display: none 等）时，按 0 尺寸生成的画面是空的，
		// 所以等容器有了尺寸再启动
		if (!hasSize(this.canvasW, this.canvasH)) {
			this._deferStart()
			return
		}

		this._size()
		this._initRtt()
		this._resetSeed()
		this._makeMaterial()
		this._make()

		this._raf = requestAnimationFrame(this._update)
	}

	_deferStart() {
		this._pendingStart = true

		// 启动前各生成器的 uniform 还不存在，先记下 update 调用，启动后再执行
		const updates = []
		this.update = (option, val) => updates.push([option, val])
		this._flushUpdates = () => {
			delete this.update
			updates.forEach(([option, val]) => this.update(option, val))
		}

		console.warn("[color4bg] The container has no width or height. The background will start once it has a size. Set a height on the container if it should be visible now.")

		this._waitForSize()
	}

	// 容器没有尺寸时监听它，直到有尺寸
	_waitForSize() {
		if (this._sizeObserver || typeof ResizeObserver === "undefined") return

		this._sizeObserver = new ResizeObserver(() => {
			clearTimeout(this._sizeTimer)
			const wh = this._getParentRect(this.parentDom)
			if (hasSize(wh.w, wh.h)) {
				this._sizeTimer = setTimeout(() => this.resize(), SIZE_SETTLE_DELAY)
			}
		})
		this._sizeObserver.observe(this.parentDom)
	}

	_stopWaitingForSize() {
		clearTimeout(this._sizeTimer)
		if (this._sizeObserver) this._sizeObserver.disconnect()
		this._sizeObserver = undefined
	}

	resize() {
		if (this._destroyed) return

		const wh = this._getParentRect(this.parentDom)

		// 容器暂时没有尺寸（如被隐藏）时保留现有画面，等它恢复
		if (!hasSize(wh.w, wh.h)) {
			this._waitForSize()
			return
		}
		this._stopWaitingForSize()

		this.canvasW = wh.w
		this.canvasH = wh.h
		this.canvasRatio = this.canvasW / this.canvasH

		this.renderer.setSize(this.canvasW, this.canvasH)

		if (this._pendingStart) {
			this._syncOriginSize()
			this._updateCamera()
			this._pendingStart = false
			this.start()
			this._flushUpdates()
			return
		}

		this._updateCamera()
	}

	_syncOriginSize() {
		this.originW = this.canvasW
		this.originH = this.canvasH
		this.originRatio = this.originW / this.originH
	}

	_updateCamera() {
		// 场景按 originW x originH 生成，画布变大时放大镜头，保证画面铺满
		const zoom = Math.max(1, this.canvasW / this.originW, this.canvasH / this.originH)

		this.camera.orthographic({
			near: 0.1,
			far: 10001,
			left: -this.canvasW / 2,
			right: this.canvasW / 2,
			bottom: -this.canvasH / 2,
			top: this.canvasH / 2,
			zoom
		})
	}

	reset(seed) {
		if (this._destroyed) return

		this.seed = seed ?? this.seed
		this.rng = seedrandom(this.seed)

		// 还没启动时只更新 seed，启动时会用到
		if (this._pendingStart) return

		this._delete()

		// 场景会按当前画布尺寸重新生成，所以基准尺寸也要同步
		this._syncOriginSize()
		this._size()
		this._updateCamera()

		this._resetSeed()
		this._make()
	}

	_update = (now) => {
		if (this._destroyed) return

		this._raf = requestAnimationFrame(this._update)

		const advanced = this.loop && this._shouldAdvance(now)
		if (advanced) {
			this.frame++
			this._animate()
		}

		this._render(advanced)
		// stats.update()
	}

	// advanced：这一次绘制是否推进了动画帧
	_render(advanced) {
		this.gl.clearColor(0.0, 0.0, 0.0, 1)
		this.renderer.render({ scene: this.scene, camera: this.camera })

		if (this.isRenderTarget) {
			this.gl.clearColor(0.0, 0.0, 0.0, 1)
			this.renderer.render({ scene: this.rttPlane, camera: this.rttCamera, target: this.rtt })
		}
	}

	// 是否到了推进下一帧的时间。每次最多推进一帧，frame 始终逐一递增，不会跳帧
	_shouldAdvance(now) {
		if (this._nextFrameTime === undefined) {
			this._nextFrameTime = now + FRAME_DURATION
			return true
		}

		const late = now - this._nextFrameTime
		if (late < -FRAME_TOLERANCE) return false

		// 基本准时，或落后太多（如切到后台再回来）时，以当前时间重新对齐
		const resync = Math.abs(late) <= 1 || late > FRAME_DURATION
		this._nextFrameTime = (resync ? now : this._nextFrameTime) + FRAME_DURATION
		return true
	}

	_delete() {
		for (let i = this.scene.children.length - 1; i >= 0; i--) {
			const child = this.scene.children[i]
			this.scene.removeChild(child)
			// 释放 GPU 上的顶点缓冲
			if (child.geometry) child.geometry.remove()
		}
	}

	_size() {}
	_initRtt() {}
	_resetSeed() {}
	_makeMaterial() {}
	_make() {}
	_animate() {}
	_resetColors() {}

	update(option, val) {}

	destroy() {
		if (this._destroyed) return
		this._destroyed = true

		cancelAnimationFrame(this._raf)
		window.removeEventListener("resize", this._onResize)
		this._stopWaitingForSize()

		this._delete()

		const canvas = this.gl.canvas
		if (canvas.parentNode) canvas.parentNode.removeChild(canvas)

		// 主动释放 WebGL 上下文，浏览器对同时存在的上下文数量有限制
		const ext = this.gl.getExtension("WEBGL_lose_context")
		if (ext) ext.loseContext()
	}
}

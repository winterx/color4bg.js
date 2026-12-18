# 新增一个背景生成器

1. 新建文件夹 `src/color4bg/generators/<id>/`，`id` 用小写加连字符，如 `soft-silk`
2. 写 `index.js` 和 `fragment.js`（见下）
3. 运行 `npm run generate`，更新入口、清单和 React 映射
4. 运行 `npm test -- soft-silk`，通过后看 `test/previews/soft-silk.png`
5. 运行 `node scripts/gallery.js`，更新 README 使用的 `docs/backgrounds.webp`。总览图只收录清单中的生成器，展示配色和参数可在 `scripts/gallery.html` 中调整。

需要本机装有 Chrome。装在特殊位置时用 `CHROME_PATH` 指定。

## 模板

`index.js`，导出的名字必须是 `id` 转成大驼峰再加 `Bg`：

```js
import { defineGenerator } from "../../defineGenerator.js"
import fragment from "./fragment.js"

export const SoftSilkBg = /* @__PURE__ */ defineGenerator({
	id: "soft-silk",
	colors: 6,

	fragment,

	params: {
		scale: { min: 1, max: 10, step: 0.1, default: 3, uniform: "u_scale" },
	},

	seed: ({ rng }) => ({ u_offset: rng() * 100 }),
})
```

`fragment.js`：

```js
import { lut } from "../../glsl.js"

export default /* glsl */ `
	uniform float u_scale;
	uniform float u_offset;

	${lut}

	void main() {
		vec2 st = vUv * u_scale + u_offset;
		float f = sin(st.x + sin(st.y + u_time)) * 0.5 + 0.5;
		gl_FragColor = vec4(lut(f), 1.0);
	}
`
```

全部字段、可直接使用的 uniform，以及多 pass 和自由模式的写法，见 [defineGenerator.js](../src/color4bg/defineGenerator.js) 开头的说明。公共 GLSL 见 [glsl.js](../src/color4bg/glsl.js)。

## 让动画首尾相接

站点录制的视频长 628 帧（`LOOP_FRAMES`），最后一帧要能接回第一帧：

| 动画 | 写法 |
| --- | --- |
| 周期运动 | `sin(u_time)`，`u_time` 每个循环正好转一圈 |
| 周期运动，改快慢 | `time: ({ frame }) => loopAngle(frame, 圈数)` |
| 噪声 | `noise(p + u_loop * 速度)`，`u_loop` 绕一圈回到起点 |
| 其他 | `time: ({ frame }) => loopSwing(frame, 距离)`，走过去再退回来 |
| 依赖上一帧的 pass | 无法循环，写 `loop: false` |

## 改动已有的生成器

`npm run compare -- main` 会和 `main` 逐个对比画面。`still` 一列是静态画面，和已发布的预览图对应，一般应为 `same`。

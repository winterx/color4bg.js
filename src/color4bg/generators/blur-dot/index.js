import { defineGenerator } from "../../defineGenerator.js"
import { loopAngle } from "../../loop.js"
import fragment from "./fragment.js"

export const BlurDotBg = /* @__PURE__ */ defineGenerator({
	id: "blur-dot",
	colors: 4,

	fragment,
	size: 512,
	grain: 0.1,

	// 四个圆点的初始位置
	uniforms({ width, height }) {
		const ratio = width / height
		const x = ratio / 2
		const y = 1 / 2

		return {
			u_ratio: ratio,
			u_p0x: -x * 0.6,
			u_p0y: -y * 0.3,
			u_p1x: -x * 0.3,
			u_p1y: y * 0.3,
			u_p2x: x * 0.3,
			u_p2y: -y * 0.3,
			u_p3x: x * 0.6,
			u_p3y: y * 0.3,
		}
	},

	// 每个圆点的大小，以及运动的起始时刻
	seed({ rng, state }) {
		const sizes = {}
		for (let i = 0; i < 4; i++) sizes[`u_p${i}_s`] = rng() + 0.8

		state.offsets = [0, 1, 2, 3].map(() => Math.floor(rng() * 100))

		return sizes
	},

	frame({ width, height, frame, state }) {
		const x = width / height / 2
		const y = 1 / 2
		const t = loopAngle(frame)
		const [a, b, c, d] = state.offsets

		return {
			u_p0x: Math.cos(t + a / 150) * x,
			u_p0y: Math.sin(t + a / 300) * y,

			u_p1x: Math.sin(t + b / 300) * x,
			u_p1y: Math.cos(t + b / 200) * y,

			u_p2x: Math.cos(t + c / 200) * x,
			u_p2y: Math.cos(t + c / 300) * y,

			u_p3x: Math.sin(t + d / 150) * x,
			u_p3y: Math.sin(t + d / 200) * y,
		}
	},
})

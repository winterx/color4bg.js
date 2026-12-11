import { defineGenerator } from "../../defineGenerator.js"
import fragment from "./fragment.js"

export const ChaosWavesBg = /* @__PURE__ */ defineGenerator({
	id: "chaos-waves",
	colors: 6,

	fragment,
	size: 512,
	grain: 0.1,

	params: {
		speed: { min: 1, max: 20, step: 1, default: 1 },
	},

	uniforms: ({ width, height }) => ({
		u_resolution: [width * 2, height * 2],
		u_expand: 6,
	}),

	seed({ rng }) {
		rng() // 丢弃第一个随机数，否则已发布背景的画面会变
		return { u_random: rng() }
	},

	time: ({ frame, options }) => frame / ((9980 - 480 * options.speed) / 19),
})

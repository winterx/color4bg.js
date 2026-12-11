import { defineGenerator } from "../../defineGenerator.js"
import fragment from "./fragment.js"

export const SwirlingCurvesBg = /* @__PURE__ */ defineGenerator({
	id: "swirling-curves",
	colors: 6,

	fragment,
	size: 1024,
	grain: 0.1,

	params: {
		speed: { min: 0.1, max: 5, step: 0.01, default: 1 },
		density: { min: 100, max: 2000, step: 100, default: 1500, uniform: "u_density" },
		scale: { min: 0.1, max: 50, step: 0.1, default: 8, uniform: "u_scale" },
	},

	uniforms: { u_expand: 6 },

	seed({ rng }) {
		rng() // 丢弃第一个随机数，否则已发布背景的画面会变
		return { u_random: rng() }
	},

	time: ({ frame, options }) => frame * options.speed,
})

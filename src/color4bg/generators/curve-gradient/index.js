import { defineGenerator } from "../../defineGenerator.js"
import { loopAngle } from "../../loop.js"
import fragment from "./fragment.js"

export const CurveGradientBg = /* @__PURE__ */ defineGenerator({
	id: "curve-gradient",
	colors: 6,
	seeded: false,

	fragment,
	size: 1024,
	grain: 0.1,

	params: {
		speed: { min: 1, max: 20, step: 1, default: 1 },
		scale: { min: 0.01, max: 4, step: 0.01, default: 1, uniform: "u_scale" },
	},

	time: ({ frame, options }) => loopAngle(frame, options.speed / 2),
})

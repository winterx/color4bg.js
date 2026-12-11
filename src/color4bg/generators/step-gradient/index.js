import { defineGenerator } from "../../defineGenerator.js"
import { loopAngle } from "../../loop.js"
import fragment from "./fragment.js"

export const StepGradientBg = /* @__PURE__ */ defineGenerator({
	id: "step-gradient",
	colors: 6,
	draft: true,
	seeded: false,

	fragment,
	size: ({ width, height }) => [width * 2, height * 2],
	grain: 0.1,

	params: {
		size: { min: 0.1, max: 0.99, step: 0.01, default: 0.8, uniform: (v) => ({ u_size: [v, v] }) },
	},

	uniforms: ({ width, height }) => ({
		u_resolution: [height * 2, height * 2],
		u_pos: [0.1, 0.1],
		u_radius: 0.1,
		u_borderwidth: 0.01,
		u_x_num: Math.floor(width / 100),
		u_y_num: Math.floor(height / 100),
	}),

	time: ({ frame }) => loopAngle(frame, 2),
})

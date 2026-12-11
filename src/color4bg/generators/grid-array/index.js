import { defineGenerator } from "../../defineGenerator.js"
import fragment from "./fragment.js"

// special thanks: https://www.shadertoy.com/view/WtdSDs

// 格子变窄时，往中间靠
const cellWidth = (v) => ({ u_w: v, u_x: (1 - v) / 2 })
const cellHeight = (v) => ({ u_h: v, u_y: (1 - v) / 2 })

export const GridArrayBg = /* @__PURE__ */ defineGenerator({
	id: "grid-array",
	colors: 6,

	fragment,
	size: ({ width, height }) => [width * 2, height * 2],

	params: {
		scale: { min: 1, max: 200, step: 1, default: 100, uniform: "u_scale" },
		size: { hidden: true, min: 0.1, max: 0.99, step: 0.01, uniform: (v) => ({ ...cellWidth(v), ...cellHeight(v) }) },
		u_w: { label: "Width", min: 0.1, max: 0.99, step: 0.01, default: 0.8, uniform: cellWidth },
		u_h: { label: "Height", min: 0.1, max: 0.99, step: 0.01, default: 0.8, uniform: cellHeight },
		amplitude: { min: 0, max: 5, step: 0.01, default: 0.5, uniform: "u_amplitude" },
		radius: { min: 0, max: 1, step: 0.01, default: 0.1, uniform: "u_radius" },
		borderwidth: { label: "Border Width", min: 0.01, max: 0.1, step: 0.01, default: 0.01, uniform: "u_borderwidth" },
		rotateCanvas: { min: 0, max: 360, step: 1, default: 0, uniform: "u_rotateCanvas" },
		rotateUnit: { min: 0, max: 360, step: 1, default: 0, uniform: "u_rotateUnit" },
		speed: { min: 1, max: 10, step: 1, default: 5, uniform: (v) => ({ u_cycles: 100 / (111 - 11 * v) }) },
	},

	uniforms: ({ height }) => ({ u_resolution: [height * 2, height * 2] }),

	seed: ({ seed }) => ({ u_seed: seed }),
})

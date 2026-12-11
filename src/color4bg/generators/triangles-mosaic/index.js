import { defineGenerator } from "../../defineGenerator.js"
import { loopAngle } from "../../loop.js"
import { buildMosaic } from "./buildMosaic.js"
import { vertex, fragment } from "./shaders.js"

export const TrianglesMosaicBg = /* @__PURE__ */ defineGenerator({
	id: "triangles-mosaic",
	colors: 6,

	vertex,
	fragment,
	geometry: buildMosaic,

	params: {
		noise: { min: 0, max: 0.5, step: 0.01, default: 0.1, uniform: "u_noise" },
		speed: { min: 1, max: 10, step: 1, default: 10 },
	},

	time: ({ frame, options }) => loopAngle(frame, 900 / (4900 - 400 * options.speed)),
})

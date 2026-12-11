import { defineGenerator } from "../../defineGenerator.js"
import { loopSwing } from "../../loop.js"
import fragment from "./fragment.js"

export const AmbientLightBg = /* @__PURE__ */ defineGenerator({
	id: "ambient-light",
	colors: 6,
	seeded: false,

	fragment,
	size: 512,
	grain: 0.1,

	params: {
		speed: { min: 1, max: 10, step: 1, default: 1 },
		"pattern scale": { label: "Scale", min: 0, max: 1, step: 0.05, default: 1, uniform: (v) => ({ u_st_scale: 20 - 19 * v }) },
		"edge blur": { label: "Blur", min: 0, max: 1, step: 0.01, default: 0, uniform: (v) => ({ u_curl_scale: 5 - 4 * v }) },
		brightness: { label: "Shape", min: 0, max: 1.2, step: 0.01, default: 0.2, uniform: "u_brightness" },
		darkness: { label: "Background", min: 0, max: 1, step: 0.01, default: 0, uniform: "u_darkness" },
	},

	uniforms: ({ width, height }) => ({ u_resolution: [width * 2, height * 2] }),

	// 在噪声里走到远处再原路退回
	time: ({ frame, options }) => loopSwing(frame, (900 * Math.PI) / (4900 - 400 * options.speed)),
})

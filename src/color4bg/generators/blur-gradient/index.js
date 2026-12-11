import { defineGenerator } from "../../defineGenerator.js"
import { loopAngle } from "../../loop.js"
import fragment from "./fragment.js"

export const BlurGradientBg = /* @__PURE__ */ defineGenerator({
	id: "blur-gradient",
	colors: 4,

	fragment,
	size: 512,
	grain: 0.1,

	uniforms: ({ width, height }) => ({
		u_resolution: [width * 2, height * 2],
		u_scale: 1.3,
	}),

	seed: ({ rng }) => ({
		u_rand_1: rng() * 200 - 100,
		u_rand_2: rng() * 200 - 100,
	}),

	// 噪声的采样位置来回移动
	time: ({ frame }) => loopAngle(frame, 0.5) * (20 / Math.PI),
})

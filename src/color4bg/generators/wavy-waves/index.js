import { defineGenerator } from "../../defineGenerator.js"
import fragment from "./fragment.js"

export const WavyWavesBg = /* @__PURE__ */ defineGenerator({
	id: "wavy-waves",
	colors: 6,

	fragment,

	seed: ({ rng }) => ({ u_scale: rng() * 10 + 5 }),
})

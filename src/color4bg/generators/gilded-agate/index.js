import { Texture } from "../../../ogl/src/index.js"
import seedrandom from "../../../ogl/src/utils/SeedRandom.js"
import { defineGenerator } from "../../defineGenerator.js"
import fragment from "./fragment.js"

// 一张可平铺的随机数表，RGBA 同时提供四组噪声。换种子时只需移动采样位置。
function noiseTexture(gl) {
	const random = seedrandom("gilded-agate")
	const image = Uint8Array.from({ length: 128 * 128 * 4 }, () => random() * 256)
	return new Texture(gl, { image, width: 128, wrapS: gl.REPEAT, wrapT: gl.REPEAT, generateMipmaps: false, flipY: false })
}

export const GildedAgateBg = /* @__PURE__ */ defineGenerator({
	id: "gilded-agate",
	colors: 6,
	fragment,

	params: {
		scale: { min: 0.5, max: 3, step: 0.05, default: 1, uniform: "u_scale" },
		flow: { min: 0, max: 2, step: 0.05, default: 1, uniform: "u_flow" },
		foil: { min: 0, max: 2, step: 0.05, default: 1, uniform: "u_foil" },
		grain: { min: 0, max: 1, step: 0.01, default: 0.45, uniform: "u_grain" },
	},

	uniforms: ({ gl }) => ({ t_noise: noiseTexture(gl) }),
	seed: ({ rng, width, height }) => ({
		u_offset: [rng() * 100, rng() * 100],
		u_resolution: [width, height],
	}),
})

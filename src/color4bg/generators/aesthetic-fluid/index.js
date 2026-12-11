import { Plane } from "../../../ogl/src/index.js"
import { defineGenerator } from "../../defineGenerator.js"
import { MorphSurfaceConvex } from "./MorphSurfaceConvex.js"
import { loopAngle } from "../../loop.js"
import { dyeFragment } from "../../glsl.js"
import fragment from "./fragment.js"

// 把平面上以 from 为中心的一片区域，拉到 to 的位置
const morphs = [
	{ from: [240, -200], to: [260, 160], radius: 900 },
	{ from: [-240, 200], to: [-260, -160], radius: 900 },
]

export const AestheticFluidBg = /* @__PURE__ */ defineGenerator({
	id: "aesthetic-fluid",
	colors: 6,

	passes: {
		dye: { fragment: dyeFragment, size: 512 },
	},

	output: {
		fragment,

		geometry({ gl, width, height }) {
			const size = Math.max(width, height)
			const geometry = new Plane(gl, { width: size, height: size, widthSegments: 99, heightSegments: 99 })

			morphs.forEach(({ from, to, radius }) => {
				const convex = new MorphSurfaceConvex(...from, 0, radius)
				convex.surround(geometry)
				convex.moveTo(...to, 400)
			})

			return geometry
		},
	},

	params: {
		scale: { label: "Blur Scale", min: 0.01, max: 0.3, step: 0.01, default: 0.15, uniform: "u_magnitude" },
		radius_inner: { default: 0.1, fixed: true },
		radius_outer: { default: 0.3, fixed: true },
	},

	// 六团颜色的位置和大小
	seed({ rng, options }) {
		const dyes = {}
		for (let i = 0; i < 6; i++) {
			const x = rng()
			const y = rng()
			const inner = (rng() + 1) * options.radius_inner
			const outer = (rng() + 1) * options.radius_outer
			dyes["u_dye_" + i] = [x, y, inner, outer]
		}
		return dyes
	},

	time: ({ frame }) => loopAngle(frame, 2),
})

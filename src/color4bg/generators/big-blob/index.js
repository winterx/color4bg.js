import { Plane, Mesh } from "../../../ogl/src/index.js"
import { Sphere } from "../../../ogl/src/extras/Sphere.js"
import { defineGenerator } from "../../defineGenerator.js"
import { BlobMorph } from "./BlobMorph.js"
import { loopAngle } from "../../loop.js"
import { dyeFragment } from "../../glsl.js"
import { backgroundFragment, blobVertex, blobFragment } from "./shaders.js"

export const BigBlobBg = /* @__PURE__ */ defineGenerator({
	id: "big-blob",
	colors: 6,

	// 球体表面的颜色
	passes: {
		dye: { fragment: dyeFragment, size: 512 },
	},

	materials: {
		background: { fragment: backgroundFragment },
		blob: { vertex: blobVertex, fragment: blobFragment },
	},

	uniforms: {
		u_magnitude: 0.15,
		u_light_direction: [0, 0, -1],
		u_dye_0: [0.3, 0.8, 0.1, 0.7],
		u_dye_1: [0.7, 0.8, 0.1, 0.7],
		u_dye_2: [0.7, 0.2, 0.1, 0.7],
		u_dye_3: [0.3, 0.2, 0.1, 0.7],
		u_dye_4: [0.1, 0.5, 0.1, 0.45],
		u_dye_5: [0.9, 0.5, 0.1, 0.45],
	},

	setup({ gl, scene, width, height, rng, materials }) {
		const background = new Mesh(gl, { geometry: new Plane(gl, { width, height }), program: materials.background })
		background.setParent(scene)

		// 从球体边缘的四个随机方向往外拉
		const radius = width / 4
		const sphere = new Sphere(gl, { radius, widthSegments: 128, heightSegments: 128 })

		for (let i = 0; i < 4; i++) {
			const angle = rng() * Math.PI * 2
			const x = radius * Math.cos(angle)
			const y = radius * Math.sin(angle)

			const morph = new BlobMorph(x, y, 0, radius)
			morph.surround(sphere)
			morph.moveTo(x * (1 + rng() / 4), y * (1 + rng() / 4), 0)
		}

		new Mesh(gl, { geometry: sphere, program: materials.blob }).setParent(scene)
	},

	time: ({ frame }) => loopAngle(frame, 2),
})

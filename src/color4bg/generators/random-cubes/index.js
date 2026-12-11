import { Plane, Mesh } from "../../../ogl/src/index.js"
import { Box } from "../../../ogl/src/extras/Box.js"
import { defineGenerator } from "../../defineGenerator.js"
import { loopAngle } from "../../loop.js"
import { Distribution } from "./Distribution.js"
import { backgroundFragment, cubeVertex, cubeFragment } from "./shaders.js"

export const RandomCubesBg = /* @__PURE__ */ defineGenerator({
	id: "random-cubes",
	colors: 4,

	materials: {
		background: { fragment: backgroundFragment },
		cube: { vertex: cubeVertex, fragment: cubeFragment },
	},

	uniforms: { u_fog_start: 7800, u_fog_end: 7000 },

	setup({ gl, scene, width, height, seed, rng, materials, state }) {
		const background = new Mesh(gl, { geometry: new Plane(gl, { width, height }), program: materials.background })
		background.position.z = -2000
		background.setParent(scene)

		state.cubes = new Distribution(width, height, seed).result.map((rect) => {
			const ratio = rect.w / rect.h
			const size = Math.min(rect.w, rect.h) * 0.8

			// 沿着较长的一边随机错开
			const offset = rng() * 2 - 1
			const x = ratio > 1 ? rect.pos_x + (offset * rect.w) / 2 : rect.pos_x
			const y = ratio > 1 ? rect.pos_y : rect.pos_y + (offset * rect.h) / 2

			const cube = new Mesh(gl, { geometry: new Box(gl, { width: size, height: size, depth: size }), program: materials.cube })
			cube.position.set(x, y, 1000 * ratio)
			cube.setParent(scene)

			return { cube, x: rng() * 0.8 - 0.4, y: rng() * 1.2 - 0.6, z: rng() * 0.4 - 0.2 }
		})
	},

	frame({ frame, state }) {
		const angle = loopAngle(frame)
		state.cubes.forEach(({ cube, x, y, z }, i) => {
			cube.rotation.x = Math.sin(angle + i * 5) / 4 + x
			cube.rotation.y = Math.sin(angle + i * 8) / 4 + y
			cube.rotation.z = Math.sin(angle + i * 12) / 4 + z
		})
	},
})

import { Plane, Texture } from "../../../ogl/src/index.js"
import { defineGenerator } from "../../defineGenerator.js"
import { loopAngle } from "../../loop.js"
import { CanvasAbstractShapes } from "./CanvasAbstractShapes.js"
import { vertex, fragment } from "./shaders.js"

// 把 2D 画布上画好的图形，更新到贴图
function uploadShapes({ shapes, image, texture }) {
	image.src = shapes.getCanvasData()
	image.onload = () => {
		texture.image = image
		texture.needsUpdate = true
	}
}

export const AbstractShapeBg = /* @__PURE__ */ defineGenerator({
	id: "abstract-shape",
	colors: 6,

	vertex,
	fragment,

	// 比画布大一点，波动时才不会露出边缘
	geometry: ({ gl, width, height }) => new Plane(gl, { width: width * 1.06, height: height * 1.06, widthSegments: 99, heightSegments: 99 }),

	params: {
		noise: { min: 0, max: 0.5, step: 0.01, default: 0.05, uniform: "u_noise" },
		wavy: { min: 0, max: 20, step: 1, default: 10, uniform: "u_wavy" },
	},

	uniforms({ gl, width, height, palette, state }) {
		state.shapes = new CanvasAbstractShapes(width, height, palette)
		state.image = new Image()
		state.texture = new Texture(gl)
		return { t_shapes: state.texture }
	},

	seed({ rng, state }) {
		state.shapes.reset(rng)
		uploadShapes(state)
	},

	recolor({ palette, state }) {
		state.shapes.colors(palette)
		state.shapes.draw()
		uploadShapes(state)
	},

	time: ({ frame }) => loopAngle(frame, 2),
})

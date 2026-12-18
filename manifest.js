// 自动生成，请勿手动修改。更新方法：npm run generate

export { LOOP_FRAMES } from "./src/color4bg/loop.js"

export const generators = [
	{
		"id": "abstract-shape",
		"className": "AbstractShapeBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.05 },
			{ "name": "wavy", "label": "Wavy", "min": 0, "max": 20, "step": 1, "default": 10 }
		]
	},
	{
		"id": "aesthetic-fluid",
		"className": "AestheticFluidBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "scale", "label": "Blur Scale", "min": 0.01, "max": 0.3, "step": 0.01, "default": 0.15 }
		]
	},
	{
		"id": "ambient-light",
		"className": "AmbientLightBg",
		"colors": 6,
		"seed": false,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.1 },
			{ "name": "speed", "label": "Speed", "min": 1, "max": 10, "step": 1, "default": 1 },
			{ "name": "pattern scale", "label": "Scale", "min": 0, "max": 1, "step": 0.05, "default": 1 },
			{ "name": "edge blur", "label": "Blur", "min": 0, "max": 1, "step": 0.01, "default": 0 },
			{ "name": "brightness", "label": "Shape", "min": 0, "max": 1.2, "step": 0.01, "default": 0.2 },
			{ "name": "darkness", "label": "Background", "min": 0, "max": 1, "step": 0.01, "default": 0 }
		]
	},
	{
		"id": "big-blob",
		"className": "BigBlobBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": []
	},
	{
		"id": "blur-dot",
		"className": "BlurDotBg",
		"colors": 4,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.1 }
		]
	},
	{
		"id": "blur-gradient",
		"className": "BlurGradientBg",
		"colors": 4,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.1 }
		]
	},
	{
		"id": "chaos-waves",
		"className": "ChaosWavesBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.1 },
			{ "name": "speed", "label": "Speed", "min": 1, "max": 20, "step": 1, "default": 1 }
		]
	},
	{
		"id": "curve-gradient",
		"className": "CurveGradientBg",
		"colors": 6,
		"seed": false,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.1 },
			{ "name": "speed", "label": "Speed", "min": 1, "max": 20, "step": 1, "default": 1 },
			{ "name": "scale", "label": "Scale", "min": 0.01, "max": 4, "step": 0.01, "default": 1 }
		]
	},
	{
		"id": "gilded-agate",
		"className": "GildedAgateBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "scale", "label": "Scale", "min": 0.5, "max": 3, "step": 0.05, "default": 1 },
			{ "name": "flow", "label": "Flow", "min": 0, "max": 2, "step": 0.05, "default": 1 },
			{ "name": "foil", "label": "Foil", "min": 0, "max": 2, "step": 0.05, "default": 1 },
			{ "name": "grain", "label": "Grain", "min": 0, "max": 1, "step": 0.01, "default": 0.45 }
		]
	},
	{
		"id": "grid-array",
		"className": "GridArrayBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0 },
			{ "name": "scale", "label": "Scale", "min": 1, "max": 200, "step": 1, "default": 100 },
			{ "name": "u_w", "label": "Width", "min": 0.1, "max": 0.99, "step": 0.01, "default": 0.8 },
			{ "name": "u_h", "label": "Height", "min": 0.1, "max": 0.99, "step": 0.01, "default": 0.8 },
			{ "name": "amplitude", "label": "Amplitude", "min": 0, "max": 5, "step": 0.01, "default": 0.5 },
			{ "name": "radius", "label": "Radius", "min": 0, "max": 1, "step": 0.01, "default": 0.1 },
			{ "name": "borderwidth", "label": "Border Width", "min": 0.01, "max": 0.1, "step": 0.01, "default": 0.01 },
			{ "name": "rotateCanvas", "label": "Rotate Canvas", "min": 0, "max": 360, "step": 1, "default": 0 },
			{ "name": "rotateUnit", "label": "Rotate Unit", "min": 0, "max": 360, "step": 1, "default": 0 },
			{ "name": "speed", "label": "Speed", "min": 1, "max": 10, "step": 1, "default": 5 }
		]
	},
	{
		"id": "random-cubes",
		"className": "RandomCubesBg",
		"colors": 4,
		"seed": true,
		"loop": true,
		"params": []
	},
	{
		"id": "swirling-curves",
		"className": "SwirlingCurvesBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.1 },
			{ "name": "speed", "label": "Speed", "min": 0.1, "max": 5, "step": 0.01, "default": 1 },
			{ "name": "density", "label": "Density", "min": 100, "max": 2000, "step": 100, "default": 1500 },
			{ "name": "scale", "label": "Scale", "min": 0.1, "max": 50, "step": 0.1, "default": 8 }
		]
	},
	{
		"id": "triangles-mosaic",
		"className": "TrianglesMosaicBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": [
			{ "name": "noise", "label": "Noise", "min": 0, "max": 0.5, "step": 0.01, "default": 0.1 },
			{ "name": "speed", "label": "Speed", "min": 1, "max": 10, "step": 1, "default": 10 }
		]
	},
	{
		"id": "wavy-waves",
		"className": "WavyWavesBg",
		"colors": 6,
		"seed": true,
		"loop": true,
		"params": []
	}
]

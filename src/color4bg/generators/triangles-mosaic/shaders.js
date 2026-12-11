import { grain, lut } from "../../glsl.js"

export const vertex = /* glsl */ `
	attribute vec3 color;
	varying vec3 vColor;

	void main() {
		vUv = uv;
		vColor = color;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`

export const fragment = /* glsl */ `
	uniform float u_noise;
	varying vec3 vColor;

	${lut}
	${grain}

	void main() {
		float f = sin(u_time + vColor.x * 10.0) * 0.5 + 0.5;
		gl_FragColor = vec4(grain(lut(f), u_noise), 1.0);
	}
`

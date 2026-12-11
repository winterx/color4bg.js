import { grain, wave } from "../../glsl.js"

export const vertex = /* glsl */ `
	uniform float u_wavy;

	${wave}

	void main() {
		vUv = uv;

		vec3 pos = position;
		pos.xy += wave(uv) * u_wavy;

		gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
	}
`

export const fragment = /* glsl */ `
	uniform sampler2D t_shapes;
	uniform float u_noise;

	${grain}

	void main() {
		vec3 color = texture2D(t_shapes, vUv).rgb;
		gl_FragColor = vec4(grain(color, u_noise), 1.0);
	}
`

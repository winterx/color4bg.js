import { wave } from "../../glsl.js"

export const backgroundFragment = /* glsl */ `
	void main() {
		gl_FragColor = vec4(u_color_0, 1.0);
	}
`

export const blobVertex = /* glsl */ `
	attribute vec3 normal;
	uniform mat3 normalMatrix;
	uniform vec3 u_light_direction;
	varying float vLight;

	void main() {
		vUv = uv;
		vLight = dot(normalize(normalMatrix * normal), -normalize(u_light_direction));
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`

export const blobFragment = /* glsl */ `
	uniform float u_magnitude;
	varying float vLight;

	${wave}

	void main() {
		vec3 color = texture2D(t_dye, vUv + wave(vUv) * u_magnitude).rgb;

		float light = vLight * 1.47;
		gl_FragColor = vec4(color * light + u_color_0 * (1.0 - light), 1.0);
	}
`

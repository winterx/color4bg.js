import { wave } from "../../glsl.js"

export default /* glsl */ `
	uniform float u_magnitude;

	${wave}

	void main() {
		gl_FragColor = texture2D(t_dye, vUv + wave(vUv) * u_magnitude);
	}
`

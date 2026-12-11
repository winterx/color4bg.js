export const backgroundFragment = /* glsl */ `
	precision highp float;
	uniform vec3 u_color_0;

	void main() {
		gl_FragColor = vec4(u_color_0, 1.0);
	}
`

export const cubeVertex = /* glsl */ `
	attribute vec3 position;
	attribute vec2 uv;
	uniform mat4 modelViewMatrix;
	uniform mat4 projectionMatrix;

	uniform float u_fog_start;
	uniform float u_fog_end;

	varying vec2 vUv;
	varying float vFogFactor;

	void main() {
		vUv = uv;
		vec4 pos = modelViewMatrix * vec4(position, 1.0);

		float distance = length(pos.xyz);
		vFogFactor = clamp((u_fog_end - distance) / (u_fog_end - u_fog_start), 0.0, 1.0);

		gl_Position = projectionMatrix * pos;
	}
`

export const cubeFragment = /* glsl */ `
	precision highp float;

	uniform vec3 u_color_0;
	uniform vec3 u_color_1;
	uniform vec3 u_color_2;
	uniform vec3 u_color_3;

	varying vec2 vUv;
	varying float vFogFactor;

	void main() {
		vec2 uv = vUv;

		vec3 col = mix(
			mix(u_color_3, u_color_1, uv.x),
			mix(u_color_2, u_color_3, uv.x),
			uv.y
		);

		col = mix(col, u_color_0, uv.y * uv.y);
		col = mix(col, u_color_1, uv.y * uv.y);
		col = mix(col, u_color_2, uv.x * uv.x);
		col = mix(col, u_color_3, uv.x * uv.x);

		col = mix(col, u_color_0, vFogFactor);

		gl_FragColor = vec4(col, 1.0);
	}
`

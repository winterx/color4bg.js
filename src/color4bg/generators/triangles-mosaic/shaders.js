export const vertex = /* glsl */ `
	attribute vec3 position;
	attribute vec3 color;
	attribute vec2 uv;
	uniform mat4 modelViewMatrix;
	uniform mat4 projectionMatrix;
	varying vec2 vUv;
	varying vec3 vColor;
	void main() {
		vUv = uv;
		vColor = color;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`

export const fragment = /* glsl */ `
	precision highp float;

	uniform float u_time;
	uniform float u_noise;
	uniform float u_scale;

	uniform vec3 u_color_0;
	uniform vec3 u_color_1;
	uniform vec3 u_color_2;
	uniform vec3 u_color_3;
	uniform vec3 u_color_4;
	uniform vec3 u_color_5;

	const float x1 = 0.0;
	const float x2 = 0.167;
	const float x3 = 0.334;
	const float x4 = 0.500;
	const float x5 = 0.667;
	const float x6 = 0.833;
	const float x7 = 1.0;

	varying vec2 vUv;
	varying vec3 vColor;

	vec3 lut( float x ) {

		if(x<0.0 || x>1.0)
			return u_color_0;

		vec3 color = vec3(1.0);

		float P1 = abs(x - x1);
		float P2 = abs(x - x2);
		float P3 = abs(x - x3);
		float P4 = abs(x - x4);
		float P5 = abs(x - x5);
		float P6 = abs(x - x6);
		float P7 = abs(x - x7);

		float R1 = smoothstep( 1., -0.0, P1 * u_scale) / 1.;
		float R2 = smoothstep( 1., -0.0, P2 * u_scale) / 1.;
		float R3 = smoothstep( 1., -0.0, P3 * u_scale) / 1.;
		float R4 = smoothstep( 1., -0.0, P4 * u_scale) / 1.;
		float R5 = smoothstep( 1., -0.0, P5 * u_scale) / 1.;
		float R6 = smoothstep( 1., -0.0, P6 * u_scale) / 1.;
		float R7 = smoothstep( 1., -0.0, P7 * u_scale) / 1.;

		color = u_color_0 * R1 +
				u_color_1 * R2 +
				u_color_2 * R3 +
				u_color_3 * R4 +
				u_color_4 * R5 +
				u_color_5 * R6 +
				u_color_0 * R7;

		return color;
	}

	float random(vec2 co) {
		return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
	}

	void main() {
		float f = sin(u_time + vColor.x * 10.) * 0.5 + 0.5;

		vec3 color = lut(f);

		float noise = (random(vUv) - 0.5) * u_noise;
		color.rgb = color.rgb + color.rgb * noise;

		gl_FragColor = vec4( color, 1.0 );
	}
`

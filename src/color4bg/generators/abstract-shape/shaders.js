export const vertex = /* glsl */ `
	#ifdef GL_ES
	precision highp float;
	#endif

	attribute vec3 position;
	attribute vec2 uv;

	uniform mat4 modelViewMatrix;
	uniform mat4 projectionMatrix;
	uniform float u_time;
	uniform float u_wavy;
	varying vec2 vUv;

	void main() {
		vUv = uv;

		vec2 wavyCoord;
		wavyCoord.s = sin( u_time + vUv.t * 15.0 );
		wavyCoord.t = cos( u_time + vUv.s * 15.0 );

		vec3 pos = position;
		pos.x += wavyCoord.s * u_wavy;
		pos.y += wavyCoord.t * u_wavy;

		gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
	}
`

export const fragment = /* glsl */ `
	#ifdef GL_ES
	precision highp float;
	#endif

	uniform sampler2D t_shapes;
	uniform float u_noise;

	varying vec2 vUv;

	float random(vec2 co) {
		return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
	}

	void main() {
		vec4 color = texture2D(t_shapes, vUv);

		float noise = (random(vUv) - 0.5) * u_noise;
		color.rgb = color.rgb + color.rgb * noise;

		gl_FragColor = vec4(color.rgb, 1.0);
	}
`

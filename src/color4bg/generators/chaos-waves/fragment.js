import { lut } from "../../glsl.js"

export default /* glsl */ `
	uniform float u_speed;
	uniform float u_random;

	float rand(vec2 n) {
		return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
	}

	float noise(vec2 p){
		vec2 ip = floor(p);
		vec2 u = fract(p);
		u = u*u*(3.0-2.0*u);

		float res = mix(
			mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
			mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
		return res*res;
	}

	const mat2 mtx = mat2( 0.80,  0.60, -0.60,  0.80 );

	float fbm( vec2 p )
	{
		float f = 0.0;
		vec2 move = u_loop * u_speed;

		f += 0.500000*noise( p + 0.  ); p = mtx * p * 2.02;
		f += 0.031250*noise( p + move ); p = mtx * p * 2.01;
		f += 0.250000*noise( p + move ); p = mtx * p * (1.03 + u_random);
		f += 0.125000*noise( p ); p = mtx * p * 2.01;
		f += 0.062500*noise( p + move ); p = mtx * p * 2.04;
		f += 0.015625*noise( p + sin(move) );

		return f/0.96875;
	}

	float pattern( in vec2 p )
	{
		return fbm( p + fbm( p + fbm( p + fbm(p) ) ) );
	}

	${lut}

	void main() {
		float shade = pattern(vUv);

		vec3 color = lut(shade);

		gl_FragColor = vec4( color, 1.0);
	}
`

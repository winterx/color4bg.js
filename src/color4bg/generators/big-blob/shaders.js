export const dyeFragment = /* glsl */ `
	#ifdef GL_ES
	precision highp float;
	#endif

	#define TWO_PI 6.28318530718

	uniform vec2 u_resolution;
	uniform float u_time;

	uniform vec3 u_color_0;
	uniform vec3 u_color_1;
	uniform vec3 u_color_2;
	uniform vec3 u_color_3;
	uniform vec3 u_color_4;
	uniform vec3 u_color_5;
	uniform vec4 u_dye_0;
	uniform vec4 u_dye_1;
	uniform vec4 u_dye_2;
	uniform vec4 u_dye_3;
	uniform vec4 u_dye_4;
	uniform vec4 u_dye_5;

	vec4 blurDot ( vec3 color, vec2 st, vec2 pos, float inner, float outer ) {
		float pct = distance( st, pos );
		vec2 dist = st - pos;
		float alpha = 1. - smoothstep( inner, outer, pct );

		return vec4( color.rgb, alpha );
	}

	void main(){
		vec2 st = gl_FragCoord.xy/u_resolution;
		vec3 color = vec3(1.0);

		vec4 dot_0 = blurDot( u_color_0, st, u_dye_0.xy, u_dye_0[2], u_dye_0[3] );
		vec4 dot_1 = blurDot( u_color_1, st, u_dye_1.xy, u_dye_1[2], u_dye_1[3] );
		vec4 dot_2 = blurDot( u_color_2, st, u_dye_2.xy, u_dye_2[2], u_dye_2[3] );
		vec4 dot_3 = blurDot( u_color_3, st, u_dye_3.xy, u_dye_3[2], u_dye_3[3] );
		vec4 dot_4 = blurDot( u_color_4, st, u_dye_4.xy, u_dye_4[2], u_dye_4[3] );
		vec4 dot_5 = blurDot( u_color_5, st, u_dye_5.xy, u_dye_5[2], u_dye_5[3] );


		color = mix( u_color_0, u_color_1, st.x );
		color = mix( color, u_color_2, st.x*st.x + -0.040 );

		color = mix( color, dot_0.rgb, dot_0.a );
		color = mix( color, dot_1.rgb, dot_1.a );
		color = mix( color, dot_2.rgb, dot_2.a );
		color = mix( color, dot_3.rgb, dot_3.a );
		color = mix( color, dot_4.rgb, dot_4.a );
		color = mix( color, dot_5.rgb, dot_5.a );

		gl_FragColor = vec4(color,1.0);
	}
`

export const backgroundFragment = /* glsl */ `
	precision highp float;
	uniform vec3 u_color_0;
	varying vec2 vUv;
	void main() {
		gl_FragColor = vec4(u_color_0, 1.0);
	}
`

export const blobVertex = /* glsl */ `
	attribute vec3 position;
	attribute vec3 normal;
	attribute vec2 uv;
	uniform mat4 modelViewMatrix;
	uniform mat4 projectionMatrix;
	uniform mat3 normalMatrix;
	uniform vec3 u_light_direction;
	varying vec2 vUv;
	varying float lambertTerm;
	void main() {
		vUv = uv;

		vec3 N = normalize( vec3( normalMatrix * normal ) );
		vec3 L = normalize( u_light_direction );

		lambertTerm = dot( N, -L );

		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`

export const blobFragment = /* glsl */ `
	precision highp float;
	uniform sampler2D t_dye;
	uniform float u_time;
	uniform float u_magnitude;

	uniform vec3 u_color_0;

	varying vec2 vUv;
	varying float lambertTerm;
	const float speed = 15.0;

	void main() {
		vec2 wavyCoord;
		wavyCoord.s = vUv.s + (sin(u_time+vUv.t*speed) * u_magnitude);
		wavyCoord.t = vUv.t + (cos(u_time+vUv.s*speed) * u_magnitude);
		vec4 frameColor = texture2D(t_dye, wavyCoord);
		float l = lambertTerm * 1.47;
		vec3 finalColor = frameColor.rgb * (l) + u_color_0 * (1.0 - l);
		gl_FragColor = vec4(finalColor.rgb, 1.0);
	}
`

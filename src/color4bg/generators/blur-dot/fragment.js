export default /* glsl */ `
	#ifdef GL_ES
	precision highp float;
	#endif

	#define TWO_PI 6.28318530718

	uniform float u_time;
	uniform vec2 u_resolution;
	uniform float u_ratio;

	uniform vec3 u_color_0;
	uniform vec3 u_color_1;
	uniform vec3 u_color_2;
	uniform vec3 u_color_3;

	uniform float u_p0_s;
	uniform float u_p1_s;
	uniform float u_p2_s;
	uniform float u_p3_s;

	uniform float u_p0x;
	uniform float u_p0y;

	uniform float u_p1x;
	uniform float u_p1y;

	uniform float u_p2x;
	uniform float u_p2y;

	uniform float u_p3x;
	uniform float u_p3y;


	vec4 blurDot ( vec3 color, vec2 st, vec2 pos, float inner, float outer ) {

		float pct = distance( st, pos );

		float alpha = 1. - smoothstep( inner, outer, pct );

		return vec4( color.rgb, alpha );
	}

	vec3 blendColor ( vec3 color_0, vec3 color_1, float alpha ) {

		vec3 color = color_0 * ( 1.05 - alpha ) + color_1 * alpha;

		return color;

	}

	void main(){

		vec2 st = gl_FragCoord.xy / u_resolution;
		st.x *= u_ratio;
		st.x -= u_ratio / 2.;
		st.y -= 0.5;

		vec3 color = vec3(1.0);

		vec4 dot_color_0 = blurDot( u_color_0, st, vec2( u_p0x, u_p0y ), 0.1, u_p0_s );
		vec4 dot_color_1 = blurDot( u_color_1, st, vec2( u_p1x, u_p1y ), 0.1, u_p1_s );
		vec4 dot_color_2 = blurDot( u_color_2, st, vec2( u_p2x, u_p2y ), 0.1, u_p2_s );
		vec4 dot_color_3 = blurDot( u_color_3, st, vec2( u_p3x, u_p3y ), 0.1, u_p3_s );

		color = blendColor( color, dot_color_3.rgb, dot_color_3.a );
		color = blendColor( color, dot_color_2.rgb, dot_color_2.a );
		color = blendColor( color, dot_color_1.rgb, dot_color_1.a );
		color = blendColor( color, dot_color_0.rgb, dot_color_0.a );

		gl_FragColor = vec4(color,1.0);
	}
`

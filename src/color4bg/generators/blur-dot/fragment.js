import { blurDot, blendColor } from "../../glsl.js"

export default /* glsl */ `
	uniform float u_ratio;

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

	${blurDot}
	${blendColor}

	void main() {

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

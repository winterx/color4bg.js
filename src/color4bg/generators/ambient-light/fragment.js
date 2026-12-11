import { curl, blendColor } from "../../glsl.js"

export default /* glsl */ `
	uniform float u_speed;
	uniform float u_st_scale;
	uniform float u_curl_scale;
	uniform float u_brightness;
	uniform float u_darkness;

	${curl}
	${blendColor}

	void main() {
		vec2 pixel = 1.0/u_resolution.xy;
		vec2 st = gl_FragCoord.xy * pixel;

		vec2 move = u_loop * u_speed;
		vec3 d3 = curl( vec3( st * u_st_scale + vec2( move.x, 0.0 ), move.y ) ) * u_curl_scale + 0.5;

		vec4 color_0 = vec4( u_color_0, d3.r * u_brightness );
		vec4 color_1 = vec4( u_color_1, d3.g * u_brightness );
		vec4 color_2 = vec4( u_color_2, d3.b * u_brightness );
		vec4 color_3 = vec4( u_color_3, d3.r * u_brightness );
		vec4 color_4 = vec4( u_color_4, d3.g * u_brightness );
		vec4 color_5 = vec4( u_color_5, d3.b * u_brightness );

		vec3 color = vec3( u_darkness );

		color = blendColor( color, color_0.rgb, color_0.a );
		color = blendColor( color, color_1.rgb, color_1.a );
		color = blendColor( color, color_2.rgb, color_2.a );
		color = blendColor( color, color_3.rgb, color_3.a );
		color = blendColor( color, color_4.rgb, color_4.a );
		color = blendColor( color, color_5.rgb, color_5.a );

		gl_FragColor = vec4( color, 1.0);
	}
`

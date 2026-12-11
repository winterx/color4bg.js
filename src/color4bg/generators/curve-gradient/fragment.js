export default /* glsl */ `
	uniform float u_scale;

	vec3 lut2(float t) {
		if (t < 0.2) {
			// Interpolate between u_color_0 and u_color_1
			return mix(u_color_0, u_color_1, t / 0.2);
		} else if (t < 0.4) {
			// Interpolate between u_color_1 and u_color_2
			return mix(u_color_1, u_color_2, (t - 0.2) / 0.2);
		} else if (t < 0.6) {
			// Interpolate between u_color_2 and u_color_3
			return mix(u_color_2, u_color_3, (t - 0.4) / 0.2);
		} else if (t < 0.8) {
			// Interpolate between u_color_3 and u_color_4
			return mix(u_color_3, u_color_4, (t - 0.6) / 0.2);
		} else {
			// Interpolate between u_color_4 and u_color_5
			return mix(u_color_4, u_color_5, (t - 0.8) / 0.2);
		}
	}

	void main() {
		float mr = min(u_resolution.x, u_resolution.y);
		vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution.xy) / mr;

		vec2 sst = uv * u_scale;

		float d = -u_time * 0.5;
		float a = 0.0;
		for (float i = 0.0; i < 8.0; ++i) {
			a -= cos(i + d - a * sst.x);
			d += sin(sst.y * i + a);
		}
		d += u_time * 0.5;
		vec3 col = vec3(cos(sst * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
		col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5);

		float f = clamp(0.0, 1.0, col.r * col.r * col.b);

		vec3 finalCol = lut2(f);
		gl_FragColor = vec4(finalCol, 1);
	}
`

export default /* glsl */ `
	uniform sampler2D t_noise;
	uniform vec2 u_offset;
	uniform float u_scale;
	uniform float u_flow;
	uniform float u_foil;
	uniform float u_grain;

	vec4 noise4(vec2 p) {
		vec2 f = fract(p);
		vec2 uv = floor(p) + f * f * (3.0 - 2.0 * f);
		return texture2D(t_noise, (uv + 0.5) / 128.0) * 2.0 - 1.0;
	}

	// 每层旋转后再倍频，避免沿着噪声网格出现横竖直线。
	vec4 fbm(vec2 p) {
		mat2 octave = mat2(1.64, 1.23, -1.23, 1.64);
		vec4 n = noise4(p);
		p = octave * p;
		n += 0.52 * noise4(p);
		p = octave * p;
		n += 0.27 * noise4(p);
		p = octave * p;
		n += 0.14 * noise4(p);
		return n;
	}

	float ridge(float d, float width) {
		return 1.0 - smoothstep(0.0, width, abs(d));
	}

	void main() {
		vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
		float aspect = u_resolution.x / u_resolution.y;
		vec2 p = (uv - 0.5) * vec2(pow(aspect, 0.72), 1.0) * u_scale;
		vec2 drift = 0.15 * u_loop;

		// 大尺度的弯曲由各层共享，细节随深度变化。
		vec4 broad = fbm(p * 3.2 + u_offset + drift);
		vec2 q = p + u_flow * 0.055 * broad.xy;
		q += u_flow * 0.024 * fbm(q * 6.0 + u_offset).zw;
		vec4 wash = fbm(q * 8.0 + u_offset.yx - drift);
		vec4 fleck = fbm(p * 65.0 + u_offset + 0.9 * wash.xy);
		vec4 dust = noise4(p * 320.0 + u_offset);
		float wave = 0.054 * sin(q.x * 10.0 + u_offset.x * 0.58 + drift.y)
			+ 0.018 * sin(q.x * 22.0 + q.y * 7.0 + u_offset.y);
		float bed = uv.y + (q.y - p.y) + u_flow * (0.014 * wash.y - wave);
		bed += 0.004 * fbm(vec2(q.x * 22.0, bed * 46.0) + u_offset).w;
		float h = bed + 0.0035 * fleck.r + 0.0012 * dust.r;
		vec4 streak = fbm(vec2(q.x * 9.0, bed * 104.0) + u_offset);

		// 上部晕染的颜料和斜向墨迹。
		float diagonal = q.x + q.y * 0.9 + 0.042 * wash.x + 0.005 * fleck.g;
		vec4 silk = fbm(vec2(q.x * 6.0, diagonal * 65.0) + u_offset);
		float ink = sin(diagonal * 12.0 + u_offset.y - 1.2) + 0.45 * broad.z + 0.12 * silk.z;
		vec3 top = mix(u_color_0, u_color_4, clamp(0.33 + 0.34 * wash.z, 0.0, 1.0));
		top = mix(top, u_color_3, smoothstep(-0.23, 1.32, ink) * 0.94);
		top = mix(top, u_color_0, smoothstep(0.09, 0.35, h) * 0.64);
		top = mix(top, u_color_1, smoothstep(0.055, 0.46, h + 0.11 * broad.w + 0.035 * wash.w));
		top += 0.055 + 0.086 * wash.x + 0.039 * fleck.w + 0.072 * silk.y;
		top += ridge(ink - 0.68, 0.25) * (0.13 + 0.16 * silk.x);

		// 半透明的浅色夹层，边缘有积色。
		float seam = h - 0.345;
		vec3 rim = mix(u_color_0, u_color_5, 0.66 * min(u_foil, 1.0));
		vec3 center = mix(u_color_1, rim, ridge(seam, 0.09) * 0.88);
		center *= 1.0 - 0.23 * ridge(seam - 0.026, 0.023);
		center += 0.08 * wash.x + 0.09 * ridge(seam - 0.052, 0.008);
		center = mix(center, u_color_3, smoothstep(0.45, 0.62, h + 0.05 * wash.w));
		center = mix(center, u_color_5, u_foil * 0.36 * smoothstep(0.48, 1.18, wash.y + 0.14 * streak.z));
		center += 0.044 * streak.z + 0.048 * wash.z;

		// 下部由紧密的细纹过渡到宽阔的深色矿层。
		float shore = h - 0.55 + 0.025 * wash.w;
		float depth = h + 0.025 * wash.x + 0.012 * streak.x;
		vec3 sea = mix(u_color_2, u_color_3, smoothstep(0.54, 0.68, depth));
		sea = mix(sea, u_color_4, 0.71 * smoothstep(0.66, 0.95, depth + 0.065 * wash.z + 0.075 * silk.z));
		float strata = bed + 0.008 * streak.y + 0.001 * fleck.r;
		sea *= 0.91 + 0.22 * sin(strata * 79.0) + 0.24 * streak.x;
		sea += ridge(strata - 0.61, 0.013) * (0.38 + 0.42 * streak.z);
		sea += ridge(strata - 0.69, 0.008) * (0.35 + 0.3 * streak.z);
		sea += ridge(strata - 0.628, 0.003) * (0.41 + 0.32 * streak.y);
		float fault = mix(h, uv.y, 0.72) - 0.845 + 0.22 * sin(q.x * 2.35) + 0.029 * wash.w + 0.006 * fleck.w;
		vec3 deep = mix(u_color_4, u_color_0, smoothstep(0.0, 0.14, fault) * 0.58);
		deep = mix(deep, u_color_3, smoothstep(0.106, 0.226, fault + 0.055 * wash.x));
		deep *= 0.58 + 0.55 * smoothstep(-0.01, 0.08, fault);
		sea = mix(sea, deep, smoothstep(-0.04, 0.01, fault));
		sea += 0.32 * ridge(fault + 0.114 + 0.035 * wash.z, 0.041) * (0.71 + fleck.y);
		sea += 0.043 * fleck.b + 0.05 * wash.z + 0.044 * silk.x;
		sea += 0.34 * ridge(fault - 0.186, 0.065) * (0.7 + 0.37 * silk.x);
		sea += ridge(fault - 0.02, 0.006) * (0.34 + 0.34 * silk.w);

		vec3 color = mix(top, center, smoothstep(-0.015, 0.01, seam));
		color = mix(color, sea, smoothstep(-0.009, 0.006, shore));

		// 金箔会在层间聚集，沿着次级裂纹散开。
		vec4 grain = texture2D(t_noise, gl_FragCoord.xy / 128.0) * 2.0 - 1.0;
		float scatter = 0.39 * fleck.z + 0.59 * dust.y + 0.45 * grain.x;
		float width = max(0.001, 0.021 + 0.011 * wash.x + 0.008 * broad.x);
		float leaf = width * u_foil - abs(seam + 0.004 * fleck.b);
		leaf = max(leaf, u_foil * (0.012 + 0.023 * wash.x) - abs(shore));
		leaf = max(leaf, u_foil * (0.002 - 0.008 * wash.y) - abs(fault) - max(0.0, 0.55 - h));
		float cracks = max(ridge(ink - 0.2, 0.32), ridge(h - 0.47 - 0.05 * wash.x, 0.012));
		cracks = max(cracks, ridge(ink - 0.92, 0.13));
		float veins = max(ridge(h - 0.71, 0.014), ridge(fault - 0.024, 0.007));
		cracks = mix(cracks, veins, smoothstep(0.52, 0.57, h));
		float foil = max(leaf * 138.0, cracks * 0.86 - 1.09) + scatter;
		float mask = smoothstep(-0.14, 0.14, foil) * smoothstep(0.0, 0.25, u_foil);

		float glint = sin(5.0 * q.x + 12.0 * uv.y + u_time + 0.7 * wash.x);
		float light = 0.57 + 0.15 * glint + 0.11 * fleck.y + 0.31 * grain.g + 0.52 * dust.w;
		vec3 metal = mix(u_color_5 * u_color_5 * 0.72, u_color_5, smoothstep(-0.13, 0.49, light));
		metal = mix(metal, vec3(1.0), smoothstep(0.34, 1.06, light));
		// 颜料表面的细碎反光。
		color += u_grain * 0.64 * smoothstep(0.93, 1.63, fleck.w * 0.52 + dust.z * 0.65 + grain.y * 0.77);
		color += u_grain * (0.078 * grain.w + 0.065 * dust.w);
		gl_FragColor = vec4(mix(color, metal, mask), 1.0);
	}
`

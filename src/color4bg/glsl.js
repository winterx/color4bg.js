// 公共 GLSL 片段。在 fragment 里用 ${lut} 这样的方式引用，没用到的片段不会被打包

// ---- 框架自动加在每个 shader 最前面的声明，生成器不需要再写 ----

export const vertexPrelude = /* glsl */ `
	attribute vec3 position;
	attribute vec2 uv;
	uniform mat4 modelViewMatrix;
	uniform mat4 projectionMatrix;
	uniform float u_time;
	uniform vec2 u_loop;
	varying vec2 vUv;
`

export const fragmentPrelude = ({ colors, passes }) => /* glsl */ `
	precision highp float;
	uniform float u_time;
	uniform vec2 u_loop;
	uniform vec2 u_resolution;
	varying vec2 vUv;
	${Array.from({ length: colors }, (_, i) => `uniform vec3 u_color_${i};`).join(" ")}
	${Object.keys(passes).map((name) => `uniform sampler2D t_${name};`).join(" ")}
`

export const feedbackPrelude = /* glsl */ `
	uniform sampler2D t_prev;
	uniform float u_step;
`

export const defaultVertex = /* glsl */ `
	void main() {
		vUv = uv;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`

// ---- 调色 ----

// 把 0~1 的数值映射到 6 种颜色，相邻颜色之间平滑过渡，首尾都是 u_color_0
export const lut = /* glsl */ `
	vec3 lut(float x) {
		if (x < 0.0 || x > 1.0) return u_color_0;

		return u_color_0 * smoothstep(1.0, 0.0, abs(x - 0.0) * 6.0) +
			u_color_1 * smoothstep(1.0, 0.0, abs(x - 0.167) * 6.0) +
			u_color_2 * smoothstep(1.0, 0.0, abs(x - 0.334) * 6.0) +
			u_color_3 * smoothstep(1.0, 0.0, abs(x - 0.500) * 6.0) +
			u_color_4 * smoothstep(1.0, 0.0, abs(x - 0.667) * 6.0) +
			u_color_5 * smoothstep(1.0, 0.0, abs(x - 0.833) * 6.0) +
			u_color_0 * smoothstep(1.0, 0.0, abs(x - 1.0) * 6.0);
	}
`

// 按透明度叠加颜色，比 mix 略亮
export const blendColor = /* glsl */ `
	vec3 blendColor(vec3 base, vec3 color, float alpha) {
		return base * (1.05 - alpha) + color * alpha;
	}
`

// 边缘模糊的圆点。rgb 是颜色，a 是透明度
export const blurDot = /* glsl */ `
	vec4 blurDot(vec3 color, vec2 st, vec2 center, float inner, float outer) {
		return vec4(color, 1.0 - smoothstep(inner, outer, distance(st, center)));
	}
`

// 六团互相融合的颜色。位置和大小由 u_dye_0…5 决定：(x, y, 内径, 外径)。这是一个完整的 fragment
export const dyeFragment = /* glsl */ `
	uniform vec4 u_dye_0;
	uniform vec4 u_dye_1;
	uniform vec4 u_dye_2;
	uniform vec4 u_dye_3;
	uniform vec4 u_dye_4;
	uniform vec4 u_dye_5;

	${blurDot}

	vec3 addDye(vec3 base, vec3 color, vec2 st, vec4 dye) {
		vec4 spot = blurDot(color, st, dye.xy, dye.z, dye.w);
		return mix(base, spot.rgb, spot.a);
	}

	void main() {
		vec2 st = gl_FragCoord.xy / u_resolution;

		vec3 color = mix(u_color_0, u_color_1, st.x);
		color = mix(color, u_color_2, st.x * st.x - 0.040);

		color = addDye(color, u_color_0, st, u_dye_0);
		color = addDye(color, u_color_1, st, u_dye_1);
		color = addDye(color, u_color_2, st, u_dye_2);
		color = addDye(color, u_color_3, st, u_dye_3);
		color = addDye(color, u_color_4, st, u_dye_4);
		color = addDye(color, u_color_5, st, u_dye_5);

		gl_FragColor = vec4(color, 1.0);
	}
`

// ---- 质感 ----

// 叠加颗粒
export const grain = /* glsl */ `
	float random(vec2 co) {
		return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
	}

	vec3 grain(vec3 color, float amount) {
		float noise = (random(vUv) - 0.5) * amount;
		return color + color * noise;
	}
`

// 随时间波动的偏移量，用来扭曲 uv 或顶点，vertex 和 fragment 都可以用
export const wave = /* glsl */ `
	vec2 wave(vec2 st) {
		return vec2(sin(u_time + st.y * 15.0), cos(u_time + st.x * 15.0));
	}
`

// ---- 噪声 ----

// 三维 simplex 噪声，返回 -1~1。作者 Ian McEwan, Ashima Arts（MIT）
export const snoise = /* glsl */ `
	vec4 taylorInvSqrt(in vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

	vec3 mod289(const in vec3 x) { return x - floor(x * (1. / 289.)) * 289.; }
	vec4 mod289(const in vec4 x) { return x - floor(x * (1. / 289.)) * 289.; }

	vec4 permute(const in vec4 v) { return mod289(((v * 34.0) + 1.0) * v); }

	float snoise(in vec3 v) {
		const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
		const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

		// First corner
		vec3 i  = floor(v + dot(v, C.yyy) );
		vec3 x0 =   v - i + dot(i, C.xxx) ;

		// Other corners
		vec3 g = step(x0.yzx, x0.xyz);
		vec3 l = 1.0 - g;
		vec3 i1 = min( g.xyz, l.zxy );
		vec3 i2 = max( g.xyz, l.zxy );

		//   x0 = x0 - 0.0 + 0.0 * C.xxx;
		//   x1 = x0 - i1  + 1.0 * C.xxx;
		//   x2 = x0 - i2  + 2.0 * C.xxx;
		//   x3 = x0 - 1.0 + 3.0 * C.xxx;
		vec3 x1 = x0 - i1 + C.xxx;
		vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
		vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y

		// Permutations
		i = mod289(i);
		vec4 p = permute( permute( permute(
					i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
				+ i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
				+ i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

		// Gradients: 7x7 points over a square, mapped onto an octahedron.
		// The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)
		float n_ = 0.142857142857; // 1.0/7.0
		vec3  ns = n_ * D.wyz - D.xzx;

		vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)

		vec4 x_ = floor(j * ns.z);
		vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)

		vec4 x = x_ *ns.x + ns.yyyy;
		vec4 y = y_ *ns.x + ns.yyyy;
		vec4 h = 1.0 - abs(x) - abs(y);

		vec4 b0 = vec4( x.xy, y.xy );
		vec4 b1 = vec4( x.zw, y.zw );

		//vec4 s0 = vec4(lessThan(b0,0.0))*2.0 - 1.0;
		//vec4 s1 = vec4(lessThan(b1,0.0))*2.0 - 1.0;
		vec4 s0 = floor(b0)*2.0 + 1.0;
		vec4 s1 = floor(b1)*2.0 + 1.0;
		vec4 sh = -step(h, vec4(0.0));

		vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
		vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

		vec3 p0 = vec3(a0.xy,h.x);
		vec3 p1 = vec3(a0.zw,h.y);
		vec3 p2 = vec3(a1.xy,h.z);
		vec3 p3 = vec3(a1.zw,h.w);

		//Normalise gradients
		vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
		p0 *= norm.x;
		p1 *= norm.y;
		p2 *= norm.z;
		p3 *= norm.w;

		// Mix final noise value
		vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
		m = m * m;
		return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
									dot(p2,x2), dot(p3,x3) ) );
	}
`

// 三维旋度噪声，返回单位向量。引用它时不需要再引用 snoise
export const curl = /* glsl */ `
	${snoise}

	vec3 snoise3( vec3 x ){
		float s  = snoise(vec3( x ));
		float s1 = snoise(vec3( x.y - 19.1 , x.z + 33.4 , x.x + 47.2 ));
		float s2 = snoise(vec3( x.z + 74.2 , x.x - 124.5 , x.y + 99.4 ));
		return vec3( s , s1 , s2 );
	}

	vec3 curl( vec3 p ){
		const float e = .1;
		vec3 dx = vec3( e   , 0.0 , 0.0 );
		vec3 dy = vec3( 0.0 , e   , 0.0 );
		vec3 dz = vec3( 0.0 , 0.0 , e   );

		vec3 p_x0 = snoise3( p - dx );
		vec3 p_x1 = snoise3( p + dx );
		vec3 p_y0 = snoise3( p - dy );
		vec3 p_y1 = snoise3( p + dy );
		vec3 p_z0 = snoise3( p - dz );
		vec3 p_z1 = snoise3( p + dz );

		float x = p_y1.z - p_y0.z - p_z1.y + p_z0.y;
		float y = p_z1.x - p_z0.x - p_x1.z + p_x0.z;
		float z = p_x1.y - p_x0.y - p_y1.x + p_y0.x;

		const float divisor = 1.0 / ( 2.0 * e );
		return normalize( vec3( x , y , z ) * divisor );
	}
`

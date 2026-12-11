export default /* glsl */ `
	#ifdef GL_ES
	precision highp float;
	#endif

	uniform float u_time;
	uniform vec2 u_resolution;

	uniform vec3 u_color_0;
	uniform vec3 u_color_1;
	uniform vec3 u_color_2;
	uniform vec3 u_color_3;

	uniform float u_scale;
	uniform float u_rand_1;
	uniform float u_rand_2;

	#define S(a,b,t) smoothstep(a,b,t)

	varying vec2 vUv;

	mat2 Rot(float a)
	{
		float s = sin(a);
		float c = cos(a);
		return mat2(c, -s, s, c);
	}

	vec2 hash( vec2 p )
	{
		p = vec2( dot(p,vec2(2127.1,81.17)), dot(p,vec2(1269.5,283.37)) );
		return fract(sin(p)*43758.5453);
	}

	float noise( in vec2 p )
	{
		vec2 i = floor( p );
		vec2 f = fract( p );

		vec2 u = f*f*(3.0-2.0*f);

		float n = mix( mix( dot( -1.0+2.0*hash( i + vec2(0.0,0.0) ), f - vec2(0.0,0.0) ),
							dot( -1.0+2.0*hash( i + vec2(1.0,0.0) ), f - vec2(1.0,0.0) ), u.x),
						mix( dot( -1.0+2.0*hash( i + vec2(0.0,1.0) ), f - vec2(0.0,1.0) ),
							dot( -1.0+2.0*hash( i + vec2(1.0,1.0) ), f - vec2(1.0,1.0) ), u.x), u.y);
		return 0.5 + 0.5*n;
	}


	void main()
	{
		vec2 uv = gl_FragCoord.xy/u_resolution.xy;
		float ratio = u_resolution.x / u_resolution.y;

		vec2 tuv = vUv;
		tuv *= u_scale;
		tuv -= .5;

		// rotate with Noise
		float degree = noise(vec2(u_time*.1, tuv.x*tuv.y));

		tuv *= Rot( radians( ( degree - 0.5 ) * 720. + 180. ));

		// Wave warp with sin
		float frequency = 5.;
		float amplitude = 130.;
		float speed = 2.;
		tuv.x += sin( tuv.y * frequency + speed ) / amplitude;
		tuv.y += sin( tuv.x * frequency * 1.5 + speed ) / ( amplitude * .5 );

		vec3 layer1 = mix( u_color_0, u_color_1, S( -0.3, .2, ( tuv * Rot( radians( u_rand_1 ))).x));
		vec3 layer2 = mix( u_color_2, u_color_3, S( -0.3, .2, ( tuv * Rot( radians( u_rand_2 ))).x));

		vec3 finalComp = mix( layer1, layer2, S( 0.5, -0.3, tuv.y ) );

		gl_FragColor = vec4( finalComp, 1.0 );
	}
`

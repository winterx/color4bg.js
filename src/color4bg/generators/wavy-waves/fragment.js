export default /* glsl */ `
	#ifdef GL_ES
	precision highp float;
	#endif

	uniform vec2 u_resolution;
	uniform float u_time;
	uniform float u_expand;
	uniform float u_scale;

	varying vec2 vUv;

	float f(in vec2 p)
	{
		//return sin(p.x+sin(p.y+u_time*0.1)) * sin(p.y*p.x*0.1+u_time*0.2);
		return sin( p.x + sin( p.y + u_time ) ) * sin( p.y * p.x * 0.1 + u_time );
	}


	//---------------Field to visualize defined here-----------------
	vec2 field(in vec2 p)
	{
		vec2 ep = vec2(.05,0.);
		vec2 rz= vec2(0);
		for( int i=0; i<7; i++ )
		{
		float t0 = f(p);
		float t1 = f(p + ep.xy);
		float t2 = f(p + ep.yx);
		vec2 g = vec2((t1-t0), (t2-t0))/ep.xx;
		vec2 t = vec2(-g.y,g.x);

		p += 0.9 * t + g * 0.3;
		rz= t;
		}

		return rz;
	}

	uniform vec3 u_color_0;
	uniform vec3 u_color_1;
	uniform vec3 u_color_2;
	uniform vec3 u_color_3;
	uniform vec3 u_color_4;
	uniform vec3 u_color_5;

	const float x1 = 0.0;
	const float x2 = 0.167;
	const float x3 = 0.334;
	const float x4 = 0.500;
	const float x5 = 0.667;
	const float x6 = 0.833;
	const float x7 = 1.0;


	vec3 lut( float x ) {

		if(x<0.0 || x>1.0)
			return u_color_0;

		vec3 color = vec3(1.0);

		float P1 = abs(x - x1);
		float P2 = abs(x - x2);
		float P3 = abs(x - x3);
		float P4 = abs(x - x4);
		float P5 = abs(x - x5);
		float P6 = abs(x - x6);
		float P7 = abs(x - x7);

		float R1 = smoothstep( 1., -0.0, P1 * u_expand) / 1.;
		float R2 = smoothstep( 1., -0.0, P2 * u_expand) / 1.;
		float R3 = smoothstep( 1., -0.0, P3 * u_expand) / 1.;
		float R4 = smoothstep( 1., -0.0, P4 * u_expand) / 1.;
		float R5 = smoothstep( 1., -0.0, P5 * u_expand) / 1.;
		float R6 = smoothstep( 1., -0.0, P6 * u_expand) / 1.;
		float R7 = smoothstep( 1., -0.0, P7 * u_expand) / 1.;

		color = u_color_0 * R1 +
				u_color_1 * R2 +
				u_color_2 * R3 +
				u_color_3 * R4 +
				u_color_4 * R5 +
				u_color_5 * R6 +
				u_color_0 * R7;

		return color;
	}

	void main()
	{
		vec2 p = gl_FragCoord.xy / u_resolution.xy-0.5;
		p.x *= u_resolution.x/u_resolution.x;
		p *= u_scale;

		vec2 fld = field(p);

		float factor = (1. - fld.y) * (0.5 - fld.x);
		vec3 col = lut( factor );

		gl_FragColor = vec4(col,1.0);
	}
`

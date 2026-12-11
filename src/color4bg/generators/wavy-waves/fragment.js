import { lut } from "../../glsl.js"

export default /* glsl */ `
	uniform float u_scale;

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

	${lut}

	void main() {
		vec2 p = gl_FragCoord.xy / u_resolution.xy-0.5;
		p.x *= u_resolution.x/u_resolution.x;
		p *= u_scale;

		vec2 fld = field(p);

		float factor = (1. - fld.y) * (0.5 - fld.x);
		vec3 col = lut( factor );

		gl_FragColor = vec4(col,1.0);
	}
`

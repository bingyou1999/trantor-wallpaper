#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 screen;
uniform vec2 lastSun;
uniform float phase,rotation,age;
uniform int pass,divisions;
uniform sampler2D terrain;
layout(location=0) in vec3 built;
layout(location=1) in vec3 collapsed;
layout(location=2) in vec3 smoothNormal;
layout(location=3) in vec4 texLife;
layout(location=4) in vec4 surface;
out vec2 uv;
out vec3 world,localEast;
out vec4 data,details;
out vec3 shadowPos;
const float tau=6.28318530718;
const float camera=6.75;
const mat2 axis=mat2(.994522,.104528,-.104528,.994522);
const vec3 sun=vec3(-.704389,-.578606,.411124);
vec3 sunspace(vec3 p){
 vec3 east=normalize(cross(vec3(0.,1.,0.),sun));
 vec3 north=cross(sun,east);
 return vec3(dot(p,east),dot(p,north),-dot(p,sun))/1.215;
}
vec3 orient(vec3 point){
 float cs=cos(rotation*tau), sn=sin(rotation*tau);
 point.xz=mat2(cs,sn,-sn,cs)*point.xz;
 point.xy=axis*point.xy;
 return point;
}
void main(){
 data=vec4(0.); details=vec4(0.);
 if(pass!=1&&pass!=3){
  vec2 pt=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(2.*pt-1.,pass==0?.99999:0.,1.);
  uv=vec2(pt.x,1.-pt.y);world=vec3(0.);localEast=vec3(0.);shadowPos=world;return;
 }
 if(pass==3){
   float t=phase*180.;
   float lapse=t-texLife.z;
   float start=surface.z;
   float seed=surface.w;
   float width=9.8+seed*2.80;
   float fallen=smoothstep(0.,texLife.w,lapse);
   float repair=smoothstep(start,start+width,t);
   float ruin=fallen*(1.-repair);
   vec3 p=mix(built,collapsed,ruin);
   // Powers are keyed by physical pier, not by which hemisphere faces us.
   float lamps=1.-smoothstep(-10.,-3.,lapse+seed*3.);
   float litAt=start+4.75+1.5*seed;
   float light=max(lamps,smoothstep(litAt,litAt+6.70,t));
   if(texLife.z<-.5){
     // The old peeled edge and the broken galleries recede beneath the
     // new plates. The fixed undercity on the front always stays in place.
     ruin=1.;light=0.;repair=0.;p=collapsed;
     if(texLife.z>-250.){
       float gone=1.-smoothstep(24.,38.,t)+smoothstep(114.,124.,t);
       p*=1.-.158*gone;
     }
   }
   world=orient(p);
   localEast=orient(smoothNormal);
   data=vec4(surface.xy,ruin,light);
   details=vec4(seed,repair,length(p),lapse);
   uv=texLife.xy;
 }else{
   int stride=divisions*2+1;
   uv=vec2(float(gl_VertexID%stride)/float(divisions*2),float(gl_VertexID/stride)/float(divisions));
   float longi=(uv.x-.5-rotation)*tau;
   float lat=(uv.y-.5)*tau*.5;
   vec3 pos=vec3(sin(longi)*cos(lat),sin(lat),cos(longi)*cos(lat));
   localEast=vec3(axis*vec2(cos(longi),0.),-sin(longi));
   pos.xy=axis*pos.xy;
   vec3 h=textureLod(terrain,uv,.4).rgb;
   float elev=(mix(h.x,h.y,age)-.5)*.127;
   world=pos*(.961+.022*h.b+elev-.046*h.b*(1.-age));
 }
 #ifdef SHADOW
  gl_Position=vec4(sunspace(world),1.);
 #else
  // Reproject into the exact orientation of the latest light-space map.
  vec3 p=world;
  p.xy=transpose(axis)*p.xy;
  p.xz=mat2(lastSun.x,lastSun.y,-lastSun.y,lastSun.x)*p.xz;
  p.xy=axis*p.xy;
  shadowPos=sunspace(p)*.5+.5;
  float scale=max(screen.x/2560.,screen.y/1440.);
  float w=camera-world.z;
  vec2 xy=(vec2(205.,-14.)*w+648.*world.xy*sqrt(camera*camera-1.))*scale;
  gl_Position=vec4(xy/screen*vec2(2.,-2.),1.038*w-.5707,w);
 #endif
}

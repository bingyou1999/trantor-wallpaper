#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
layout(location=3) in vec4 pose;
layout(location=4) in vec4 spin;
layout(location=5) in vec4 coat;
uniform int pass;
uniform vec2 screen;
out vec3 position,N;
out vec4 tint,info;
out vec2 sz;
const float D=6.75;
mat2 twist(float x){return mat2(cos(x),sin(x),-sin(x),cos(x));}
vec3 orient(vec3 pos){
 pos.yz=twist(spin.y)*pos.yz;
 pos.xz=twist(spin.z)*pos.xz;
 pos.xy=twist(spin.x)*pos.xy;
 return pos;
}
void main(){
 vec2 delta=vec2(0.);
 tint=coat;sz=vec2(spin.w,pose.w);
 if(pass==4){
  position=pose.xyz+orient(point)*pose.w;
  N=orient(normal);
  info=paint;
 }else{
  const vec2 pieces[6]=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,-1),vec2(1,1),vec2(-1,1));
  vec2 corner=pieces[gl_VertexID%6];
  position=pose.xyz;
  delta=twist(spin.x)*(corner*vec2(pose.w,spin.y));
  info=vec4(corner,spin.z,spin.w);
  N=vec3(0.);
 }
 float w=D-position.z;
 vec2 xy=vec2(205.,-14.)*w+648.*position.xy*sqrt(D*D-1.)+delta*w;
 gl_Position=vec4(xy*max(screen.x/2560.,screen.y/1440.)/screen*vec2(2.,-2.),1.038*w-.5707,w);
}

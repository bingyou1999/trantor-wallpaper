#version 300 es
precision highp float;
precision highp int;
in vec3 position,N;
in vec4 tint,info;
in vec2 sz;
uniform sampler2D liner,frieze,alloy,night;
uniform int pass;
out vec4 outColor;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
void main(){
 if(pass!=4){
  vec2 q=info.xy;
  float d=length(q),a=0.;
  if(info.z<.5){
    // Rapid forward sweep. The vanishing end of the line is feathered,
    // the other end terminates at the expanding point of arrival.
    float behind=.5-.5*q.x;
    float width=.078+.29*behind;
    a=(exp(-sq(q.y/width))*1.26+.39*exp(-sq(q.y/(width*2.9))))*pow(1.-behind,1.48);
    a*=1.-smoothstep(.933,1.,q.x);
  }else if(info.z<1.5){
    float r=length(q);
    a=1.26*exp(-174.*sq(r))+.36*exp(-16.*sq(r))+.12*exp(-5.*r);
    a+=.55*exp(-abs(q.y)*42.)*exp(-abs(q.x)*3.)+.36*exp(-abs(q.x)*55.)*exp(-abs(q.y)*5.);
  }else if(info.z<2.5){
    float behind=.5-.5*q.x;
    a=exp(-sq(q.y/.269)-4.63*behind)*smoothstep(.98,1.08,1.93-q.x);
  }else{
    a=exp(-12.*sq(d))+.18*exp(-6.*sq(d));
  }
  outColor=vec4(tint.rgb*tint.a*a,0.);return;
 }
 vec3 look=normalize(vec3(0.,0.,6.75)-position);
 vec3 n=normalize(N);
 if(dot(look,n)<0.)n=-n;
 vec3 sun=normalize(vec3(-.704389,-.578606,.411124));
 float solar=sat(dot(n,sun));
 float key=tint.x,alpha=tint.y,drive=tint.z,id=tint.w;
 bool live=id<4.5, chip=id>10.5;
 float refl=pow(sat(dot(n,normalize(look+sun))),32.);
 float rim=pow(1.-sat(dot(n,look)),2.37);
 float bounce=sat(dot(n,normalize(-position)));
 vec2 uv=info.xy;
 vec3 engraved=texture(alloy,uv*vec2(1.63,1.09)+vec2(.24,.068),-.52).rgb;
 vec3 filth=texture(night,vec2(.12,.08)+uv*.83,-.59).rgb;
 vec3 albedo=vec3(.244,.312,.432);
 vec3 glow=vec3(0.);
 float shininess=.75;
 int m=int(info.z+.5);
 if(m==0){
   vec3 art=texture(liner,uv,-.68).rgb;
   float dark=smoothstep(.046,.188,art.g);
   albedo=mix(vec3(.121,.19,.28),art*vec3(.99,1.02,1.098),dark);
   albedo*=.87+.23*engraved;
   glow+=vec3(.14,.54,.94)*smoothstep(.17,.46,art.b-art.r)*drive;
   shininess=.56;
 }else if(m==1){
   albedo=engraved*vec3(.93,.987,1.05);
 }else if(m==2){
   albedo=engraved*vec3(.202,.244,.337);
 }else if(m==3){
   albedo=vec3(.929,.676,.323)*(.54+.58*engraved);
   shininess=1.18;
 }else if(m==4){
   vec3 light=texture(frieze,uv,-.35).rgb;
   albedo=light*.56;
   glow+=vec3(1.,.682,.302)*smoothstep(.161,.618,light.r);
 }else if(m==5){
   albedo=vec3(.93,.77,.445);glow+=vec3(.49,.35,.19);
 }else if(m==6){
   albedo=vec3(.413,.263,.133)*(.45+filth);
 }else if(m==7){
   albedo=vec3(.052,.38,.558);glow+=vec3(.216,.835,1.08)*drive;
 }else if(m==8){
   albedo=engraved*vec3(.654,.597,.528);
 }
 vec3 diffuse=vec3(.451,.498,.605)+vec3(.878,.857,.756)*solar+vec3(.162,.19,.285)*bounce;
 vec3 metal=albedo*diffuse*info.w+vec3(1.,.86,.642)*refl*shininess*.59+vec3(.53,.73,.979)*rim*.284;
 if(live)metal+=glow;
 else{
   float stain=clamp(filth.g*4.19,.19,1.15);
   metal*=mix(vec3(.454,.521,.643),vec3(.77,.862,.984),stain);
   metal+=vec3(.024,.029,.042);
   if(chip)metal+=vec3(.071,.096,.125)*(.355+.65*solar)+vec3(.185,.197,.206)*rim;
   if(m==6)metal+=vec3(.193,.067,.036)*rim;
 }
 metal*=key;
 if(!live)metal=mix(metal,vec3(.066,.087,.139),.25*(1.-key));
 outColor=vec4(metal,1.)*alpha;
}

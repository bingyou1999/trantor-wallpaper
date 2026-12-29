#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 uv;
in vec3 world,localEast;
in vec4 data,details;
in vec3 shadowPos;
uniform sampler2D frieze,skyDust,metropolis;
uniform highp sampler2DShadow lightDepth;
uniform sampler2D alloy,leaves,growth;
out vec4 outColor;
uniform sampler2D back,dawn,fall,night,historyMap,mist,nearLayer,route,terrain;
uniform vec2 screen;
uniform float phase,rotation,age;
uniform int pass;
const float tau=6.28318530718;
const float D=6.75;
const vec3 gold=vec3(1.,.626,.376);
const vec3 sun=vec3(-.704389,-.578606,.411124);
vec3 sunspace(vec3 p){
 vec3 east=normalize(cross(vec3(0.,1.,0.),sun));
 vec3 north=cross(sun,east);
 return vec3(dot(p,east),dot(p,north),-dot(p,sun))/1.215;
}
const vec3 skyHue=vec3(.40,.53,.86);
const mat2 undo=mat2(.994522,-.104528,.104528,.994522);
float sq(float a){return a*a;}
float sat(float a){return clamp(a,0.,1.);}
float s(float a,float b,float x){return smoothstep(a,b,x);}
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
float train(float t,float k,float width){
 float d=abs(fract(t*k)-.5);
 return 1.-s(.002,width,d)+.21*(1.-s(.001,width*2.7,d));
}
float heightAt(vec2 pos,float level){
 vec2 h=textureLod(terrain,pos,level).rg;
 return (mix(h.x,h.y,age)-.5)*.127;
}
float shadow(){
 vec3 sc=shadowPos;
 sc.z-=.00058;
 return texture(lightDepth,sc);
}
vec3 surface(){
 vec3 n=normalize(world);
 vec3 e=normalize(localEast);
 vec3 v=normalize(cross(n,e));
 vec3 view=normalize(vec3(0.,0.,D)-world);
 float face=max(.0,dot(n,view));
 float solar=dot(n,sun);
 float day=s(-.24,.74,solar);
 float lon=uv.x-.5;
 vec2 a=vec2(.5+lon*2.25,.545+.97*(uv.y-.5));
 float arc=fract(lon)-.5;
 float lat=uv.y-.5;
 vec2 b=vec2(.5+2.36*arc,.5+1.25*lat-.89*lat*lat*lat);
 vec2 wing=arc<0.?vec2(.70+1.82*(arc+.25),b.y):vec2(.27+1.77*(arc-.25),1.-b.y);
 vec2 grove=texture(growth,uv).rg;
 vec3 hist=texture(historyMap,a).rgb;
 vec3 rock=texture(terrain,uv).rgb;
 float outer=rock.b;
 float h=(mix(rock.r,rock.g,age)-.5)*.127;
 vec2 stepSize=vec2(.00093,.00186);
 float circum=max(.14,cos((uv.y-.5)*tau*.5));
 float dx=(heightAt(uv+vec2(stepSize.x,0.),.97)-heightAt(uv-vec2(stepSize.x,0.),.97))/(circum*tau*stepSize.x*2.);
 float dy=(heightAt(uv+vec2(0.,stepSize.y),.97)-heightAt(uv-vec2(0.,stepSize.y),.97))/(tau*stepSize.y);
 vec3 normal=normalize(n-.57*(dx*e+dy*v));
 float light=dot(sun,normal);
 // Follow the sunward slope at three distances on the rotating terrain.
 vec2 towards=vec2(dot(sun,e)/circum,2.*dot(sun,v))/tau;
 float at1=heightAt(uv+.016*towards,1.12)-h-.016*solar;
 float at2=heightAt(uv+.045*towards,1.65)-h-.045*solar;
 float at3=heightAt(uv+.095*towards,2.8)-h-.095*solar-.0045;
 float occlude=s(.002,.018,max(at1,max(at2,at3)));
 float sh=shadow();
 float direct=s(-.16,.95,light)*s(-.075,.29,solar)*(1.-occlude*.72)*sh;
 float rim=1.-s(.008,.53,face);
 float ambient=.83+.17*s(-.034,.013,h);
 float segment=phase-.125;
 float seconds=phase*180.;
 float renewal=s(111.,127.,seconds);
 float horizon=1.-s(.07,.68,face);
 vec3 jewel=texture(dawn,a,.04+.77*horizon).rgb;
 vec3 ash=texture(fall,a).rgb;
 vec3 trench=mix(texture(night,b).rgb,texture(night,wing).rgb,grove.g);
 float dist=length(a-vec2(.50,.474));
 float vent=length(a-vec2(.5,.474));
 float mainRoad=s(.42,.84,jewel.r)*s(.02,.24,jewel.r-jewel.b);
 float core=1.-s(.016,.065,dist);
 float outage=-.121+.132*hist.r+.032*core+mainRoad*(.015+.029*hist.b);
 float collapse=max(outage+.017,-.056+.168*hist.g);
 float dead=s(outage-.013,outage+.016,segment)*(1.-renewal);
 float broken=s(collapse-.010,collapse+.017,segment)*(1.-renewal);
 // A cold unlit shell is lit from above. Window and fracture emission are
 // separate from the colour of the masonry and retain their own luminance.
 float cityLights=s(.004,.257,jewel.r-jewel.b)*s(.22,.79,jewel.r);
 float halo=exp(-sq(dist/.102));
 float embers=s(.055,.19,ash.r-ash.b);
 float trenchLight=s(.048,.37,trench.r-trench.b);
 float flick=1.-dead;
 vec3 colour=mix(jewel*vec3(.625,.710,.858),ash*vec3(1.20,1.19,1.16),dead*.91);
 colour=mix(colour,ash*vec3(1.06,1.12,1.22),broken);
 colour=mix(colour,trench*vec3(.80,.87,1.03),outer);
 // Fine engraved highlights stay fixed in the coordinates of the ruins.
 // Only exposed, near-facing metal receives this second level of detail.
 vec2 detailUV=vec2(uv.x*12.+uv.y*1.7,uv.y*5.2-uv.x*2.3);
 vec3 detail=texture(alloy,detailUV,-.46).rgb;
 float brushed=(detail.g-.69)*.56;
 float bare=s(.055,.18,colour.b)*s(.012,.076,colour.b-colour.r+.011);
 colour*=1.+brushed*bare*s(.21,.79,face);
 // Keep the undercity below the bright, nearer rim of the broken plates.
 colour*=1.-.235*bare*broken*(1.-outer);
 // A second skin sits on the exposed ledges, shaded by the same shell relief.
 float forest=grove.r*mix(broken,age,outer);
 vec3 leaf=texture(leaves,uv*vec2(6.,3.),-.28).rgb;
 float twig=dot(leaf,vec3(.16,.71,.13));
 vec3 ivy=vec3(.045,.082,.068)+vec3(.89,1.13,.82)*twig;
 float leafCover=s(.135,.94,forest*(.825+1.88*twig));
 colour=mix(colour,ivy,.87*leafCover);
 vec3 shade=vec3(.174,.21,.31)+day*vec3(.38,.39,.45)+direct*vec3(.88,.80,.68);
 vec3 diffuse=colour*shade*ambient*(.62+.38*sh);
 float frost=(1.-s(.06,.78,face))*(.28+.72*day);
 vec3 peak=mix(vec3(1.,.658,.46),vec3(1.,.934,.82),s(.52,1.,jewel.g));
 vec3 lamps=peak*(.54+.54*jewel.r);
 float alive=max(cityLights,core*.65)*flick*.75;
 vec3 lit=mix(diffuse,lamps,(.722-.411*horizon)*alive*(1.-outer));
 lit+=gold*(.254*halo+.23*exp(-sq(dist/.027)))*flick*(1.-outer);
 vec2 radial=(a-vec2(.50,.474))*vec2(2.7,3.23);
 float along=dot(radial,-normalize(towards));
 float across=abs(dot(radial,normalize(vec2(towards.y,-towards.x))));
 float shadow=s(.04,.13,along)*(1.-s(.145,.33,along))*(1.-s(.015,.127,across));
 lit*=1.-shadow*.44*(1.-age);
 float smoke=s(.0,.019,segment-collapse+.02)*(1.-s(.001,.035,segment-collapse));
 lit+=vec3(.102,.095,.091)*smoke*(hist.b+.25)*(1.-outer);
 vec3 fires=mix(ash*vec3(1.12,1.05,.98),trench*vec3(1.05,1.03,.98),outer);
 float inner=mix(embers*broken,trenchLight,outer);
 lit=mix(lit,fires,inner*.94*(1.-leafCover));
 lit+=gold*broken*(.215*exp(-sq(vent/.013))+.091*exp(-sq(vent/.052)))*(1.-outer);
 // Sun on the exposed fields and a few rooms of the surviving precinct.
 lit+=vec3(.07,.069,.023)*trenchLight*outer;
 // When the power returns, windows in the galleries underneath the
 // breach come on in little groups before the outer roof closes.
 float bringUp=s(106.,116.,seconds)*(1.-s(120.,132.,seconds));
 if(bringUp>0.&&outer>.01){
   vec2 pos=vec2(2.36*arc,1.25*lat);
   float th=length((pos-vec2(.099,-.133))*vec2(1.,.81));
   float litAt=107.0+17.4*th+3.2*hash(floor(pos*57.));
   float warmth=s(litAt,litAt+2.7,seconds);
   vec3 windows=textureLod(metropolis,fract(pos*vec2(6.,5.)+.27),1.1).rgb;
   float spark=s(.051,.265,windows.r-windows.b)*s(.25,.65,windows.r);
   float frame=s(.021,.088,trench.g)*(1.-s(.145,.265,trench.g));
   float tracery=s(.021,.115,abs(trench.b-trench.r))*(1.-s(.12,.276,trench.g));
   lit+=vec3(1.,.624,.306)*outer*warmth*bringUp*(.57*spark+.078*tracery)*frame*(1.-leafCover)*(.22+.78*s(.07,.53,face));
 }
 float academy=exp(-sq(length(a-vec2(.253,.422))/.015));
 lit+=gold*.185*academy*broken*(1.-outer);
 vec3 reflection=reflect(-view,normal);
 float glint=pow(sat(dot(reflection,sun)),17.);
 lit+=vec3(.137,.155,.182)*glint*s(.125,.41,colour.b)*(1.-inner);
 float nav=0.;
 for(int k=0;k<4;++k){
   vec2 port=(k==0?vec2(292.,154.):k==1?vec2(121.,522.):k==2?vec2(1075.,181.):vec2(1124.,873.))/1254.;
   float pd=length(a-port);
   nav+=exp(-sq(pd/.0085))*(.39+.26*cos(tau*(phase*49.+float(k)*.31)));
 }
 lit+=vec3(.415,.76,.90)*nav*flick*(1.-outer);
 float edge=s(.405,.496,abs(uv.y-.5));
 lit=mix(lit,vec3(.102,.127,.178)*(.23+day),edge);
 lit*=.71+.29*s(.03,.42,face);
 // Edge haze obscures the most foreshortened districts. No circular outline.
 lit=mix(lit,vec3(.128,.175,.275)*(.39+day)+vec3(.228,.128,.071)*day*day,frost*.52);
 float air=pow(1.-face,4.);
 lit+=skyHue*air*(.035+.16*day)+vec3(.44,.224,.087)*day*day*rim*rim*.37;
 lit+=day*direct*vec3(.16,.134,.11)*s(.001,.026,h)*(.22+.78*rim);
 return lit;
}
vec3 sky(vec2 st,vec2 q,float radius){
 vec3 bg=texture(back,st).rgb*.91+texture(skyDust,st).rgb*.81;
 float k=s(-.36,1.,dot(q,sun.xy));
 float d=max(0.,radius-1.012);
 float reach=(.092*exp(-d*63.)+.042*exp(-d*19.)+.024*exp(-d*6.));
 vec3 light=skyHue+vec3(1.,.63,.28)*pow(k,3.);
 return bg+light*reach*(.038+.962*k*k);
}
// Intersect the camera ray with a second, elevated, transparent cirrus shell.
vec4 airLayer(vec2 q,float r){
 if(r>1.054) return vec4(0.);
 float a=asin(min(1.,r/1.054))-asin(min(1.,r/D));
 vec3 n=vec3(undo*q*sin(a)/max(r,.0001),cos(a));
 float solar=dot(sun,vec3(q*sin(a)/max(r,.0001),cos(a)));
 float light=s(-.32,.94,solar);
 float angle=atan(n.x,n.z)/tau+rotation;
 float lat=asin(clamp(n.y,-1.,1.))*2./tau;
 vec2 w=vec2(angle+.192+.031*sin(tau*phase),.51+lat*.904+.012*cos(tau*phase));
 vec2 ww=vec2(angle+.74+.027*cos(tau*phase),.19+.55*lat-.021*sin(tau*phase));
 float high=texture(mist,w).r;
 float low=texture(mist,ww).r;
 float cloud=(high+.57*low)*(.15+.34*light)*(1.-s(.947,1.054,r));
 vec3 hue=mix(vec3(.147,.175,.26),vec3(.836,.83,.88),light);
 return vec4(hue*cloud,cloud);
}
vec4 over(vec4 under,vec4 top){
 return vec4(top.rgb*top.a,top.a)+under*(1.-top.a);
}
vec3 architecture(){
 float kind=data.x, ao=data.y, ruin=data.z, power=data.w;
 float seed=details.x;
 vec3 radial=normalize(world),view=normalize(vec3(0.,0.,D)-world);
 vec3 up=normalize(cross(dFdx(world),dFdy(world)));
 if(dot(up,view)<0.)up=-up;
 vec3 n=up;
 bool lid=kind<.5;
 if(lid){
  vec3 sm=normalize(localEast);
  if(dot(sm,view)>0.)n=normalize(mix(up,sm,.90-.52*ruin));
 }
 vec3 halfV=normalize(sun+view);
 float sunward=dot(radial,sun);
 float directSun=s(-.29,.70,sunward);
 float vdot=sat(dot(view,n)),facing=sat(dot(radial,view));
 float edge=pow(1.-vdot,3.);
 float grazing=1.-s(.0,.43,facing);
 float lit=shadow();
 float l=lit*s(-.14,.20,sunward)*max(.0,dot(n,sun));
 float spec=pow(sat(dot(n,halfV)),34.)*lit;
 float white=pow(sat(dot(n,halfV)),7.)*lit;
 float facingCity=sat(dot(n,normalize(vec3(.3,.19,1.)-world)));
 vec3 fill=vec3(.097,.137,.226)+vec3(.197,.247,.327)*directSun;
 fill*=.66+.34*lit;
 fill+=vec3(.79,.716,.615)*l;
 vec3 bounce=vec3(.23,.136,.069)*power*(.55+facingCity);
 vec3 lightStrip=vec3(1.,.656,.345);
 vec3 c=vec3(0.);
 vec3 plate=texture(alloy,uv,-.32).rgb;
 vec3 wear=texture(night,fract(vec2(.78,.91)*uv+vec2(.16,.24)*seed),-.34).rgb;
 float weather=clamp(dot(wear,vec3(.7,2.64,.53)),.13,1.24);
 if(lid){
  // Wide sloping plates retain the line drawing, vent slots and copper inlays.
  vec3 windows=texture(metropolis,uv,-.66).rgb;
  float goldwork=s(.037,.276,windows.r-windows.b);
  float traffic=s(.019,.206,windows.r-windows.b)*s(.39,.85,windows.r);
  float lighting=(.60+.40*s(.16,.53,abs(uv.y-.5)+.2*abs(uv.x-.5)));
  plate=mix(plate,windows,.77*lighting);
  float metal=plate.g;
  float pipe=s(.026,.224,plate.r-plate.b)*s(.22,.62,plate.r);
  float gaps=1.-s(.19,.565,metal);
  vec3 enamel=max(vec3(.036,.047,.065),plate*1.36-.336);
  enamel=mix(enamel,plate*vec3(1.19,.97,.75),pipe);
  c=enamel*fill*(.759+.13*seed);
  c+=vec3(.273,.294,.324)*spec*metal;
  c+=vec3(.11,.106,.088)*white*metal;
  c+=vec3(.29,.379,.5)*edge*(.19+.81*directSun)*metal;
  c+=gold*pipe*(.101+.21*l+.16*power);
  c+=vec3(1.,.704,.423)*power*traffic*(.445+goldwork*.42)*lighting;
  vec3 veil=textureLod(metropolis,uv,5.7).rgb;
  c+=vec3(.158,.091,.04)*s(-.034,.19,veil.r-veil.b)*power;
  c+=bounce*(.069+gaps*.21);
  c*=mix(vec3(1.),vec3(.362,.433,.514)*(.422+.52*weather),ruin);
  c+=wear*.17*ruin*directSun;
 }else if(kind>14.5){
   vec3 paint=texture(night,uv,-.53).rgb;
   c=paint*(fill*1.35+vec3(.085,.12,.152));
   c+=vec3(.14,.128,.115)*(spec+.34*edge*directSun)*paint.b;
   c*=.729+.39*texture(alloy,vec2(5.,7.)*uv,-.48).g;
 }else if(kind>10.5){
   if(kind<11.5){
    vec3 wall=texture(frieze,vec2(uv.x,min(.271,uv.y)),-.67).rgb;
    float floors=.5+.5*cos(uv.y*1590.+seed*2.);
    float occupied=s(.038,.285,wall.r-wall.b)*s(.33,.73,wall.r);
    c=wall*(fill*.84+vec3(.101,.127,.186));
    c+=vec3(.89,.545,.287)*power*(occupied*(.60+.53*floors)+.07*floors);
    c*=mix(1.,.63+.25*weather,ruin);
   }else if(kind<12.5){
    vec3 deck=texture(frieze,vec2(.19+.52*seed,.727)+uv*.185,-.44).rgb;
    c=(vec3(.183,.218,.253)+deck*.81)*fill;
    c+=(vec3(.103,.092,.061)*power+.14*spec)*(1.-ruin*.58);
   }else{
    c=.24*fill+vec3(.67,.485,.217)*power;
   }
 }else if(kind>3.5&&kind<4.5){
  vec3 wall=texture(frieze,uv,-.45).rgb;
  float glass=s(.01,.18,wall.r-wall.b)*s(.34,.79,wall.r);
  c=wall*(fill*1.02+vec3(.058,.067,.097));
  c*=mix(1.,.57+.34*weather,ruin);
  c+=power*(glass*vec3(1.13,.798,.48)+.23*bounce);
 }else if(kind>2.5&&kind<3.5){
  c=fill*.107+lightStrip*(.929+.065*seed)*power;
  c+=gold*.072*l;
 }else if(kind>6.5&&kind<7.5){
  c=vec3(.153,.174,.184)*fill+vec3(.667,.888,1.)*power;
 }else if(kind>9.5&&kind<10.5){
  vec3 trees=texture(leaves,uv).rgb;
  c=trees*fill*vec3(1.12,1.31,1.10)+bounce*.068;
 }else{
  vec3 grain=plate*.593+.51;
  vec3 albedo=vec3(.151,.193,.275);
  if(kind<1.5)albedo=vec3(.793,.507,.272);
  if(kind>4.5)albedo=vec3(.44,.504,.612);
  if(kind>5.5)albedo=vec3(.797,.827,.86);
  if(kind>7.5)albedo=vec3(.945,.737,.414);
  if(kind>8.5)albedo=vec3(.07,.083,.126);
  c=albedo*fill*grain;
  c+=vec3(.3,.344,.426)*(spec+.63*edge*directSun);
  c+=bounce*(kind>8.5?.09:.38);
  if(kind>7.5&&kind<8.5)c+=gold*.57*power;
  if(kind<1.5)c+=gold*.19*power;
  c*=1.-ruin*(.65-.285*weather);
 }
 c*=ao;
 float lon=atan(radial.x*.994522+radial.y*.104528,radial.z)+tau*rotation;
 float lat=radial.y*.994522-radial.x*.104528;
 vec2 court=vec2(2.*sin(.5*lon),lat+.228);
 float inner=length(court);
 if(inner<.239){
   vec3 inlay=texture(dawn,vec2(.5,.474)+court*.734,-.39).rgb;
   float band=s(.208,.239,inner);
   float illumin=s(.09,.47,inlay.r-inlay.b);
   vec3 filigree=vec3(.641,.678,.749)+inlay*vec3(.496,.478,.428);
   vec3 litCourt=c*filigree+.148*vec3(.949,.656,.382)*power*illumin;
   c=mix(litCourt,c,band);
 }
 c+=vec3(.093,.056,.029)*exp(-sq(inner/.326))*power;
 c+=vec3(.156,.078,.03)*exp(-sq(inner/.118))*(1.-power);
 float peak=max(c.r,max(c.g,c.b));
 if(peak>.84)c=mix(c*(.84+.16*(1.-exp((.84-peak)/.16)))/peak,vec3(1.,.885,.743),.57*s(.91,1.57,peak));
 // Damp shadows below the lip, gilded reflection from the inhabited slots.
 c*=.62+.38*s(.936,1.026,details.z);
 c+=vec3(.158,.086,.041)*power*(1.-s(.994,1.035,details.z));
 c*=.74+.26*s(.016,.385,facing);
 c=mix(c,vec3(.125,.192,.292)*(.25+directSun)+vec3(.234,.123,.071)*directSun*directSun,.43*grazing);
 c+=(skyHue*.145+vec3(.166,.106,.056)*directSun)*pow(1.-facing,5.)*(.18+.82*directSun);
 return c;
}
void main(){
 if(pass==3){outColor=vec4(architecture(),1.);return;}
 if(pass==1){
   outColor=vec4(surface()+(hash(floor(gl_FragCoord.xy))-.5)*.004,.999999);
   return;
 }
 float scale=max(screen.x/2560.,screen.y/1440.);
 vec2 xy=(uv-.5)*screen/scale+vec2(1280.,720.);
 vec2 st=xy/vec2(2560.,1440.);
 vec2 q=(xy-vec2(1485.,706.))/648.;
 float r=length(q);
 if(pass==0){outColor=vec4(sky(st,q,r),1.);return;}
 vec4 rail=texture(nearLayer,st);
 float guide=texture(route,st).r;
 vec4 air=airLayer(q,r);
 if(guide<=.00002&&rail.a<=.000002){outColor=air;return;}
 float on=1.-s(.004,.102,phase)+s(.661,.755,phase);
 float glory=1.-s(.034,.163,phase)+s(.630,.795,phase);
 float nearGlow=glory*exp(-sq((xy.x-1620.)/420.))*.036;
 rail.rgb+=nearGlow*gold;
 vec4 front=over(air,rail);
 if(guide<=.00002){outColor=front;return;}
 float travel=acos(clamp((xy.x-1350.)/1150.,-.999,.999))/tau;
 float stops=pow(max(0.,cos(tau*(travel*53.8+.095))),14.);
 float loco=train(travel+5.*phase,12.,.041);
 float cars=train(travel+5.*phase+.0028,12.,.025)+train(travel+5.*phase+.0054,12.,.022);
 float local=s(.016,.103,phase+.015*cos(23.*travel))*(1.-s(.644,.75,phase));
 front.rgb+=guide*gold*((.062+stops*.62)*(1.-local)+(.91*loco+.67*cars)*on+nearGlow);
 front.rgb+=guide*vec3(.32,.604,.8)*pow(abs(cos(travel*tau*126.)),24.)*.48*on;
 outColor=front;
}

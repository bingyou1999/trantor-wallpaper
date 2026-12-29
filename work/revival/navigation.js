// Port coordinates belong to the rotating city. The viewer sees the
// long-range Jump as a narrow streak, then a liner rolls onto final approach.
function traffic(gl,u,ports,roadsInRift){
 const {max,min,sin,cos,sqrt,hypot,atan2,pow,exp,PI}=Math,tau=2*PI;
 const cam=6.75,lens=648*sqrt(cam*cam-1);
 const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>min(1,max(0,t));
 const s=(a,b,t)=>{const z=clamp((t-a)/(b-a));return z*z*(3-2*z)};
 const world=(x,y,z)=>[(x-1485)*(cam-z)/lens,(y-706)*(cam-z)/lens,z];
 const project=([x,y,z])=>[1485+x*lens/(cam-z),706+y*lens/(cam-z)];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let seed=345731;
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 // A packed instance table for each hull. These buffers never grow on a
 // frame tick and are reused both before the front cable and after it.
 function batch(mesh,limit){
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  let count=6;
  if(mesh){
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,mesh[0],gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh[1],gl.STATIC_DRAW);
    count=mesh[1].length;
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,i*12)}
  }
  const buffer=gl.createBuffer(),table=new Float32Array(limit*12);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,table.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i+3);gl.vertexAttribPointer(i+3,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+3,1);
  }
  gl.bindVertexArray(null);
  let size=0;
  return {
   put(p,r,a,b,c,d,e,f,g,h){
    const k=size*12;if(k>=table.length)throw Error('instance overflow');
    table[k]=p[0];table[k+1]=p[1];table[k+2]=p[2];table[k+3]=r;
    table[k+4]=a;table[k+5]=b;table[k+6]=c;table[k+7]=d;
    table[k+8]=e;table[k+9]=f;table[k+10]=g;table[k+11]=h;size++
   },
   submit(){
    if(!size)return;
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,table,0,size*12);
    if(mesh)gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0,size);
    else gl.drawArraysInstanced(gl.TRIANGLES,0,6,size);
    size=0
   }
  }
 }
 const types=makeShips().map((m,i)=>batch(m,i>=18?370:90)),light=batch(null,512);
 const ice=[.373,.784,1.],star=[.87,.949,1.],amber=[1.,.66,.34],smoke=[.57,.69,.963];
 function glow(p,w,h,a,type,color,value){
   if(value>.0006)light.put(p,w,a,h,type,0,color[0],color[1],color[2],value);
 }
 function streak(p,theta,length,thickness,color,amount,kind=0){
   const [x,y]=project(p);
   const center=world(x-length*.49*cos(theta),y-length*.49*sin(theta),p[2]);
   glow(center,length*.51,thickness,theta,kind,color,amount);
 }
 function port(i,r){return turn(ports[i],r)}
 function turn([x,y,z],r){
   const t=tau*r,ex=x*cos(t)-z*sin(t);
   return [ex*.994522-y*.104528,y*.994522+ex*.104528,x*sin(t)+z*cos(t)]
 }
 function angleAt(t){
  return orbitAt((t+180)%180)
 }
 function orient(x,y,z,a,b,c){
   const X=x*cos(c)-(y*sin(b)+z*cos(b))*sin(c);
   const Y=y*cos(b)-z*sin(b);
   return [X*cos(a)-Y*sin(a),X*sin(a)+Y*cos(a),x*sin(c)+(y*sin(b)+z*cos(b))*cos(c)]
 }
 const schedules=[];
 function route(id,portIndex,event,duration,out,x,y,width,bend=0,bank=-.39,flux=1,impulse=true){
   // 'event' denotes the short transition between the two kinds of flight.
   // The short-end position is chosen in screen space, reconstructed at a
   // constant physical scale, and then followed all the way to a moving port.
   const launch=event+(out?-duration:duration);
   // Draw the original traffic seeds in their original order, independent
   // of the dwell time at the rear port. Also check the actual horizon.
   if(portIndex<17){
     const f=(launch+180*1.375)%180/180-.5;
     if(port(portIndex,f-.72*sin(tau*f)/tau)[2]<.09)return;
   }
   const initial=random();
   if(port(portIndex,angleAt(launch))[2]<.09)return;
   const size=[.057,.046,.054,.034,.046][id]*(width<80?.662:1.);
   const distance=min(7.7,max(.59,lens*size/width));
   schedules.push({id,portIndex,event,duration,out,x,y,bend,bank,flux,impulse,size,distance,seed:initial})
 }
 // Locally staggered intervals make individual arrivals easy to follow.
 route(0,6,-2.95,15.7,false,207,344,362,43,-.32,1.0);
 route(1,10,1.68,12.8,true,2388,276,182,-29,.42,.96);
 route(3,13,.409,10.8,false,515,1213,107,-27,-.67,.88);
 route(1,14,3.74,13.1,false,252,221,189,-23,.43,.96);
 route(2,11,6.38,16.2,true,2393,1182,228,47,-.376,.97);
 route(0,4,9.1,16.9,false,321,1289,281,-44,-.234,.94);
 route(1,6,13.26,14.9,true,309,471,220,-51,.4,.962);
 route(0,0,16.7,14.6,true,2381,601,190,16,.306,.92);
 route(1,7,20.83,15.1,true,192,180,207,-51,.57,.93);
 route(2,13,25.78,19.3,true,397,1147,204,-82,-.49,.91);
 route(3,10,29.58,16.2,true,2371,240,93,-11,-.26,.72);
 // Early and late portions of the loop share the same schedule.
 route(2,6,-40.77,20.3,false,363,267,196,-54,.37,.98);
 route(1,7,-36.21,17.6,false,636,121,187,47,.56,.76);
 route(0,3,-31.57,12.5,false,2280,1261,259,85,-.43,.94);
 route(3,14,-27.52,10.8,false,426,576,122,33,-.41,.945);
 route(2,1,-23.6,15.6,true,2428,696,171,-70,-.27,.93);
 route(0,5,-20.6,16.4,false,342,884,273,86,.368,.957);
 route(1,9,-16.8,11.3,false,2291,131,139,9,-.55,.98);
 route(2,14,-12.53,14.5,true,296,459,241,78,-.448,.964);
 route(1,12,-8.75,12.8,false,673,1313,166,-61,-.414,.87);
 route(0,10,-5.65,18.9,true,2382,320,212,-69,-.53,.954);
 // Receding lights in the imperial traffic lanes. The dimmer services
 // stay above or below the principal liner's passage.
 for(let j=0;j<92;j++){
    const i=j%8;
    const dest=[14,5,10,6,13,11,3,16][i];
    const event=-43.8+.722*j+(random()-.5)*.35;
    let x=[345,138,2360,375,483,2340,745,2255][i]+.8*(random()-.5)*366;
    const y=[166,584,475,255,1117,1097,1287,141][i]+(random()-.5)*166;
    route(3,dest,event,8+7*random(),j%3===1,x,y,26+random()**1.56*64,117*(random()-.5),.84*(random()-.5),.502+.36*random(),j%5===0);
 }
 route(4,5,41.,20.5,false,-226,584,97,44,.51,.51,false);
 route(4,14,-44,15.4,false,-179,885,81,-65,-.67,.57,false);
 function run(f,t,r){
  const sense=f.out?-1:1,elapsed=(t-f.event)*sense;
  if(elapsed<-.46||elapsed>=f.duration)return;
  const q=clamp(elapsed/f.duration);
  const end=port(f.portIndex,r),[ex,ey]=project(end);
  const ux=ex-f.x,uy=ey-f.y,dist=max(1,hypot(ux,uy));
  const bx=-uy/dist*f.bend,by=ux/dist*f.bend;
  const q0=1.-(1.-q)**1.34;
  const theta=atan2(sense*(uy+4*(1.-2*q0)*by),sense*(ux+4*(1.-2*q0)*bx));
  const z=cam-1./mix(1./f.distance,1./(cam-end[2]),q0);
  const w=lens*f.size/(cam-z);
  const boost=f.out&&f.impulse?(1.-s(.01,.307,elapsed))**2*w*.362:0;
  const x=f.x+q0*ux+4*q0*(1-q0)*bx+cos(theta)*boost;
  const y=f.y+q0*uy+4*q0*(1-q0)*by+sin(theta)*boost;
  const p=world(x,y,z);
  const ramp=f.out?s(.017,.226,elapsed):s(.018,.294,elapsed);
  const fade=(1-s(.902,1,q))*(f.impulse?ramp:s(-.05,1.3,elapsed));
  const bank=f.bank+.25*sin(q0*3.55+f.seed*2)+.105*cos(t*.343+f.seed);
  const pitch=-sense*(.092+.27*f.seed+.79*q0**2);
  const drive=(.47+f.flux*.46)*(1-s(.69,1.,q));
  if(fade>.002){
    types[f.id].put(p,f.size,theta,bank,pitch,f.seed,f.flux*(.995-.204*q),fade,drive,f.id);
    for(const side of [-1,1]){
      const q=orient(-.421*f.size,side*f.size*[.084,.066,.088,.056,.072][f.id],0,theta,bank,pitch);
      const tip=[p[0]+q[0],p[1]+q[1],p[2]+q[2]+.004];
      const v=fade*f.flux*drive;
      glow(tip,w*.105+6,w*.044+2.5,theta,3,ice,1.03*v);
      streak(tip,theta,w*(.259+.153*f.seed),.021*w+1.65,ice,.96*v,2);
    }
  }
  // A pulse appears only in open space. It is over before the long,
  // decelerating approach begins. There is no shaft reaching the planet.
  if(!f.impulse||elapsed<-.415||elapsed>.575)return;
  const pulseTime=f.out?(elapsed+.056):elapsed;
  const impulse=exp(-((pulseTime/(f.out?.149:.195))**2))*f.flux;
  const peak=exp(-((pulseTime/.102)**2))*f.flux;
  const size=clamp(w/162);
  const reach=66+336*size;
  const tail=s(-.404,-.019,elapsed);
  const offset=f.out?min(1.,max(0,-elapsed/.292))**1.33*reach:-(1-tail)*reach*.89;
  const at=world(x+cos(theta)*offset,y+sin(theta)*offset,z+.008);
  const a=impulse*(.32+.68*size);
  const distance=f.out?(offset+boost+w*.54)*(1.-s(.08,.358,elapsed)):reach*(.38+.62*tail)*(1.-s(.07,.455,elapsed));
  streak(at,theta,distance,3.25+6*size,ice,1.45*a);
  streak(at,theta,distance*.823,1.64+2.48*size,star,1.39*a);
  streak(at,theta,distance*.914,19+21*size,smoke,.145*a);
  glow(at,36+141*size,24+61*size,theta,1,star,a*1.86);
  glow(at,42+212*size,12+5*size,theta,1,ice,peak*1.28);
  glow(at,41+100*size,22+58*size,theta,3,ice,a*.651);
  if(elapsed>=0){
    const k=(1-ramp)*a;
    glow(p,w*.63,w*.168,theta,3,star,k*.72);
    streak(p,theta,w*.71,8,star,k*.61)
  }
 }
 // Broken hulls and their trailing clouds. Each fragment follows its own
 // orbital plane, with angular rate inversely proportional to R^(3/2).
 const cloud=[];
 function shard(type,x,y,z,length,spin,rate,drift,incline,bank,pitch,gain,near=false,permanent=false){
   const a=world(x,y,z),radius=hypot(...a);
   const d=[cos(incline),sin(incline),.17];
   const k=dot(a,d)/(radius*radius),b=d.map((v,i)=>v-k*a[i]);
   const l=hypot(...b),tangent=b.map(v=>v*radius/l);
   cloud.push({type,a,tangent,spin,rate,omega:drift/(radius**1.5),bank,pitch,gain,length:length*(cam-z)/lens,near,permanent,
     c:random(),s:random()})
 }
 const fleets=[
  [5,429,283,1.46,342,-.389,-1.626,1.13,.216,.415,-.271,.997],
  [6,191,407,1.54,327,-.324,1.721,1.11,.284,.706,.315,.99],
  [7,2328,1088,1.29,244,.672,-2.86,-1.322,-.332,.45,.134,.764],
  [8,596,1123,1.26,186,-.735,2.25,-1.348,.526,.192,.487,.765],
  [9,763,1276,1.12,201,.437,-3.721,1.388,.213,1.02,.383,.667],
  [10,2253,391,1.62,189,.148,-1.56,-1.46,-.14,.265,-.609,.816],
  [8,184,968,.038,128,.481,4.08,1.282,-.456,.25,.722,.688],
  [9,2507,569,1.5,168,-1.18,2.72,-1.39,-.16,.82,.53,.76]
 ];
 for(const [g,F] of fleets.entries()){
   shard(...F);
   const [type,x,y,z,width,theta,spin,drift,inc]=F;
   const scale=width*(g===0?.86:.75);
   for(let j=0;j<(g<2?47:26);j++){
     const heavy=j%6===0;
     const len=heavy?18+random()**2*65:6.1+random()**3*26;
     const distance=(random()-.5)*scale*2.829;
     const depth=z+(random()-.56)*.54,offset=(random()-.5)*scale*.887;
     const xx=x+cos(theta)*distance-sin(theta)*offset,yy=y+sin(theta)*distance+cos(theta)*offset;
     if(g<2&&hypot(xx-x,yy-y)<(g===0?116:79))continue;
     shard(heavy?11+Math.floor(random()*7):18+Math.floor(random()*3),xx,yy,depth,len,tau*random(),(random()-.5)*8.,drift*(.755+random()*.42),inc+.31*(random()-.5),random()*PI,random()*2-1,.418+.623*random())
   }
 }
 // Quiet orbiting chips from older traffic remain in every era. Larger,
 // nearby debris can cross in front of the taut foreground cable.
 for(let i=0;i<217;i++){
   const x=-150+random()*2900,side=i%2?1:-1;
   const y=734+side*(247+.154*(x-1300))*1.034+(random()-.5)*(i%4===1?480:168);
   const size=5.+random()**3*23;
   const near=i%11===1,z=near?3.1+random()*.79:-.98+2.2*random();
   shard(i%9===1?11+Math.floor(random()*7):18+Math.floor(random()*3),x,y,z,size*(near?1.45:1),
     random()*tau,(random()-.5)*8.,(i%2?1:-1)*1.58,.31*side,random()*2,random()-.5,.202+.496*random(),near,i%3===1)
 }
 for(let i=0;i<15;i++){
   const x=i%2?random()*660:2060+random()*591,y=(i%3?901:175)+random()*385;
   shard(11+i%7,x,y,3.45+random()*.49,15+random()**2*47,random()*tau,(random()-.5)*5.28,1.75,-.474,.38,1.4*random()-.7,.19+random()*.34,true)
 }
 // Start the new services only when there is a receiving pier. Putting
 // them after the debris generation keeps the original early flight paths.
 route(4,24,-58.0,11.8,false,289,1173,122,-32,.296,.84);
 route(1,22,-54.8,14.2,false,2316,199,204,-35,-.37,.97);
 route(0,30,-51.9,16.2,false,268,373,294,-64,.29,.965);
 route(3,29,-45.52,11.7,true,316,132,136,-43,-.39,.92);
 route(2,18,-43.64,11.3,true,2387,1160,169,26,.41,.865);
 for(let k=0;k<22;k++){
    const left=k%2;
    const x=left?135+random()*540:2220+random()*272;
    const y=k%3===0?1070+random()*252:101+random()*337;
    const dest=left?[29,30,28][k%3]:[18,22,25][k%3];
    const at=-57.+k*.74;
    route(3,dest,at,8.4+3.34*random(),k>13&&k%3===1,x,y,29+random()*43,112*(random()-.5),.54*(random()-.5),.41+.42*random(),k%6===4)
 }
 function illuminate(t,rot){
   if(t<107.7||t>124.2)return;
   const sink=1.-.158*s(114,124,t);
   for(let i=0;i<roadsInRift.length;i++){
     const strand=roadsInRift[i];
     const reach=i===0?.48:i===1?.68:.43;
     const phase=108.1+1.12*i;
     for(let k=0;k<strand.length;k++){
       const delta=(t-phase)-Math.abs(k/56-reach)*6.3;
       if(delta<=0)continue;
       const pt=turn(strand[k],rot);
       const gain=s(0,1.32,delta)*(1.-s(116.2,123.,t))*s(.1,.55,pt[2]);
       for(let d=0;d<3;d++)pt[d]*=sink;
       const key=k%7===0;
       glow(pt,key?13:5,key?11:4,0,3,amber,gain*(key?.50:.31));
       if(key)glow(pt,18,13,.18,1,star,gain*.38);
     }
   }
 }
 function drift(t,near){
  const second=t*180;
  for(const o of cloud){
   if(o.near!==near)continue;
   const fade=s(16+o.c*18,38+o.c*16,second)*(1.-s(108+o.s*9,126+o.s*8,second));
   if(fade<=.0003&&!o.permanent)continue;
   const time=t-.269;
   // A closed inclined ellipse is used for the fine, permanently visible
   // particles. Both their attitude and position are periodic at 180 s.
   const orbit=tau*(time+.17*o.s);
   const k=o.permanent?.164*sin(orbit):time;
   const theta=k*o.omega;
   const x=cos(theta),y=sin(theta);
   const p=[o.a[0]*x+o.tangent[0]*y,o.a[1]*x+o.tangent[1]*y,o.a[2]*x+o.tangent[2]*y];
   if(o.permanent){
     // Give the long-lived chips a small out-of-plane component, so the
     // return leg crosses a different part of the sky on every ellipse.
     const a=o.a,b=o.tangent,d=(.014+.032*o.c)*cos(orbit)/dot(a,a);
     p[0]+=d*(a[1]*b[2]-a[2]*b[1]);
     p[1]+=d*(a[2]*b[0]-a[0]*b[2]);
     p[2]+=d*(a[0]*b[1]-a[1]*b[0]);
   }
   const [xx,yy]=project(p);
   if(xx < -330||xx>2890||yy < -300||yy>1740)continue;
   const spin=o.permanent?orbit*(o.rate<0?-1:1):k*o.rate;
   const angle=o.spin+spin;
   const pitch=o.pitch+sin(spin+.81*o.s)*.616;
   const bank=o.bank+(o.permanent?2*spin:k*(1.7*o.rate-3.472*o.c));
   const light=o.gain*(.87+.13*cos(3*bank));
   const factor=o.permanent?.39+.61*fade:fade;
   types[o.type].put(p,o.length,angle,bank,pitch,o.s,light,factor,0,o.type);
   if(o.type>10&&o.type<=17){
    const glint=max(0,cos(angle*3.1+bank))**68;
    if(glint>.051)glow(p,12,9,angle,1,star,light*glint*.56*factor)
   }
  }
 }
 function draw(phase,rot,near){
   if(!near){
    const t=(phase>.555?phase-1:phase)*180;
    for(const f of schedules)run(f,t,rot);
    illuminate(phase*180,rot);
    // The return port has a small amber reflection in the atmosphere.
    if(t<0&&t>-66){
      const dock=port(ports.length-1,rot);
      dock[2]+=.008;
      const energy=s(-65,-57,t)*s(.14,.51,dock[2]);
      glow(dock,139,114,0,3,amber,.149*energy);
      glow(dock,39,34,.27,1,amber,.327*energy)
    }
    const glowStrength=1.-s(26,38,t);
    const x=.97367*sin(-tau*rot),y=-.228;
    const p=[1.133*(.994522*x-.104528*y),1.133*(.104528*x+.994522*y),1.103*cos(tau*rot)];
    const angle=s(.06,.61,p[2]);
    const power=(.12+.88*glowStrength)*angle;
    glow(p,232,222,0,3,amber,power*.192);
    glow(p,86,83,0,3,amber,power*.39);
    glow(p,63,47,.07,1,amber,power*.70);
    for(let j=0;j<ports.length;j++){
      const e=port(j,rot);e[2]+=.005;
      const v=(1.-s(12+j%7,23+j%6,t))*s(.015,.34,e[2])*(j<17?s(-56,-40,t):s(-63-j%3,-53-j%3,t));
      glow(e,41,39,.0,3,amber,.146*v);
      glow(e,16,16,.0,1,j%4===1?ice:amber,(.376+.287*cos((phase*(19+j%4)+.14*j)*tau))*v)
    }
   }
   drift(phase,near);
   gl.uniform1i(u.pass,4);gl.depthMask(!near);
   for(const m of types)m.submit();
   gl.uniform1i(u.pass,5);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);
   light.submit();
   gl.bindVertexArray(null);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
 }
 return {draw}
}

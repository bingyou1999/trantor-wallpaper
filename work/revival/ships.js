// Liner geometry in the plan drawing's pixel coordinates. Y grows downwards,
// the long axis is +X. Sections on opposite sides of the keel are independent.
function makeShips(){
 const {sin,cos,sqrt,min,max,pow,PI,abs}=Math,tau=2*PI;
 const meshes=[];let data=[],indices=[],seed=92;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const gap=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const mul=(a,f)=>[a[0]*f,a[1]*f,a[2]*f];
 const unit=a=>mul(a,1/max(1e-8,Math.hypot(...a)));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const lerp=(a,b,p)=>a+(b-a)*p,blend=(a,b,p)=>add(a,mul(gap(b,a),p));
 function put(p,n,uv,m,ao){
  const i=data.length/10;
  data.push((p[0]-887)/1718,(p[1]-423)/1718,p[2]/1718,...n,...uv,m,ao);
  return i
 }
 function strip(a,b,c,d){indices.push(a,b,c,c,b,d)}
 function grid(nx,ny,fn,m,ao=1){
  const rows=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)rows.push(fn(i/nx,j/ny));
  const f=(i,j)=>rows[j*(nx+1)+i];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const [p,u,v,shade=1]=f(i,j);
   const dx=gap(f(min(nx,i+1),j)[0],f(max(0,i-1),j)[0]);
   const dy=gap(f(i,min(ny,j+1))[0],f(i,max(0,j-1))[0]);
   const id=put(p,unit(cross(dx,dy)),[u,v],m,shade*ao);
   if(i&&j)strip(id-nx-2,id-nx-1,id-1,id);
  }
 }
 function tube(fn,r,m,steps=12,sides=6,ao=1){
  const a=fn(.0),b=fn(1.);
  const hint=abs(unit(gap(b,a))[2])>.8?[0,1,0]:[0,0,1];
  grid(steps,sides,(t,v)=>{
    const p=fn(t),d=unit(gap(fn(min(1,t+.002)),fn(max(0,t-.002))));
    const X=unit(cross(d,hint)),Y=cross(X,d),radius=typeof r==='number'?r:r(t);
    return [add(p,mul(add(mul(X,cos(v*tau)),mul(Y,sin(v*tau))),radius)),t,v]
  },m,ao)
 }
 function bar(a,b,r,m,rt=r){
  tube(t=>blend(a,b,t),t=>lerp(r,rt,t),m,1,5)
 }
 function finish(){
  meshes.push([new Float32Array(data),new Uint16Array(indices)]);
  if(data.length>655350)throw Error('mesh index overflow');
  data=[];indices=[];
 }
 // Interpolated cross sections of the port and starboard pearl vanes.
 const stations=[
 [26,177,178,626,628,1],[50,202,214,597,608,7],[79,225,256,563,593,17],
 [132,247,301,517,579,33],[185,257,326,498,574,42],[240,265,341,490,574,50],
 [292,267,359,474,565,57],[330,269,375,465,572,68],[360,263,382,459,584,74],
 [405,252,388,456,597,77],[459,246,384,460,604,78],[520,249,371,472,607,78],
 [588,253,361,486,601,69],[661,265,358,493,592,61],[715,275,356,494,582,58],
 [812,299,366,487,557,48],[893,317,372,479,540,42],[971,332,382,472,520,38],
 [1030,342,389,467,508,34],[1116,354,396,457,499,32],[1204,367,404,449,485,28],
 [1320,382,416,438,471,23],[1420,394,426,430,456,18],[1503,404,427,428,450,15],
 [1600,414,427,427,440,10],[1710,424,427,427,431,4.5],[1744,427,427.5,427.5,428,1.5]];
 function section(x,k){
   let i=0;
   while(i<stations.length-2&&stations[i+1][0]<x)i++;
   const p0=stations[max(0,i-1)],p1=stations[i],p2=stations[i+1],p3=stations[min(i+2,stations.length-1)];
   const dx=p2[0]-p1[0],t=min(1,max(0,(x-p1[0])/dx)),t2=t*t;
   return lerp(p1[k],p2[k],t2*(3-2*t))+dx*((p2[k]-p0[k])/(p2[0]-p0[0])*(t*(1-t)*(1-t))+(p3[k]-p1[k])/(p3[0]-p1[0])*(t2*(t-1)));
 }
 function collar(x,r,z0=0,first=0,range=tau,twist=0){
   const band=(u,a,offset=0)=>{
    const t=first+a*range;
    return [x-59*cos(t)+twist*sin(t*2)+u,423+(r+offset)*sin(t),z0+(r+offset)*cos(t)];
   };
   const div=Math.ceil(52*range/tau);
   grid(2,div,(i,v)=>[band((i-.5)*20,v,3*sin(i*PI)),i,v],3);
   for(const z of [-10,10])
    grid(1,div,(i,v)=>[band(z,v,-10*i),i,v],3);
   grid(1,div,(i,v)=>[band((i-.5)*20,v,-10),i,v],2,.63);
   grid(1,div,(i,v)=>[band((i-.5)*4,v,3.6),i,v],5);
 }
 // Material 0 follows the hand-painted hull exactly. The illuminated belly,
 // collar, vents, gallery and fracture lining have their own geometry.
 function vane(sign,from,to,quality=1,cut=0,model=0){
  const a=sign<0?1:3, b=a+1;
  const amp=[1,.776,1.04,.70,.82][model]||1;
  const width=[1,.92,1.48,.83,1.40][model]||1;
  const pt=(x,t,shrink=1)=>{
    const lo=section(x,a),hi=section(x,b),y=(lo+hi)*.5+.5*(hi-lo)*sin(t)*shrink;
    const z=section(x,5)*width*shrink*cos(t);
    const lift=(model===1?38:0)*sign*sin(PI*(x-28)/1717);
    const yvis=423+(y-423)*amp+lift;
    return [[x,yvis,z],x/1774,lerp(.5*(lo+hi),y,.945)/887,.81+.19*abs(cos(t))]
  }
  const shape=(q,k)=>{
   const t=k*tau;
   const sx=lerp(from,to,q);
   return sx+(cut===0?0:(cut<0?(1-q)**8:q**8)*(34*sin(t*4+.2*sign)+24*cos(7*t)+16*cos(11*t+.9)))
  };
  const steps=Math.max(6,Math.ceil(quality*(to-from)/29));
  const sides=quality>.68?20:10;
  grid(steps,sides,(u,v)=>pt(shape(u,v),v*tau),0);
  if(cut){
    const end=Number(cut>0);
    grid(1,sides,(u,v)=>pt(shape(end,v)-cut*u*6,v*tau,1-u*.23),6);
    grid(2,sides,(u,v)=>pt(lerp(shape(end,v),lerp(from,to,end-.23*cut),u),v*tau,.79-u*.2),2,.49);
    for(let j=0;j<9;j++){
     const t=tau*(j/9+.08*rand()),x0=shape(end,t/tau);
     const p=pt(x0-55*cut,t,.71)[0],q=pt(x0,t,.76)[0];
     const b=add(q,[cut*(11+rand()**2*172),(rand()-.5)*48,(rand()-.5)*48]);
     bar(p,q,5.1,j%3===0?3:1);bar(q,b,4.6,1,2)
    }
  }
  if(quality>.51){
   const x0=max(from+16,109),x1=min(to-15,1396);
   if(x1>x0)for(const t of [.21,3.01]){
    const fn=q=>pt(lerp(x0,x1,q),sign*t,1.009)[0];
    tube(fn,2.25,3,Math.ceil((x1-x0)/52),4)
   }
   if(from<99)for(const z of [.80,2.31]){
    tube(q=>pt(lerp(66,238,q),-sign*z,1.011)[0],q=>1.+7.7*sin(q*PI),7,11,6)
   }
  }
 }
 function keel(x0,x1,r=1,snap=false){
  const width=x=>(3+31*max(0,sin(PI*((x-210)/1513)))**.57+13*Math.exp(-(((x-498)/278)**2)))*r;
  const pos=(x,v,k=1)=>{
   const w=width(x)*k;
   return [x,423+sin(v)*w*.732,cos(v)*w*1.49]
  };
  grid(32,12,(u,v)=>{
    const x=lerp(x0,x1,u)+(snap?37*sin(v*tau*3)*(1-u)**10:0);
    return [pos(x,tau*v),x/1774,.48+.014*sin(tau*v)]
  },2);
  for(let i of [-1,1]){
   grid(27,1,(u,v)=>{
    const x=lerp(x0+2,x1-2,u);
    return [pos(x,(v-.5)*.59+(i<0?PI:0),1.014),u*2,.14+(.5-v)*.079]
   },4);
   tube(t=>pos(lerp(x0,x1,t),.35+(i<0?PI:0),1.016),2.8,3,21,4);
  }
 }
 function ties(xs){
  for(const x of xs)for(const sign of [1,-1]){
   const r=abs(423-section(x,sign<0?2:3));
   if(r<18)continue;
   tube(t=>[x+sign*19*sin(PI*t),423+sign*t*(r+16),0],t=>5.8+31*pow(abs(t-.54)*2,2.75),3,9,7);
  }
 }
 function engine(center,rx,ry,rz,m){
   grid(12,9,(u,v)=>{
    const q=(u-.5)*PI;
    return [add(center,[sin(q)*rx,cos(q)*cos(v*tau)*ry,cos(q)*sin(v*tau)*rz]),u,v]
   },m);
 }
 // 0 Crown liner. Three load-bearing struts and a full gold collar.
 for(const side of [-1,1])vane(side,26,1744,1.18);
 keel(216,1724);ties([314,552,957]);collar(441,189);finish();
 // 1 Fast mail service, two thinner vanes and a split induction loop.
 for(const s of [-1,1])vane(s,26,1744,.69,0,1);
 keel(181,1740,.72);ties([308,531,936]);collar(552,182);collar(606,183);finish();
 // 2 Pressurized bulk transport with a wide cargo spindle.
 for(const s of [-1,1])vane(s,26,1744,.65,0,2);
 keel(221,1730,1.41);
 for(let j=0;j<5;j++)engine([426+j*197,423,0],153,49,83,j%2?1:8);
 collar(403,203);collar(756,182);finish();
 // 3 Simplified relay tender for the distant lanes.
 for(const s of [-1,1])vane(s,26,1744,.28,0,3);
 engine([908,423,0],793,30,34,2);finish();
 // 4 Salvage tender.
 for(const s of [-1,1])vane(s,72,1428,.51,0,4);
 keel(52,1452,1.37);collar(690,151);
 for(let s of [-1,1])bar([722,423+s*142,0],[1691,423+s*121,0],12,1,7);
 finish();

 // 5 Sheared bow, visible lower gallery, ribs and exposed braces.
 vane(-1,482,1744,1,-1);vane(1,769,1744,.93,-1);keel(421,1711,.97,true);
 ties([949]);collar(585,192,0,2.46,2.29,74);
 for(let k=0;k<3;k++)bar([524,427,k*19],[115+124*rand(),418+77*rand(),k*35],6.9,1,4);
 finish();
 // 6 Aft hull. A surviving part of the twisted collar marks its origin.
 vane(-1,26,638,.89,1);vane(1,26,842,.89,1);ties([316,541]);
 keel(216,757,1.03);collar(441,196,0,-1.39,4.74,48);
 for(let i=0;i<4;i++)bar([697,443,i*25],[1232-374*rand(),432+97*rand(),i*37],5,1,3);
 finish();
 // 7 Detached vane on the old approach.
 vane(1,26,907,.82,1);collar(435,203,0,.625,1.62,68);finish();
 // 8 Wreck of a gallery. Both ribs have gaps.
 collar(768,434,0,-2.23,2.57,36);collar(1002,428,0,-2.11,2.02,84);
 for(let i=0;i<11;i++){
   const a=-2.1+i*.19;
   bar([691,423+435*sin(a),425*cos(a)],[1067,423+411*sin(a+.117),453*cos(a+.117)],7,i%3?1:3)
 }
 finish();
 // 9 Outer tip.
 vane(-1,850,1744,.52,-1);vane(1,1047,1744,.54,-1);finish();
 // 10 Broken copper service band.
 collar(842,485,0,-1.18,2.682,166);finish();
 // 11..17 Shards. Two-sided panel skins with a dark bulkhead cut, a
 // stiffener along one edge and exposed copper along the torn seam.
 for(let j=0;j<7;j++){
   const w=86+rand()*469,h=30+rand()*116,twist=(rand()-.5)*181;
   const origin=[907,410,0],side=j%2?1:-1;
   const contour=[[201,-.21],[445,-.61],[1355,-.42],[1602,.07],[1312,.42],[678,.54],[299,.24]]
     .map(([x,y],i)=>[x+(rand()-.5)*296,420+y*w+(rand()-.5)*w*.35,twist*(x-854)/534+(rand()-.5)*h]);
   for(let k=0;k<contour.length;k++){
    const a=contour[k],b=contour[(k+1)%contour.length];
    for(let depth of [0,-h*.7]){
     const n=unit(cross(gap(a,origin),gap(b,origin)));
     for(let v of [a,b,origin]){
      const id=put(add(v,[0,0,depth]),n,[v[0]/1774,v[1]/911],depth?2:(j%3?1:8),.89);
      indices.push(id)
     }
    }
    grid(1,1,(u,v)=>[add(blend(a,b,u),[0,0,-h*.7*v]),u,v],k%3===1?6:2);
    if(k%3===1)bar(a,b,13,3,9);
    if(k===3&&j%2===1)bar(a,add(a,[70,108,319]),14,1,8)
   }
   finish()
 }
 // 18..20 Fine flecks and graphite splinters in the wake of the ship.
 for(let k=0;k<3;k++){
   const vs=[[131,326,51],[1151,121+106*k,67],[1642,744-100*k,32],[973,476,416-132*k]];
   for(const [a,b,c] of [[1,2,3],[3,0,1],[2,0,1],[0,2,3]]){
    const n=unit(cross(gap(vs[b],vs[a]),gap(vs[c],vs[a])));
    for(let i of [a,b,c])indices.push(put(vs[i],n,[i*.29,i%2*.75],k===1?3:k===2?1:2,.94))
   }
   finish()
 }
 return meshes;
}

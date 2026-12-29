// Curved shell, skyways and courts. Positions measured in planetary radii.
// Each vertex carries both its intact and resting positions. The panel's
// hinges, galleries and riveted edges keep their common coordinate frame.
function buildArchitecture(gl){
 const tau=2*Math.PI,{sin,cos,atan2,sqrt,max,min,abs,PI}=Math;
 let seed=10232,bandIndex=-1,farStart=0,farEnd=0;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const mul=(a,f)=>[a[0]*f,a[1]*f,a[2]*f];
 const off=(a,b,f)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const unit=a=>mul(a,1/sqrt(max(dot(a,a),1e-21)));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const orth=(d)=>unit(cross(abs(d[1])<.98?[0,1,0]:[0,0,1],d));
 const mix=(a,b,x)=>a+(b-a)*x;
 const clamp=x=>min(1,max(0,x));
 const S=x=>clamp(x)**2*(3-2*clamp(x));
 const ring=(a,b,t)=>plus(mul(a,cos(t)),mul(b,sin(t)));
 const angle=-.230;
 const north=[0,sin(angle),cos(angle)],east=[1,0,0],south=[0,cos(angle),-sin(angle)];
 // The interchange used to span the diagonal rift. Redirect the far pole
 // to that point on the surveyed rupture without moving the imperial court.
 const opposite=mul(north,-1);
 const station=far(539/880,332/880);
 const pivot=unit(cross(opposite,station));
 const sweep=Math.acos(dot(opposite,station));
 function polar(s,a){
   const p=plus(mul(north,cos(s)),mul(ring(east,south,a),sin(s)));
   if(s<=1.39)return p;
   const u=sweep*S((s-1.39)/1.39);
   const q=off(mul(p,cos(u)),cross(pivot,p),sin(u));
   return off(q,pivot,(1-cos(u))*dot(pivot,p))
 }
 const geo=(s,t,r)=>mul(polar(s,t),r);
 const ports=[],roadsInRift=[];
 let verts=new Float32Array(17*605000),indices=new Uint32Array(1700000);
 let nv=0,ni=0;
 function extend(a){const b=new a.constructor(a.length*2);b.set(a);return b}
 function vertex(f,p,n,tx,ty,m,shade=1){
   const q=f.transform(p);
   if(nv+17>verts.length)verts=extend(verts);
   const id=nv/17;
   verts[nv++]=p[0];verts[nv++]=p[1];verts[nv++]=p[2];
   verts[nv++]=q[0];verts[nv++]=q[1];verts[nv++]=q[2];
   verts[nv++]=n[0];verts[nv++]=n[1];verts[nv++]=n[2];
   verts[nv++]=tx;verts[nv++]=ty;verts[nv++]=f.start;verts[nv++]=f.span;
   verts[nv++]=m;verts[nv++]=shade;verts[nv++]=f.shift;verts[nv++]=f.seed;return id;
 }
 function quad(a,b,c,d){
  if(ni+6>indices.length)indices=extend(indices);
  indices[ni++]=a;indices[ni++]=b;indices[ni++]=c;indices[ni++]=b;indices[ni++]=d;indices[ni++]=c;
 }
 function field(nx,ny,point){
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const id=point(i/nx,j/ny,i,j);
   if(i&&j)quad(id-nx-2,id-nx-1,id-1,id)
  }
 }
 function fall(center,start,span,drop,tilt=0,axis=null,slide=0){
   const n=unit(center),a=axis||orth(n),b=cross(a,n);
   const q=off(off(center,n,-drop),b,slide);
   const c=cos(tilt),s=sin(tilt);
   const detail=rand(), band=bandIndex;
   // The back is built from the same panels as the court. Below its
   // ruined silhouette the missing pieces rest under the old substructure.
   const deep=band>=4;
   const dist=dot(n,north);
   const stagger=1.5*n[1]+1.2*n[0]+.83*sin(5*n[0]-3*n[1]+1.3*n[2]);
   let shift=110.05+2.38*(1.+dist)+stagger+detail*2.5;
   if(band>=3)start=18.8+8.5*detail+2.4*n[1]+1.8*n[0];
   if(band===-2)start=-200;
   const result={seed:detail,start,span,shift,transform:p=>{
    if(deep){
     const h=sqrt(dot(p,p));
     const inset=min(.902,.846+.63*(h-.98));
     return mul(p,inset/h);
    }
    const d=sub(p,center);
    let v=off(q,d,c);v=off(v,cross(a,d),s);return off(v,a,(1-c)*dot(d,a))
   }};
   return result;
 }
 // The tube's cross-section can rotate along a curved path. Bands and
 // supporting legs are solid on all four sides, including the lower lip.
 function rail(fn,steps,w,h,f,top,side=2,light=.97){
   let old=null;
   for(let i=0;i<=steps;i++){
    const t=i/steps,n=unit(fn(t)),a=unit(sub(fn(min(1,t+.001)),fn(max(0,t-.001))));
    const b=unit(cross(n,a)),m=unit(cross(a,b)),p=fn(t);
    const l=off(p,b,-w*.5),r=off(p,b,w*.5),u=off(l,m,-h),v=off(r,m,-h);
    const tx=t*steps*.087+f.seed;
    const row=[
     vertex(f,l,m,tx,.35,top,light),vertex(f,r,m,tx,.40,top,light),
     vertex(f,l,b,tx,.02,side),vertex(f,u,b,tx,.25,side,.68),
     vertex(f,r,b,tx,.02,side),vertex(f,v,b,tx,.25,side,.68)];
    if(old)for(let j=0;j<6;j+=2)quad(old[j],row[j],old[j+1],row[j+1]);
    old=row;
   }
 }
 // A tiered cylinder on a local plumb line. The profile lists the finish
 // of the surface from the previous ring and the corresponding atlas band.
 function lathe(n,profile,sides,f,wash=1,angle=0,stretch=1){
   const ex=orth(n),ey=cross(n,ex);
   const loop=Array.from({length:sides+1},(_,j)=>ring(ex,ey,angle+tau*j/sides));
   let old;
   for(let i=0;i<profile.length;i++){
    const [z,r,m=2,tx0=0,tx1=.28]=profile[i],p=mul(n,z);
    const row=loop.map(a=>off(p,a,r));
    if(i){
      let top=[],foot=[];
      const repeat=max(.15,min(4,r*27))*stretch;
      const band=m===4?1:.82;
      for(let j=0;j<=sides;j++){
       const u=repeat*j/sides+f.seed;
       top.push(vertex(f,row[j],n,u,tx0,m,wash));
       foot.push(vertex(f,old[j],n,u,tx1,m,wash*band));
       if(j)quad(foot[j-1],foot[j],top[j-1],top[j])
      }
    }
    old=row;
   }
 }
 function block(d,r,height,z,f,bright=1){
  // Faceted bays taper up to smaller glass penthouses and roof lanterns.
  // A seeded footprint keeps repeated service buildings from looking cloned.
  const x=orth(d),y=cross(d,x);
  const aspect=.61+rand()*1.10,style=rand(),top=z+height;
  const wide=top>.992 && r>.0035;
  const phase=style*1.97;
  const rot=ring(x,y,phase),perp=cross(d,rot);
  const count=wide?(style>.63?8:6):5;
  const form=[];
  for(let i=0;i<count;i++){
    const th=tau*i/count;
    form.push(off(mul(rot,r*1.11*cos(th)),perp,r*aspect*sin(th)*1.13))
  }
  const profile=!wide?[[z,1,11],[top-.0017,.83,11],[top,.08,12]]:
   style<.29?[[z,1,11],[top-.012,1,11],[top-.010,1.12,1],[top-.009,1.12,13],[top-.008,.82,12],[top-.002,.62,11],[top,.04,12]]:
   style<.61?[[z,1,11],[top-.005,.91,11],[top-.004,.97,13],[top,.61,5],[top+.001,.03,12]]:
   style<.84?[[z,1,11],[top-.015,.93,11],[top-.012,.57,12],[top-.003,.48,11],[top-.001,.53,1],[top+.008,.045,6]]:
   [[z,1,11],[top,1,11],[top+.0012,.75,1],[top+.0012,.12,12]];
  let prev=null;
  for(let k=0;k<profile.length;k++){
    const [level,a,m]=profile[k];
    const p=mul(d,level),rim=form.map(v=>off(p,v,a));
    if(k){
     const low=profile[k-1][0],x0=.99*style;
     let down=[],up=[];
     for(let i=0;i<=count;i++){
       const j=i%count;
       const u=x0+.22*i/count, v=(level-low)*3.69;
       if(m===12){
         const q=cos(j*tau/count),h=sin(j*tau/count);
         down.push(vertex(f,prev[j],d,.5+.493*q,.5+.493*h,m,bright*.80));
         up.push(vertex(f,rim[j],d,.5+a*q*.48,.5+a*h*.48,m,bright))
       }else{
         down.push(vertex(f,prev[j],d,u,.013+v,m,bright*(k===1?.43:.78)));
         up.push(vertex(f,rim[j],d,u,.013,m,bright))
       }
       if(i)quad(up[i-1],up[i],down[i-1],down[i]);
     }
    }
    prev=rim
  }
 }
 function port(d,scale,z,f,active=true){
   // A sunken dock surrounded by buildings of different heights. Every
   // pier faces a rotating corridor rather than the camera.
   const type=Math.floor(f.seed*3);
   const g=scale*(.39+.398*f.seed);
   const tx=orth(d),ty=cross(d,tx);
   if(active){
    for(let a=0;a<32;a++){
      const angle=tau*a/32;
      const r=(a<16?.06+.038*rand():.041+.026*rand())*scale;
      const e=unit(off(d,ring(tx,ty,angle),r));
      let h=(a<16?.042:.055)+rand()**1.7*.029;
      block(e,.0025*scale+rand()**2*.006,h,.972,f);
      if(a%7===0){
       const h0=.972+h;
       lathe(e,[[h0-.008,.0037],[h0+.004,.0032,4],[h0+.006,.0032,8],[h0+.018,.0003,6]],6,f);
      }
    }
   }
   if(type===1&&active){
     lathe(d,[[.965,.037*g],[z+.009,.039*g,4],[z+.012,.042*g,3],[z+.017,.033*g,6],[z+.021,.021*g,2],[z+.023,.019*g,3],[z+.05,.016*g,4],[z+.052,.013*g,8],[z+.086,.0009*g,1]],16,f);
     for(let i=0;i<8;i++){
      const e=unit(off(d,ring(tx,ty,i*tau/8),g*.031));
      lathe(e,[[z-.016,.004],[z+.016,.0028,4],[z+.021,.002,3],[z+.032,.0004,6]],5,f)
     }
     ports.push(mul(d,z+.077));
     return;
   }
   lathe(d,[[z-.056,.049*g],[z-.014*g,.05*g,4],[z-.008*g,.052*g,1],[z-.006*g,.052*g,3],[z,.05*g,6],[z+.002*g,.041*g,5],[z-.004*g,.039*g,1],[z-.005*g,.034*g,3],[z-.006*g,.027*g,9],[z-.004*g,.020*g,5],[z-.004*g,.001*g,12]],36,f);
   const x=orth(d),y=cross(d,x);
   for(let i=0;i<6;i++){
     const e=unit(off(d,ring(x,y,i*tau/6),g*.046));
     const mid=mul(e,z);
     const r=g*(i===1?.0034:.00225);
     const h=g*(i===1?.038:.012+rand()*.008);
     block(e,r,h,z-.006,f);
     if(i===1)lathe(e,[[z+.027*g,.0022*g],[z+.031*g,.004*g,1],[z+.032*g,.004*g,7],[z+.049*g,.0002*g,6]],7,f)
   }
   if(active){
     // A docking deck cut into the hub, two bridge lamps and a stepped
     // control needle. The approach terminates on a real surface.
     const p=ring(tx,ty,f.seed*tau),q=cross(d,p);
     lathe(d,[[z-.009,.018*g],[z,.017*g,4],[z+.002,.014*g,3],[z+.003,.009*g,12],[z+.013,.0015*g,1]],16,f);
     for(let i=0;i<12;i++){
      const x=(i/12)*tau;
      const h=unit(off(d,ring(p,q,x),.039*g));
      block(h,g*.0034,.011+(i%4===0?.015:.002),z-.012,f)
     }
     for(const side of [-1,1]){
      const track=v=>off(off(mul(d,z+.002),p,(v-.5)*g*.076),q,g*.018*side);
      rail(track,2,.0016,.003,f,1,2);
      const h=unit(off(d,q,.016*g*side));block(h,.002,.03,z-.009,f)
     }
     ports.push(mul(d,z+.014));
   }
 }
 // Curvilinear ribs, with staggered butt joints at the outer rings.
 const bounds=[.210,.644,1.055,1.444,1.915,2.421,2.76,PI-.105];
 function limit(k,a){
  if(k===7)return bounds[7];
  const t=k*1.68;
  const shore=.109*cos(3*a+2.2)+.058*sin(a*6-.33)+.024*sin(a*8+.43);
  return bounds[k]+(k===3?shore:k===2?.34*shore:0)+(k===0?0:(.031*sin(a*3+t)+.017*sin(a*6+.82*t)+.014*cos(a*2-t)))
 }
 function seam(k,x,y){
  const a=x+(.066+.024*sin(4*x))*(k%2?y:1-y)+.033*sin(PI*y)*cos(3*x+1.52*k);
  const s=mix(limit(k,a),limit(k+1,a),y);
  return [s,a]
 }
 const layout=[[7,.078],[11,-.149],[13,.063],[14,-.192],[12,.35],[9,.165],[7,-.02]];
 for(let row=0;row<layout.length;row++){
  bandIndex=row;
  if(row===4)farStart=ni;
  const [count,bias]=layout[row];
  const span=tau/count;
  const start=Array.from({length:count},(_,i)=>bias+span*(i+.14*sin(i*3.1+row)));
  start.push(start[0]+tau);
  for(let j=0;j<count;j++){

    const a0=start[j],a1=start[j+1],range=a1-a0;
    const depth=bounds[row+1]-bounds[row],width=range*sin(bounds[row]+.5*depth);
    const coord=(u,v)=>seam(row,a0+range*u,v);
    const point=(u,v,r)=>geo(...coord(u,v),r);
    const center=point(.5,.5,1),az=atan2(center[0],center[2]);
    const front=row<3;
    const date=front?18.6+7.7*rand()+4.8*cos(az*1.56)+1.7*center[1]:-300;
    const edgeDate=front?date+7.7:-300;
    const structural=fall(center,edgeDate,12.,.012+.014*rand(),.029);
    const height=(.024+.014*rand())*(row===5?.84:1.);
    const lip=1.002+.007*rand();
    const at=(u,v)=>{
      const arch=clamp(4*u*(1-u))*clamp(4*v*(1-v));
      const q=min(min(u,1-u)*width,min(v,1-v)*depth);
      return lip+height*(.77*arch+.23*sqrt(arch))-.009*(1-S((q-.008)/.021))
    }
    const shell=(u,v,r=0)=>point(u,v,at(u,v)+r);
    const surface=(u,v)=>unit(cross(sub(shell(u,v+.001),shell(u,v-.001)),sub(shell(u+.001,v),shell(u-.001,v))));
    // Split a continuous roof along jagged fracture boundaries, sharing
    // exact vertices on each side of a seam until that section yields.
    const NU=row<3||row===4?3:2,NV=2;
    const sx=row<3?6:row===3?5:6,sy=row<3?8:row===3?5:8;
    const grid=[];
    let tile=rand(),metal=rand();
    let flip=j%3===1,textureScale=.82+.19*rand();
    const wiggle=(x,y)=>sin(x*97.31+y*2.443)*cos(y*14.523+x*3.91);
    for(let jj=0;jj<=NV*sy;jj++){
     const points=[];
     for(let ii=0;ii<=NU*sx;ii++){
      let u=ii/(NU*sx),v=jj/(NV*sy);
      if(ii&&ii<NU*sx)u+=.019*wiggle(ii,jj)+.019*sin(v*7+ii*.44);
      if(jj&&jj<NV*sy)v+=.019*wiggle(jj,ii+1)+.018*cos(u*9+1.5);
      u=mix(.012/width,1-.012/width,u);v=mix(.014/depth,1-.014/depth,v);
      let z=at(u,v),p=point(u,v,z);
      const q=min(min(u,1-u)*width,min(v,1-v)*depth);
      let ao=.66+.34*S((q-.009)/.026);
      const U=.5+(flip?-1:1)*(u-.5)*textureScale+.096*(metal-.5)+.065*(v-.5);
      const V=.5+(j%4===0?-1:1)*(v-.5)*textureScale+.051*(tile-.5);
      points.push([p,surface(u,v),U,V,ao])
     }
     grid.push(points)
    }
    const ruinBySector=.45+.48*rand();
    for(let i=0;i<NU;i++)for(let k=0;k<NV;k++){
      const mid=shell((i+.5)/NU,(k+.5)/NV);
      const loose=rand()<(front?ruinBySector:.72);
      const axis=unit(sub(point((i+1)/NU,(k+.5)/NV,1.),point(i/NU,(k+.5)/NV,1.)));
      const drop=loose?(.094+.088*rand()):(.007+.022*rand());
      const f=fall(mid,front?date+rand()*8:-300,6+rand()*9,drop,(rand()-.5)*(loose?1.35:.56),axis,(rand()-.5)*drop*.28);
      // Independent keystones latch after their supporting ribs.
      f.shift+=2.46+(row>=3?1.92:1.07)*wiggle(i+1+k*2,j+row*3)+.74*k;
      if(row===2&&k===1&&(j%4===0||j%5===1&&i===2))f.start=15.7;
      if(row===3&&k===0&&j%3!==0&&i!==(j+2)%5){
        f.transform=p=>off(p,unit(mid),-.0035);
      }
      const pt=(x,y)=>grid[sy*k+y][sx*i+x];
      field(sx,sy,(_,__,x,y)=>{
       const [p,n,u,v,ao]=pt(x,y);return vertex(f,p,n,metal>.61?v:u,metal>.61?1.-u:v,0,ao*(.909+.091*tile))
      });
      function edge(steps,fn){
       field(steps,1,(_,h,index)=>{
        const [p,n,u,v]=fn(index);return vertex(f,mul(p,1.-h*.012),n,u*2+v,.685+h*.247,4,h?.58:.96);
       })
      }
      edge(sx,x=>pt(x,0));edge(sx,x=>pt(x,sy));
      edge(sy,y=>pt(0,y));edge(sy,y=>pt(sx,y));
    }
    // Double skin at the joints. A wide depressed gallery underneath a
    // narrow working rail, with two parallel bronze conduits and service lights.
    const n=14;
    const capLink=t=>point(.0,t,1.018+.007*sin(t*PI));
    rail(capLink,n,.011,.064,structural,5,4);
    rail(t=>point(.0,t,1.019+.007*sin(t*PI)),n,.0034,.0025,structural,3,1);
    for(const side of [-1,1]){
     const curve=t=>point(.019*side,t,1.009+.003*sin(t*PI));
     rail(curve,n,.00285,.012,structural,1,2);
    }
    const arc=t=>point(t,.0,1.002);
    rail(arc,n,.023,.045,structural,2,4);
    rail(t=>point(t,.0,1.006),n,.010,.006,structural,6,1);
    rail(t=>point(t,.0,1.007),n,.0025,.0019,structural,3,1);
    for(const side of [-1,1])
     rail(t=>point(t,.02*side,1.006),n,.0025,.008,structural,1,2);
    // Broken beams are under the skin. The surviving trusses separate the
    // foreground from the city decks visible through the rifts.
    for(let beam=0;beam<4;beam++){
     const t=(beam+.48)/4;
     const r0=.035+rand()*.16,r1=.78+.18*rand();
     const f=fall(point(t,.5,1.),edgeDate,10.,rand()*.068,(rand()-.5)*.15);
     const fn=q=>shell(t,mix(r0,r1,q),-.024);
     rail(fn,11,.0065,.012,f,5,4,.87);
     if(beam===0||beam===3)rail(q=>shell(t+.029,mix(r0,r1,q),-.025),11,.0025,.007,f,1,2);
    }
    for(let cross=0;cross<3;cross++){
     const v=(cross+.75)/3.34;
     const f=fall(point(.5,v,1.),edgeDate,12.,rand()*.043,(rand()-.5)*.23);
     rail(q=>shell(.03+q*.94,v,-.031),13,.006,.021,f,2,4);
    }
    const density=front?34:11;
    for(let a=0;a<density;a++){
     const u=.017+rand()*.966,v=.017+rand()*.966;
     const d=point(u,v,1.);
     const bottom=front?.936:.953;
     const w=.0028+.0095*rand()**2;
     const h=(front?.048:.033)+.019*rand()**2;
     let f=fall(d,date+6,12.,.009+.033*rand(),.18*(rand()-.5));
     block(d,w,h,bottom,f,.80+.19*rand())
    }
    if(front){
     // Busy high galleries sit in the joints. Their silhouettes and
     // cast shadows shrink in perspective as they wrap over the horizon.
     const crowd=row===2?24:39;
     for(let a=0;a<crowd;a++){
      const v=rand()*.94+.03,u=(.015+.022*rand())/width*(a%2?-1:1);
      const d=point(u,v,1.);
      const g=fall(d,edgeDate-3.,6.+rand()*6.,.012+.087*rand(),.24*(rand()-.5));
      const q=at(abs(u),v);
      const h=q+.004+.031*rand()**3;
      const w=.00235+.00346*rand();
      block(d,w,h-.969,.969,g);
      if(a%11===0){
       const p=unit(off(d,orth(d),w*.46));
       lathe(p,[[h-.004,w*.8],[h+.002,w*.67,4],[h+.003,w*.64,3],[h+.012,w*.08,1]],6,g)
      }
     }
     // The paired copper feeds run between inset access hatches. Since the
     // stand-offs are bolted to the canopy, both sink together at the end.
     const amt=.085+.24*rand(),rad=.135+.74*rand(),rev=rand()>.47,flipEnd=rand()>.5;
     const hinge=fall(center,date,8.5,.136,.17);
     const turn=t=>.5*((t-.35)+Math.sqrt((t-.35)**2+.002))-.5*((t-.6)+Math.sqrt((t-.6)**2+.002));
     const edge=t=>flipEnd?1.-(.035+amt*t):.035+amt*t;
     const conduit=(t,d=0)=>rev?shell(rad+.233*turn(t)+d,edge(t),.0021):shell(edge(t),rad-.233*turn(t)+d,.0021);
     rail(t=>conduit(t),12,.0098,.0058,hinge,9,2);
     for(let side of [-1,1])rail(t=>off(conduit(t,side*.0065),center,.00111),12,.0027,.0032,hinge,1,2);
     for(let t of [.095,.98]){
      const p=conduit(t);
      lathe(unit(p),[[sqrt(dot(p,p))-.009,.004],[sqrt(dot(p,p))+.0024,.0056,5],[sqrt(dot(p,p))+.0027,.0048,1],[sqrt(dot(p,p))+.003,.0002,12]],6,hinge)
     }
    }
    const centerPort=point(0,0,1);
    if(row===1||row===2&&j%2===1){
      const f=fall(centerPort,edgeDate,15.,.021+.043*rand(),(rand()-.5)*.42);
      port(centerPort,row===1?1.17:.89,1.032,f,true)
    }else if(row<5&&rand()<.62){
      const f=fall(centerPort,edgeDate,10.,.026+.022*rand(),.19);
      port(centerPort,.56,1.025,f,false);
    }
    if((row===1&&j%2===0)||(row===2&&j%3===0)||row===0&&j===4){
     const d=point(.04,.44,1);
     const f=fall(d,edgeDate+1,15.,rand()*.054+.008,.24*(rand()-.5));
     lathe(d,[[.954,.016],[1.037,.014,4],[1.04,.015,1],[1.05,.007,5],[1.063,.006,4],[1.065,.009,7],[1.068,.006,6],[1.095,.0006,1]],9,f)
    }
    if(row>=3){
      // Fill the intervening meridians with service buildings and berths.
      // Preserve the original random sequence of the palace and its ports.
      const checkpoint=seed;
      seed=172343+49231*row+34667*j;
      const pier=fall(centerPort,22.,9.,.047,.13);
      pier.shift-=.85;
      if(row===4&&j%3===0||row===5&&j%3===1||row===6&&j%3===0||row===3&&j%5===2){
        port(centerPort,row===6?.72:1.02,1.032,pier,true)
      }else if(row>=5||j%2){
        port(centerPort,.68,1.023,pier,false)
      }
      for(let g=0;g<(row===6?12:21);g++){
        const v=.046+.90*rand(),u=(.010+.030*rand())/width*(g%2?1:-1);
        const d=point(u,v,1.);
        const mast=fall(d,19.,9.,.060,.08);
        const h=at(abs(u),v)+.001+.034*rand()**2.4;
        block(d,.0024+.0036*rand(),h-.961,.961,mast);
        if(g%7===0)lathe(d,[[h-.007,.003],[h+.004,.003,4],[h+.005,.0035,1],[h+.023,.00018,6]],5,mast)
      }
      const base=.14+.48*rand(),slope=(rand()>.5?1:-1)*.075;
      const conduit=(t,v)=>shell(.041+.36*t,base+v+slope*S((t-.28)*3.1),.0022);
      const f=fall(point(.20,base,1.),18.,8.,.100,.01);
      f.shift+=2.5;
      rail(t=>conduit(t,0),12,.0098,.0058,f,9,2);
      for(let side of [-1,1])rail(t=>off(conduit(t,side*.007),center,.00123),12,.0029,.0029,f,1,2);
      seed=checkpoint;
    }
  }
 }
 // A recessed transshipment dock at the far pole. Its hollow landing
 // terrace is deliberately quieter than the incandescent palace lantern.
 function terminal(){
   const axis=station, z=1.017;
   const along=unit(cross(axis,ring(east,south,.95))),crossway=cross(along,axis);
   const core=fall(axis,22,8,.087);core.shift=109.4;
   lathe(axis,[[.934,.096],[.997,.099,4],[1.003,.104,5],[1.004,.095,1],
    [1.006,.093,3],[1.010,.085,6],[1.013,.080,4],[1.017,.079,1],
    [1.018,.076,3],[1.018,.069,5],[1.006,.066,4],[1.004,.059,9],
    [1.003,.056,1],[1.003,.052,3],[.986,.050,4],[.986,.021,9],
    [1.004,.018,4],[1.007,.016,1],[1.007,.013,3],[1.004,.0004,12]],64,core);
   for(let k=0;k<27;k++){
     const t=.02+k*tau/27;
     const d=polar(PI-.093,t);
     const f=fall(d,22,11,.081);f.shift=110.1+1.48*rand();
     rail(v=>geo(PI-.096,t+.204*v,1.005),4,.009,.031,f,k%3?6:1,4);
     rail(v=>geo(PI-.102,t+.215*v,1.009),4,.0022,.011,f,3,1);
     const h=.030+.026*rand();
     block(d,.004+rand()*.003,h,.981,f);
     if(k%3===0){
       rail(v=>geo(PI-.062-.049*v,t,1.022-.010*v),4,.0048,.010,f,6,4);
       rail(v=>geo(PI-.062-.049*v,t,1.023-.010*v),4,.0017,.003,f,3,1);
       lathe(d,[[.983,.006],[1.019,.005,4],[1.022,.0055,1],[1.028,.003,6],[1.031,.002,3],[1.042,.0003,1]],7,f);
     }
   }
   for(const side of [-1,1]){
     const fn=t=>off(off(mul(axis,z-.009),along,.154*(t-.5)),crossway,.025*side);
     rail(fn,8,.006,.017,core,6,4);
     rail(t=>off(fn(t),axis,.001),8,.0018,.003,core,3,1)
   }
   ports.push(mul(axis,1.018));
 }
 terminal();
 // Snapshot of the original palace layout, independent of the number
 // of districts now constructed on the opposing hemisphere.
 farEnd=ni;seed=839285575;bandIndex=-1;
 // Imperial court: interleaved cylindrical terraces, a tree-lined annulus,
 // a brass lantern and slender bridges which physically span the void.
 function imperial(){
  const state=fall(north,35.5,15.,.027,.012);
  function band(s,r,w,h,finish,wall,f=state,steps=144,phase=0,length=tau){
    rail(t=>geo(s,phase+t*length,r),steps,w,h,f,finish,wall)
  }
  band(.209,1.012,.022,.065,5,4);
  band(.205,1.016,.004,.006,3,1);
  band(.192,1.001,.013,.04,1,4);
  band(.157,1.004,.021,.05,10,4);
  band(.147,1.009,.005,.018,3,1);
  band(.11,1.024,.021,.065,5,4);
  band(.117,1.027,.0035,.012,8,4);
  for(let i=0;i<34;i++){
    const a=(i+.24)*tau/34,b=.591+rand()*.36;
    const d=polar(.129,a);
    const f=fall(d,30+6*rand(),7+rand()*9,.009+rand()*.093,.31*(rand()-.5));
    for(let j=0;j<2;j++)band(.124+j*.050,1.003+rand()*.016,.007,.041,j?1:6,4,f,5,a,b*tau/34);
    band(.167,1.002,.004,.027,3,4,f,5,a,b*tau/34)
  }
  for(let j=0;j<14;j++){
   const a=.074+tau*j/14;
   const f=fall(polar(.144,a),33+rand()*5,10.,.023+rand()*.095,.41*(rand()-.5));
   rail(t=>geo(.051+.164*t,a,1.062-.043*t),13,j%2?.0033:.0071,.013,f,1,4);
   rail(t=>geo(.051+.164*t,a,1.064-.043*t),13,.0025,.003,f,3,1);
   const n=polar(.108,a);
   lathe(n,[[.946,.011],[1.041,.009,4],[1.045,.011,1],[1.046,.011,3],[1.052,.007,6],[1.071,.002,8],[1.09,.0002,1]],8,f);
   for(let i=0;i<14;i++){
     const t=a+(.35+rand()*5.4)*.064;
     const d=polar(.09+.111*rand(),t);
     const g=fall(d,31+8*rand(),11.,rand()*.047,(rand()-.5)*.29);
     block(d,.0017+rand()**2*.005,.046+.046*rand(),.952,g)
   }
  }
  const f=fall(north,36.,12.,.091,.057);
  lathe(north,[[.941,.081],[1.017,.081,4,.319,.651],[1.025,.088,1],[1.03,.088,3],[1.034,.076,8],[1.038,.074,6],[1.053,.068,4,.33,.61],[1.057,.071,1],[1.058,.071,3],[1.06,.063,6],[1.083,.06,4,.33,.63],[1.085,.062,8],[1.089,.052,6],[1.09,.049,8],[1.097,.046,8],[1.11,.04,8],[1.123,.03,8],[1.129,.019,8],[1.131,.008,3],[1.133,.006,1],[1.169,.00035,8]],72,f,1.,0,2);
  for(let k=0;k<24;k++){
    const a=tau*k/24;
    const w=k%3===0?.0033:.0016;
    const d=polar(.064,a);
    lathe(d,[[1.032,w],[1.081,w,1],[1.087,w*1.28,3],[1.11+.012*(k%3===0),.0002,6]],6,f);
    rail(t=>geo(.009+.039*t,a,1.133-.042*t*t),8,.00132,.003,f,3,1)
  }
 }
 imperial();
 bandIndex=-2;
 // Exposed, bent ribs in the largest split on the far hemisphere.
 function far(x,y){
  let lat=(y-.5)/1.25;
  for(let i=0;i<4;i++)lat=(y-.5+.89*lat**3)/1.25;
  let lon=PI+tau*(x-.5)/2.36;
  return [sin(lon)*cos(PI*lat),sin(PI*lat),cos(lon)*cos(PI*lat)]
 }
 // Survey lines on the same 880-unit drawing as the subterranean mask.
 // Each lip has a painted top, a thick bulkhead, sheltered floors,
 // torn supports and the partially collapsed frame of a service lift.
 const faults=[[[362,407],[370,386],[385,366],[398,352],[438,337],[443,325],[461,313],[477,314],[488,293],[507,284],[520,284],[529,270],[525,253],[536,240],[555,229],[597,231],[604,222],[626,207],[636,209],[653,191],[670,188],[686,195]],[[362,407],[379,424],[400,421],[433,430],[418,449],[416,460],[448,454],[477,447],[490,435],[516,415],[535,415],[549,399],[547,385],[571,374],[598,353],[610,336],[620,313],[642,306],[650,293],[648,279],[671,254],[686,195]],[[107,591],[105,560],[121,534],[138,519],[146,511],[164,503],[193,486],[222,499],[229,515],[251,531]],[[107,591],[134,601],[151,611],[164,601],[190,595],[209,589],[218,573],[240,557],[251,531]]];
 const backPoint=(x,y,r)=>mul(far(x/880,y/880),r);
 function edge(path,ox,oy,phase){
  const pnt=(t,v=0)=>{
   const i=min(path.length-2,Math.floor(t)),q=t-i;
   const a=path[i],b=path[i+1];
   const u=mix(a[0],b[0],q)+v*ox,w=mix(a[1],b[1],q)+v*oy;
   const r=1.026+.013*sin(t*.96+phase)+.004*cos(t*1.73)-.008*v-.051*v*v;
   return [u,w,r]
  };
  const steps=(path.length-1)*3;
  const f=fall(far(.5,.44),-300,1,0);
  const top=(t,v=0,h=0)=>{
   const [x,y,r]=pnt(t,v);
   return backPoint(x,y,r+h)
  }
  field(steps,7,(u,v)=>{
   const t=u*(path.length-1);
   const [x,y,r]=pnt(t,v),p=backPoint(x,y,r);
   return vertex(f,p,unit(p),x/880,y/880,15,1.01-.12*v)
  });
  for(const [hi,lo,m] of [[0,-.0045,5],[-.0045,-.013,4],[-.013,-.017,1],[-.017,-.023,2],[-.023,-.072,4]]){
    field(steps,1,(u,v)=>{
     const t=u*(path.length-1);
     const p=top(t,0,mix(hi,lo,v));
     return vertex(f,p,unit(p),u*steps*.073,.695+.279*v,m,.972-.36*v)
    })
  }
  for(let i=1;i<path.length-1;i++){
    if((i+phase)%4===0)continue;
    const p=top(i),n=unit(p),d=unit(off(n,orth(n),.009));
    block(d,.0042+.005*rand(),sqrt(dot(p,p))-.909,.903,f,.72);
    if((i+phase)%3===0){
      rail(t=>top(i-.82+t*1.59,.023,-.008),6,.003,.014,f,1,4,.88)
    }
    if(i%4===1){
      const reach=-.12-.26*rand(),p0=top(i,.32,-.024),p1=top(i+.4,reach,-.094);
      rail(v=>off(p0,sub(p1,p0),v),3,.0029,.0046,f,5,1,.68)
    }
  }
 }
 edge(faults[0],-28,-34,1);edge(faults[1],34,27,2);
 edge(faults[2],-27,-23,0);edge(faults[3],28,21,3);
 const fixed=fall(far(.55,.43),-300,1.,0);
 function span(x1,y1,x2,y2,z,h,w=1){
   const point=(u,v,r=0)=>backPoint(mix(x1,x2,u)+v,mix(y1,y2,u)+.6*v,z+h*sin(u*PI)+r);
   const road=[];
   for(let k=0;k<=56;k++)road.push(point(k/56,0,.004));
   roadsInRift.push(road);
   rail(t=>point(t,0),41,.012*w,.016*w,fixed,5,4);
   for(let j of [-1,1])rail(t=>point(t,j*w*2,.0018),35,.002*w,.003*w,fixed,1,2);
   const parts=Math.ceil(hypot2(x1-x2,y1-y2)/12);
   for(let i=0;i<parts;i++){
     const u=(i+.5)/parts,d=unit(point(u,0));
     block(d,.0018*w,z+h*sin(u*PI)-.913,.907,fixed,.76);
     if(i<parts-1){
       const a=point(u,0,-.011),b=point(u+1/parts,0,-.052);
       rail(t=>off(a,sub(b,a),t),2,.0018,.0033,fixed,1,2)
     }
   }
 }
 function hypot2(a,b){return sqrt(a*a+b*b)}
 span(393,467,666,260,.948,.023,.83);
 span(235,176,597,171,1.009,.006,1.31);
 span(192,717,641,467,1.012,.011,1.07);
 span(131,596,258,514,.963,.014,.79);
 // Telescopic weather masts are anchored to intact roof supports.
 for(const [x,y,z,h] of [[170,95,1.006,.071],[91,292,1.013,.046],[187,441,1.006,.047],[366,243,1.003,.036],[358,375,1.001,.051],[345,578,1.012,.042],[511,112,.994,.049],[751,559,1.,.042],[398,754,.994,.035]]){
   const d=far(x/880,y/880);
   lathe(d,[[z-.034,.025],[z+.003,.015,4],[z+.008,.014,1],[z+.013,.008,5],[z+.66*h,.006,4],[z+.69*h,.012,1],[z+.71*h,.011,5],[z+.73*h,.004,4],[z+h,.0007,6]],11,fixed);
   const e=unit(off(d,orth(d),.014));
   block(e,.002,h+.012,z-.03,fixed,.8)
 }
 // The roads on the painting beneath the canopy have physical decks.
 // Follow the junctions on a 763-unit survey of the old capital. The final
 // position lies below the outer panels, above the sheltered gardens.
 bandIndex=-1;
 function precincts(){
   function district(x,y){
     const l=tau*(x/763-.5)/2.25,a=PI*(y/763-.545)/.97;
     return [sin(l)*cos(a),sin(a),cos(l)*cos(a)]
   }
   const f=fall(north,-300,1,0);
   const roads=[
     [100,86,278,231],[112,605,275,468],[493,248,667,72],[483,462,648,612],
     [75,359,282,359],[474,359,702,359],
     [381,84,381,270],[381,453,381,594],[118,276,264,250],
     [575,269,650,232],[380,131,488,101],[588,552,678,512],
     [126,148,113,257],[93,467,246,433],[237,567,335,582]
   ];
   for(const [i,[x,y,X,Y]] of roads.entries()){
     const w=i<8?.011:.006;
     const h=.974+.005*rand();
     const mid=Math.floor(rand()*7),breaks=i%3===0;
     const n=Math.ceil(Math.hypot(X-x,Y-y)/14);
     const dx=X-x,dy=Y-y,r=Math.hypot(dx,dy);
     const at=(t,k=0,z=0)=>mul(district(x+dx*t-k*dy/r,y+dy*t+k*dx/r),h+z+.005*sin(t*PI));
     for(const [a,b] of breaks?[[0,mid/n],[(mid+1)/n,1]]:[[0,1]]){
       if(b-a<.03)continue;
       const steps=Math.ceil(n*(b-a))*2;
       rail(t=>at(mix(a,b,t)),steps,w,.0095,f,5,4,.91);
       for(const j of [-1,1]){
        rail(t=>at(mix(a,b,t),j*w*112,.0015),steps,.00145,.002,f,1,2,.91)
       }
     }
     for(let j=0;j<=n;j++){
      const p=at(j/n),d=unit(p);
      const height=sqrt(dot(p,p));
      lathe(d,[[.918,.005],[height-.012,.003,4],[height-.007,.0055,5]],5,f,.82);
      if(j>0&&j<n&&j%3===1){
        const d=unit(at(j/n,(j%2?1:-1)*3.25));
        block(d,.0033+.003*rand(),height-.922+.009*rand(),.922,f,.94)
      }
     }
   }
   for(const [x,y,r] of [[278,258,.013],[258,359,.017],[381,248,.018],[666,359,.025],[145,270,.014],[381,475,.014],[567,358,.011],[381,131,.021],[107,358,.026],[582,552,.017]]){
     const d=district(x,y);
     lathe(d,[[.929,r],[.976,r,4],[.979,r*1.12,1],[.982,.77*r,6],[.982,.54*r,2],[.977,.49*r,4],[.981,.41*r,1],[.984,.03*r,5]],16,f,.89);
   }
   // Small pressure halls and fluted turrets rise up out of the civic cut.
   // Open ribs on the damaged side catch the light across the interior.
   for(const [x,y,r] of [[207,313,.026],[187,305,.018],[167,318,.015],[115,255,.030],[431,531,.032],[544,632,.036],[527,164,.04],[474,114,.038],[620,198,.047],[708,451,.024],[295,155,.019],[450,682,.04],[336,580,.035],[311,43,.045],[636,98,.02],[316,674,.035],[583,738,.04],[157,122,.02],[581,243,.022],[577,484,.018],[324,310,.014],[450,290,.021]]){
     const d=district(x,y),a=orth(d),b=cross(d,a);
     const z=.967+.008*rand(),c=rand()>.56;
     const height=min(.029,r*.91);
     lathe(d,[[.93,r*.969],[z-.005,r,4],[z-.003,r*1.031,5],[z,r,1],[z+.002,r*.91,2],[z+.002,.03*r,12]],16,f,.85);
     const point=(u,v)=>off(mul(d,z+.001+height*sin(v*1.536)),ring(a,b,u*tau),r*.97*cos(v*1.536));
     const n=16,cut=Math.floor(rand()*8);
     for(let k=0;k<n;k++){
       if(!c||k<cut||k>=cut+6){
         field(1,5,(u,v)=>vertex(f,point((k+u)/n,v),d,.13*(k+u),v*.56,5,.827+.075*rand()))
       }
       if(k%2===0)rail(q=>point(k/n,q),6,.0016,.0021,f,1,5,.97);
     }
     if(r>.022)lathe(d,[[z+height-.004,.0026],[z+height+.003,.0024,1],[z+height+.011,.0002,6]],6,f,.93)
   }
   // Several depths of office galleries. Most of each cluster is hidden
   // by the skin, occluding other blocks only as the shell rotates.
   for(const [x,y] of [[205,262],[153,302],[158,398],[237,474],[326,191],[444,204],[551,212],[546,317],[548,402],[666,284],[489,477],[419,560],[269,508],[318,422],[317,320],[242,194],[362,150],[623,428]]){
     for(let i=0;i<15;i++){
       const q=(i-7)*3.85;
       const point=district(x+q,y+3.13*(i%2?1:-1)+.3*q+rand()*3);
       const z=.968+.026*Math.pow(rand(),1.32);
       const r=.0034+.0048*rand();
       block(point,r,z-.919,.919,f,.89+.16*rand());
       if(i%4===1)lathe(point,[[z-.003,r*.72],[z+.001,.69*r,1],[z+.002,.46*r,5],[z+.016*rand()+.004,.0004,6]],5,f)
     }
   }
 }
 precincts();
 // The opaque landscape contains a sphere of radius .865 in every era.
 // Compute conservative bounds for batches along the authored index order.
 // Both positions are included, hence so are all their interpolations.
 function batches(begin,end){
   const list=[],body=.865,eye=6.75;
   for(let first=begin;first<end;first+=3072){
     let lo=Infinity,hi=0,limit=min(end,first+3072);
     for(let k=first;k<limit;k++){lo=min(lo,indices[k]);hi=max(hi,indices[k])}
     let x0=2,x1=-2,z0=2,z1=-2,r2=0;
     for(let index=lo;index<=hi;index++){
       for(let j=index*17;j<=index*17+3;j+=3){
         const x=verts[j],y=verts[j+1],z=verts[j+2];
         x0=min(x,x0);x1=max(x,x1);z0=min(z,z0);z1=max(z,z1);
         r2=max(r2,x*x+y*y+z*z)
       }
     }
     // Far intersection of the tangent from the eye with the bounding
     // radius. A whole batch below this depth is hidden by the landscape.
     const bottom=body*body/eye-sqrt(max(0,r2-body*body)*(1-(body/eye)**2));
     list.push({first,limit,x0,x1,z0,z1,bottom})
   }
   return list
 }
 const front=batches(0,farStart),rear=batches(farStart,farEnd),civic=batches(farEnd,ni);
 function visible(rotation,buried){
   const sx=sin(tau*rotation),cz=cos(tau*rotation);
   function draw(list){
     let start=-1,end=0;
     for(let i=0;i<list.length;i++){
       const b=list[i];
       const farthest=(sx<0?b.x0:b.x1)*sx+(cz<0?b.z0:b.z1)*cz;
       if(farthest>=b.bottom){
         if(start<0)start=b.first;
         end=b.limit
       }else if(start>=0){
         gl.drawElements(gl.TRIANGLES,end-start,gl.UNSIGNED_INT,start*4);
         start=-1
       }
     }
     if(start>=0)gl.drawElements(gl.TRIANGLES,end-start,gl.UNSIGNED_INT,start*4)
   }
   if(!buried&&cz<0)draw(rear);
   draw(front);draw(civic);
   if(!buried&&cz>=0)draw(rear)
 }
 const vao=gl.createVertexArray();
 gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,verts.subarray(0,nv),gl.STATIC_DRAW);
 const attr=[3,3,3,4,4];
 for(let i=0,at=0;i<attr.length;at+=attr[i++]){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,attr[i],gl.FLOAT,false,17*4,4*at)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices.subarray(0,ni),gl.STATIC_DRAW);
 // The visible() callback keeps this scope alive for the life of the
 // wallpaper. Only the small per-batch bounds are needed after upload.
 verts=null;indices=null;
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 return {vao,count:ni,ports,farStart,farEnd,roadsInRift,visible};
}

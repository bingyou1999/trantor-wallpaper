// Offline regression test for the whole sphere. Hold the camera at four
// meridians and compare their actual pixels before, during and after the fall.
// No test switches or camera controls are added to the shipped wallpaper.
const {chromium}=require('playwright'),{pathToFileURL}=require('url');
const assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const results={};
  for(const file of ['Trantor.html','60fps/Trantor-60.html']){
   const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(pathToFileURL('outputs/Trantor-Renewal/'+file).href+'#capture');
   const built=await page.evaluate(()=>window.ready);
   assert.equal(built.error,0);
   const report=await page.evaluate(()=>{
     const normal=orbitAt,w=1280,h=720;
     function pixels(t){
       const buf=new Uint8Array(w*h*4);
       draw(t/180,w,h);
       gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
       return buf
     }
     const roi=[];
     for(let y=0;y<h;y++)for(let x=0;x<w;x++){
       const u=x-742.5,v=h-1-y-353;
       if(u*u+v*v<245**2&&(v< -34||v>132))roi.push(4*(y*w+x));
     }
     function stats(a,b,c){
       let change=0,residual=0;
       const warm=[0,0,0],imgs=[a,b,c];
       for(const k of roi){
         for(let j=0;j<3;j++){
           const idx=k+j,p=imgs[j];
           change+=Math.abs(b[idx]-c[idx]);
           residual+=Math.abs(a[idx]-c[idx]);
           if(p[k]>p[k+2]+24&&p[k]>97)warm[j]++;
         }
       }
       return {change:+(change/roi.length/3).toFixed(4),residual:+(residual/roi.length/3).toFixed(4),warm}
     }
     const views=[];
     try{
       for(const turn of [0,.25,.5,-.25]){
         orbitAt=()=>turn;
         views.push({turn,...stats(pixels(0),pixels(83),pixels(146))});
       }
     }finally{orbitAt=normal}
     const cuts=[];
     function diff(t,a,b){
       let mad=0,strong=0;
       for(let k=0;k<a.length;k+=4){
         const d=Math.abs(a[k+1]-b[k+1]);
         mad+=d;
         if(d>60)strong++
       }
       cuts.push({t:+t.toFixed(6),mad:+(mad/(w*h)).toFixed(6),strong})
     }
     const origin=pixels(0);
     diff(180,origin,pixels(180));
     let last=normal(0),min=1,max=0,distance=0,start=0;
     for(let i=1;i<=10800;i++){
       const p=normal(i/60),step=p-last;
       const d=step<-.5?step+1:step;
       if(step<-.5)start=(i-1)/60;
       min=Math.min(min,d);max=Math.max(max,d);distance+=d;last=p;
     }
     let lo=start,hi=start+1/60;
     for(let i=0;i<36;i++){
       const mid=(lo+hi)/2;
       if(normal(mid)>0)lo=mid;else hi=mid;
     }
     for(const t of [54,99.9,107,lo,114,118,120,122,124,129,136,145,166,180]){
       diff(t,pixels(t-.0001),pixels((t+.0001)%180));
     }
     return {rate,views,cuts,degrees:+(distance*360).toFixed(6),slow:+(min*21600).toFixed(4),fast:+(max*21600).toFixed(4),error:gl.getError()}
   });
   results[file]=report;
   console.log(file,report.views,report.cuts,report.degrees,report.slow,report.fast);
   assert.deepEqual(errors,[]);assert.equal(report.error,0);
   assert.equal(report.degrees,360);assert(report.slow>0);
   assert.equal(report.cuts[0].mad,0);
   assert(report.cuts.every(q=>q.mad<.15&&q.strong<300));
   for(const view of report.views){
     assert(view.change>15&&view.residual<view.change*.15);
     assert(view.warm[2]>view.warm[1]*1.5&&view.warm[2]>view.warm[0]*.90)
   }
   await page.close()
  }
  fs.writeFileSync('work/revival/cycle.json',JSON.stringify(results,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

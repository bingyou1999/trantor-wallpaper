const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert');
const base='outputs/Trantor-Renewal/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-precise-memory-info']});
 try{
  let errors=[],network=[],report={};
  async function load(file,width){
   const page=await browser.newPage({offline:true,viewport:{width,height:Math.round(width*9/16)}});
   page.on('pageerror',e=>errors.push(e.message.slice(0,260)));
   page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
   await page.goto(pathToFileURL(file).href);
   const data=await page.evaluate(()=>window.ready);
   assert.equal(data.error,0);return page
  }
  const p=await load(base+'60fps/Trantor-60.html',3840);
  report.heavy=await p.evaluate(async()=>{
    let n=0;const old=window.draw;window.draw=(...args)=>{n++;old(...args)};
    const sleep=ms=>new Promise(q=>setTimeout(q,ms));
    const data=[];
    for(const t of [0,27,67,109,120,129,149]){
      window.wallpaperPropertyListener.setPaused(true);tick=t*1000;
      window.wallpaperPropertyListener.setPaused(false);
      await sleep(650);const ini=n,ts=performance.now();await sleep(4400);
      data.push({t,rate:+((n-ini)*1000/(performance.now()-ts)).toFixed(2),err:gl.getError()})
    }
    return data
  });
  console.log(report.heavy);
  report.signals=await p.evaluate(async()=>{
   let n=0;const o=window.draw;window.draw=(...x)=>{o(...x);n++};
   const sleep=ms=>new Promise(q=>setTimeout(q,ms));
   window.livelyWallpaperPlaybackChanged(JSON.stringify({IsPaused:true}));const t0=tick;
   await sleep(330);const pausedCheck=tick===t0;
   window.livelyWallpaperPlaybackChanged({IsPaused:false});await sleep(540);
   const resumed=tick!==t0;
   window.wallpaperPropertyListener.applyGeneralProperties({fps:15});
   let f=n,ts=performance.now();await sleep(1760);
   const limited=(n-f)*1000/(performance.now()-ts);
   window.wallpaperPropertyListener.setPaused(true);let t=tick;
   await sleep(170);const engine=tick===t;
   return {pausedCheck,resumed,engine,limited}
  });
  console.log(report.signals);assert(report.signals.pausedCheck&&report.signals.resumed&&report.signals.engine&&report.signals.limited>13&&report.signals.limited<17);
  report.shadows=await p.evaluate(()=>{
   const w=1920,h=1080,buf=[new Uint8Array(w*h*4),new Uint8Array(w*h*4)],out=[];
   for(const [t,delta] of [[.45,.092],[29,.016],[79,.037],[115,.034],[121,.016],[130,.034],[144,.017],[170,.091]]){
    draw((t-delta)/180,w,h);
    for(let i=0;i<2;i++){
     draw(t/180,w,h,i===0);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf[i]);
    }
    let err=0,affected=0;
    for(let j=1;j<buf[0].length;j+=4){
     let d=Math.abs(buf[0][j]-buf[1][j]);err+=d;
     affected+=Number(d>12)
    }
    out.push({t,avg:+(err/(w*h)).toFixed(6),affected})
   }
   return out
  });console.log(report.shadows);
  report.recovered=await p.evaluate(async()=>{
    const ext=gl.getExtension('WEBGL_lose_context');if(!ext)return 'unavailable';
    const pause=t=>new Promise(q=>setTimeout(q,t));
    const previous=window.ready;
    ext.loseContext();await pause(250);ext.restoreContext();
    for(let i=0;i<60&&previous===window.ready;i++)await pause(100);
    if(previous===window.ready)return false;
    const data=await window.ready;
    window.wallpaperPropertyListener.setPaused(false);const t=tick;
    await pause(420);return data.error===0&&t!==tick&&!gl.isContextLost()
  });console.log('context restored',report.recovered);
  await p.close();
  if(process.argv.includes('--soak')){
    const q=await load(base+'Trantor.html',2560);
    report.sustained=await q.evaluate(async()=>{
     const original=window.draw;
     let frames=0,wraps=0,delta=0,last=tick,peak=0;
     const log=[];
     window.draw=(...args)=>{
      if(tick<last)wraps++;
      const elapsed=(tick-last+period)%period;
      peak=Math.max(peak,elapsed);delta+=elapsed;last=tick;
      original(...args);frames++
     };
     const start=performance.now();
     for(let i=0;i<19;i++){
       await new Promise(r=>setTimeout(r,10000));
       const time=performance.now()-start;
       log.push({second:Math.round(time/1000),fps:+(1000*frames/time).toFixed(2),
         heapMiB:+((performance.memory?.usedJSHeapSize||0)/1048576).toFixed(1),gl:gl.getError(),wraps,peak,delta});
       peak=0;
     }
     return log
    });
    console.log(report.sustained[0],report.sustained[9],report.sustained.at(-1));
    await q.close()
  }
  report.errors=errors;report.http=network;
  console.log({errors,network});
  fs.writeFileSync('work/revival/verified.json',JSON.stringify(report,null,2));
  assert.equal(network.length,0);assert.equal(errors.length,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

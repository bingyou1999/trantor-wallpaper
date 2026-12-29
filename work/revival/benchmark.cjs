const {chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const [w,h,hz] of [[1920,1080,30],[1920,1080,60],[2560,1440,30],[2560,1440,60],[3840,2160,30],[3840,2160,60]]){
   const page=await browser.newPage({offline:true,viewport:{width:w,height:h}});
   page.on('pageerror',e=>console.error(e));
   await page.goto(pathToFileURL('outputs/Trantor-Renewal/'+(hz===60?'60fps/Trantor-60.html':'Trantor.html')).href);
   await page.evaluate(()=>window.ready);
   await page.waitForTimeout(1270);
   const data=await page.evaluate(async()=>{
    const current=window.draw;let errors=0;
    let frames=0;
    window.draw=(...args)=>{current(...args);frames++};
    let t=performance.now();await new Promise(r=>setTimeout(r,4500));
    let d=performance.now()-t;
    window.wallpaperPropertyListener.setPaused(true);let q=tick;
    await new Promise(r=>setTimeout(r,145));
    const measured=frames;const pause=q===tick;window.wallpaperPropertyListener.setPaused(false);
    await new Promise(r=>setTimeout(r,192));const play=tick>q;
    return {pause,play,size:[scene.width,scene.height],target:rate,fps:(measured*1000/d).toFixed(1),err:gl.getError(),requests:performance.getEntriesByType('resource').filter(r=>/^https?:/.test(r.name)).length}
   });
   console.log(JSON.stringify(data));await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

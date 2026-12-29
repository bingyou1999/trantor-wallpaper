const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const engine of [false,true])for(const fps of [30,60]){
   const dir='work/revival/validated/Trantor-'+(engine?'WallpaperEngine':'Lively')+(fps===60?'-60fps':'')+'/';
   const html=engine?'Trantor/川陀暮光 · 穹顶重光.html':JSON.parse(fs.readFileSync(dir+'LivelyInfo.json','utf8')).FileName;
   const page=await browser.newPage({offline:true,viewport:{width:1920,height:1080}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   await page.goto(pathToFileURL(dir+html).href);
   const data=await page.evaluate(()=>window.ready);
   assert.equal(data.error,0);
   const result=await page.evaluate(async(isEngine)=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    function signal(active){
     if(isEngine)window.wallpaperPropertyListener.setPaused(!active);
     else window.livelyWallpaperPlaybackChanged(JSON.stringify({IsPaused:!active}))
    }
    await wait(630);let t=tick;
    signal(false);await wait(180);let held=tick===t;
    signal(true);await wait(350);let moved=tick>t;
    signal(false);const pix=new Uint8Array(4);
    draw(.4/180,1920,1080);gl.readPixels(1288,672,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix);
    const sample=new Uint8Array(72*72*4);
    const back=[109,119.5,129,145].map(time=>{
      draw(time/180,1920,1080);gl.readPixels(951,624,72,72,gl.RGBA,gl.UNSIGNED_BYTE,sample);
      let sum=0;for(let i=0;i<sample.length;i+=4)sum+=sample[i];
      return Math.round(sum/(72*72))
    });
    return {rate,held,moved,t,err:gl.getError(),pixel:Array.from(pix),back}
   },engine);
   console.log(dir,result,errors);
   assert(result.held&&result.moved&&result.rate===fps&&result.t>0&&result.err===0&&Math.max(...result.pixel.slice(0,3))>80);
   assert.equal(errors.length,0);
   assert(result.back.every(x=>x>3)&&new Set(result.back).size>2);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

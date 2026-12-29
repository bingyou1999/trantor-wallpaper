const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:960,height:540}});
  await page.goto(pathToFileURL('outputs/Trantor-Renewal/Trantor.html').href+'#capture');
  console.log(await page.evaluate(()=>window.ready));
  console.log(await page.evaluate(()=>{
   return [gl.getContextAttributes(),gl.getParameter(gl.SAMPLES),gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)]
  }));
  const sequence=await page.evaluate(async fps=>{
    let cv=document.createElement('canvas');cv.width=416;cv.height=234;
    const ctx=cv.getContext('2d',{willReadFrequently:true});
    const log=[];let prev;
    function render(t){draw(t,832,468);ctx.drawImage(scene,0,0,416,234);
     return ctx.getImageData(0,0,416,234).data}
    for(let i=0;i<=fps*180;i++){
      const a=render(i/(fps*180));
      if(prev){
       let total=0,hit=0,lit=0,inner=0,peak=0,px=0;
       for(let j=0;j<a.length;j+=4){
        const c=Math.abs(a[j+1]-prev[j+1]);total+=c;
        if(c>100)hit++;
        if(c>peak){peak=c;px=j/4}
        if(a[j+1]>190)lit++;
        if(j/4%416>170&&j/4%416<322)inner+=c;
       }
       log.push({t:i/fps,d:+(total/(416*234)).toFixed(4),h:hit,l:lit,s:+(inner/(152*234)).toFixed(4),peak,x:px%416,y:Math.floor(px/416)})
      }
      prev=a;
      if(i%90===0)await new Promise(r=>setTimeout(r,1))
    }
    return [log,gl.getError()]
  }, Number(process.argv[2])||8);
  fs.writeFileSync('work/revival/motion.json',JSON.stringify(sequence[0]));
  console.log('error',sequence[1]);
  for(let name of ['h','d','s'])console.log(name,sequence[0].sort((a,b)=>b[name]-a[name]).slice(0,6).map(x=>[x.t,x[name],x.x,x.y]));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

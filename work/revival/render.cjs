const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs'),cp=require('child_process'),{once}=require('events');
const mode=process.argv[2]||'test', dir='outputs/Trantor-Renewal/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
 const page=await browser.newPage({offline:true,viewport:{width:1440,height:810}});
 page.on('pageerror',e=>console.error(e));page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,330))});
 await page.goto(pathToFileURL(dir+'Trantor.html').href+(mode==='live'?'':'#capture'));
 console.log(await page.evaluate(()=>window.ready));
 async function frame(t,width,jpg=false){
   const b=await page.evaluate(([t,w,j])=>window.capture(t,w,Math.round(w*9/16),j),[t,width,jpg]);
   return Buffer.from(b,'base64')
 }
 if(mode==='shot'){
  for(const sec of process.argv.slice(4).map(Number)){
    const width=Number(process.argv[3]);
    fs.writeFileSync('work/revival/t'+sec+'.png',await frame(sec/180,width));
  }
 }else if(mode==='series'){
  let [w,start,end,step,prefix]=process.argv.slice(3);
  for(let n=0;n<=(end-start)/step+.000001;n++)fs.writeFileSync('work/revival/'+prefix+'-'+String(n).padStart(4,'0')+'.jpg',await frame((Number(start)+n*step+180)%180/180,Number(w),true));
 }else if(mode==='live'){
   await page.waitForTimeout(1200);await page.screenshot({path:'work/revival/live.png'});
   console.log(await page.evaluate(()=>[scene.width,scene.height,tick,gl.getError()]));
 }else if(mode==='test'){
   for(const t of [0,.056,.115,.167,.243,.374,.515,.625,.819,.918])fs.writeFileSync('work/revival/view-'+Math.round(1000*t)+'.png',await frame(t,1120));
 }else if(mode==='still'){
   for(const [t,file] of [[.4,'01-Crown'],[109,'02-Rift'],[119.5,'03-Relight'],[129,'04-Reborn'],[145,'05-Joining']]){
     fs.writeFileSync(dir+file+'.png',await frame(t/180,2560));
   }
 }else if(mode==='video'){
   const w=+process.argv[3],count=+process.argv[4],target=process.argv[5],start=Date.now();
   const enc=cp.spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-an','-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','15','-preset','veryfast','-threads','5','-movflags','+faststart','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',target],{stdio:['pipe','ignore','inherit'],windowsHide:true});
   const exit=once(enc,'exit');
   for(let i=0;i<count;i++){
     if(!enc.stdin.write(await frame(i/count,w,true)))await once(enc.stdin,'drain');
     if(i%90===15)console.log(i,(Date.now()-start)/1000);
   }
   enc.stdin.end();console.log('encode',await exit,'sec',(Date.now()-start)/1000);
 }else if(mode==='seam'){
   for(const i of [0,.625-1e-6,.625,.625+1e-6,.999999,1])fs.writeFileSync('work/revival/seam-'+Math.round(i*1e6)+'.png',await frame(i,1280));
 }
 console.log('end',await page.evaluate(()=>gl.getError()));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

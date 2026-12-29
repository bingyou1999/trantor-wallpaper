const {chromium}=require('playwright'),http=require('http'),crypto=require('crypto'),fs=require('fs'),cp=require('child_process'),{once}=require('events');
const root='/'+crypto.randomBytes(20).toString('hex');
const target='outputs/Trantor-Renewal/Trantor-2160p60.mp4',w=3840,h=2160,loops=10800;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const enc=cp.spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','h264','-r','60','-i','-','-an','-c:v','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0:level=5.2:tick_rate=120/1,setts=duration=1/(60*TB)','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-color_range','tv','-movflags','+faststart',target],{stdio:['pipe','ignore','inherit'],windowsHide:true});
 const exit=once(enc,'exit');
 const start=Date.now();
 let i=0;
 const server=http.createServer((req,res)=>{
  if(req.url===root&&req.method==='GET'){res.setHeader('Content-Type','text/html');fs.createReadStream('outputs/Trantor-Renewal/Trantor.html').pipe(res);return}
  if(req.url!==root+'/'+i||req.method!=='POST'){res.statusCode=404;res.end();return}
  const chunks=[];
  req.on('data',b=>chunks.push(b));req.on('end',()=>{
   if(i%15===0)console.log(i*20,Math.round((Date.now()-start)/100)/10);
   i++;
   if(!enc.stdin.write(Buffer.concat(chunks)))enc.stdin.once('drain',()=>res.end('ok'));
   else res.end('ok');
  })
 });
 try{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const page=await browser.newPage({viewport:{width:1440,height:810}});
  page.on('pageerror',e=>console.error(e));
  await page.goto('http://127.0.0.1:'+server.address().port+root+'#capture');
  console.log(await page.evaluate(()=>window.ready));
  const result=await page.evaluate(async({w,h,loops})=>{
   let sent=0,received=0,send=Promise.resolve(),parts=[],fail=null,last=-1;
   function post(){
    if(!parts.length)return;
    const body=new Blob(parts),n=sent++;parts=[];
    send=send.then(async()=>{
     const r=await fetch(location.pathname+'/'+n,{method:'POST',body});
     if(await r.text()!=='ok')throw Error('batch '+n);
    });
   }
   const codec=new VideoEncoder({output(packet){
     if(packet.timestamp<=last)fail='timestamp';
     last=packet.timestamp;
     const p=new Uint8Array(packet.byteLength);
     packet.copyTo(p);parts.push(p);received++;if(parts.length===20)post();
   },error(e){fail=e.message}});
   // Render every 1/60 s sample separately, then pack the same samples at 60 FPS.
   // The hardware encoder accepts 4K input with a slower time base.
   codec.configure({codec:'avc1.640034',width:w,height:h,bitrate:31200000,bitrateMode:'variable',framerate:30,avc:{format:'annexb'},hardwareAcceleration:'prefer-hardware',latencyMode:'realtime'});
   for(let i=0;i<loops;i++){
     while(codec.encodeQueueSize>5&&!fail)await new Promise(resolve=>setTimeout(resolve,2));
     if(fail)throw Error(String(fail));
     draw(i/loops,w,h);
     const frame=new VideoFrame(scene,{timestamp:Math.round(i*1e6/30),duration:Math.round((i+1)*1e6/30)-Math.round(i*1e6/30)});
     codec.encode(frame,{keyFrame:i%240===0});frame.close();
   }
   await codec.flush();codec.close();post();await send;
   if(fail||received!==loops)throw Error('frame count '+received+' '+fail);
   return [gl.getError(),received];
  },{w,h,loops});
  enc.stdin.end();console.log('gl',result,'encode',await exit,'frames',i,'sec',(Date.now()-start)/1000);
 }finally{if(!enc.stdin.writableEnded)enc.stdin.end();server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('node:assert');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const p=await b.newPage({offline:true,viewport:{width:1280,height:720}});
   await p.goto(pathToFileURL('outputs/Trantor-Renewal/Trantor.html').href+'#capture');
   await p.evaluate(()=>window.ready);
   await p.evaluate(()=>{scene.style.display='none';gl.getExtension('WEBGL_lose_context')?.loseContext()});
   for(const name of process.argv.slice(2)){
    const data=await p.evaluate(async(name)=>{
      const v=document.createElement('video');v.loop=true;v.muted=true;v.controls=false;v.style='width:100%;height:100%';document.body.prepend(v);
      function once(type){
       return new Promise((a,b)=>{
        const done=()=>{clearTimeout(t);v.removeEventListener('error',bad);a()};
        const bad=()=>{clearTimeout(t);b(Error(v.error?.message||type))};
        const t=setTimeout(bad,15000);
        v.addEventListener(type,done,{once:true});v.addEventListener('error',bad,{once:true})
       })
      }
      const loaded=once('loadedmetadata');v.src='./Trantor-'+name+'.mp4';await loaded;
      const dur=v.duration;const seek=once('seeked');v.currentTime=dur-1.08;await seek;await v.play();
      const on=performance.now(),start=v.currentTime;const waiting=t=>new Promise(r=>setTimeout(r,t));
      let wrapped=false;
      for(let i=0;i<35;i++){
       await waiting(100);if(v.currentTime<start&&v.currentTime>.6){wrapped=true;break}
      }
      const time=v.currentTime;
      const stats=v.getVideoPlaybackQuality();
      let m={name,dur,size:[v.videoWidth,v.videoHeight],wrapped,start,time,ms:Math.round(performance.now()-on),error:v.error?.message||'',frames:stats.totalVideoFrames,drops:stats.droppedVideoFrames};
      v.pause();v.removeAttribute('src');v.load();v.remove();return m
    },name);
    console.log(data);assert(data.wrapped&&data.frames>6&&!data.error)
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

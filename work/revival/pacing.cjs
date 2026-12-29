const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('node:assert');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const p=await b.newPage({offline:true,viewport:{width:2560,height:1440}});
   await p.goto(pathToFileURL('outputs/Trantor-Renewal/使用说明.txt').href);
   await p.evaluate(()=>{
    document.body.innerHTML='';document.body.style='margin:0;background:#000';
   });
   for(const name of ['1440p','2160p60']){
    const data=await p.evaluate(async(name)=>{
      const v=document.createElement('video');
      v.loop=true;v.muted=true;v.controls=false;v.style='width:100vw;height:100vh';document.body.prepend(v);
      v.src='./Trantor-'+name+'.mp4';
      const wait=t=>new Promise(r=>setTimeout(r,t)),snap=()=>{let q=v.getVideoPlaybackQuality();return [+v.currentTime.toFixed(4),q.totalVideoFrames,q.droppedVideoFrames]};
      const stats=[];
      await v.play();await wait(1000);
      v.currentTime=v.duration-9;
      await new Promise((r,e)=>{v.onseeked=r;v.onerror=e});
      stats.push(snap());await wait(2300);stats.push(snap());await wait(5500);stats.push(snap());
      await wait(2400);stats.push(snap());await wait(6000);stats.push(snap());
      const result={name,error:v.error?.message||'',stats};
      v.pause();v.removeAttribute('src');v.load();v.remove();
      return result;
    },name);
    console.log(data);assert(data.stats[4][0]<9&&data.stats[2][0]>178&&!data.error)
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

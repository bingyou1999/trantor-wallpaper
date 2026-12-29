// Compare two builds after collecting garbage, checking the exact pixels
// and the resident JavaScript memory independently for each local page.
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
(async()=>{
 const files=process.argv.slice(2);
 if(!files.length)files.push('outputs/Trantor-Renewal/Trantor.html');
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-precise-memory-info','--js-flags=--expose-gc']});
 try{
   let reference;
   for(const file of files){
     const p=await b.newPage({offline:true,viewport:{width:1440,height:810}});
     await p.goto(pathToFileURL(file).href+'#capture');
     const info=await p.evaluate(()=>window.ready);assert.equal(info.error,0);
     const memory=()=>p.evaluate(async()=>{
       for(let i=0;i<3;i++){if(globalThis.gc)globalThis.gc();await new Promise(f=>setTimeout(f,45))}
       return +(performance.memory.usedJSHeapSize/1048576).toFixed(2)
     });
     const start=await memory(),hashes=[];
     for(const t of [0,.4,12,32,67,83,104,109,114,116,117.4,119.5,121,123.5,125,129,136,145,157,171,179.98,180]){
        const encoded=await p.evaluate(t=>capture(t/180,1280,720,false),t);
        hashes.push(crypto.createHash('sha256').update(Buffer.from(encoded,'base64')).digest('hex'))
     }
     const end=await memory();
     assert.equal(hashes[0],hashes.at(-1));
     assert.equal(await p.evaluate(()=>gl.getError()),0);
     console.log(file,{start,end,frames:hashes.length,sha256:crypto.createHash('sha256').update(hashes.join('')).digest('hex')});
     if(reference)assert.deepEqual(hashes,reference);else reference=hashes;
     await p.close();
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

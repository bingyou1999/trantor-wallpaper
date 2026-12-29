// Rebuild with Node.js, no downloads or dependencies.
const fs=require('fs'),path=require('path');
const get=file=>fs.readFileSync(path.join(__dirname,file),'utf8').trim();
const paths={back:'back',nearLayer:'near',route:'route',dawn:'dawn',fall:'fall',night:'night',mist:'mist',historyMap:'history',terrain:'terrain',frieze:'frieze',alloy:'skin',leaves:'leaves',growth:'growth',skyDust:'firmament',liner:'vessel'};
paths.metropolis='metropolis';
const sources={};
for(const [key,name] of Object.entries(paths)){
 sources[key]='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'staging',name+'.png')).toString('base64');
}
const files=['world.vert','world.frag','fleet.vert','fleet.frag','structure.js','ships.js','navigation.js'];
const materials=Object.fromEntries(files.map(f=>[f,get(f)]));
materials.assets=JSON.stringify(sources);
const result=get('template.html').replace(/@@([a-z.]+)@@/g,(_,key)=>materials[key]??(()=>{throw Error(key)})());
const destination=path.resolve(process.argv[2]||'outputs/Trantor-Renewal');
fs.mkdirSync(destination,{recursive:true});
fs.writeFileSync(path.join(destination,'Trantor.html'),result);
if(process.argv.includes('--fast')){
 const fast=path.join(destination,'60fps');fs.mkdirSync(fast,{recursive:true});
 fs.writeFileSync(path.join(fast,'Trantor-60.html'),result.replace("location.hash==='#60'?60:30","60").replace('川陀暮光</title>','川陀暮光 · 60 FPS</title>'));
}

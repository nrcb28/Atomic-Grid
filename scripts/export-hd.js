const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),assets=path.join(root,'app/src/main/assets');
const H=require(path.join(assets,'hd-content.js')),M=require(path.join(assets,'models2d.js')),E=require(path.join(assets,'engine.js'));
const dir=process.argv[2];if(!dir)throw Error('Output directory required');
if(H.kinds.length!==51||M.kinds.length!==51||H.kinds.some(k=>!M.kinds.includes(k)))throw Error('HD model registry mismatch');
fs.mkdirSync(dir,{recursive:true});
const entries=H.entries();
for(const e of entries){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-46 -92 92 116" width="2048" height="2582">'+M.sprite(e.kind,0,0,H.options(e.level,e.state,e.night))+'</svg>';
 fs.writeFileSync(path.join(dir,path.basename(e.path,'.png')+'.svg'),svg);
}
fs.writeFileSync(path.join(dir,'entries.json'),JSON.stringify(entries));
fs.writeFileSync(path.join(dir,'names.json'),JSON.stringify({...Object.fromEntries(Object.entries(E.C).map(([k,c])=>[k,c.name])),city:'Ciudad'}));
console.log('Exported '+entries.length+' distinct resource keys.');

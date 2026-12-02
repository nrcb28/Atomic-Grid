(function(root){'use strict';
const profiles=Object.freeze({eco:Object.freeze({name:'Ahorro',vehicles:0,dpr:0.75,width:640,height:360}),balanced:Object.freeze({name:'Equilibrado',vehicles:12,dpr:1.25,width:960,height:540}),high:Object.freeze({name:'Calidad',vehicles:24,dpr:1.5,width:1280,height:720})});
function sector(s,selected){const n=s.world.size,x=Math.floor((selected%n)/10)*10,y=Math.floor(Math.floor(selected/n)/10)*10;const contains=i=>i%n>=x&&i%n<x+10&&Math.floor(i/n)>=y&&Math.floor(i/n)<y+10;const ids=Array.from({length:100},(_,i)=>(y+Math.floor(i/10))*n+x+i%10);return {n,x,y,contains,ids,buildings:new Map(s.buildings.filter(b=>!b.closed&&contains(b.tile)).map(b=>[b.tile,b])),edges:s.network.filter(e=>contains(e.a)&&contains(e.b)),cities:s.cities.filter(c=>contains(c.tile))};}
function sceneKey(s,selected,angle,profile,width,height){let q=sector(s,selected);return JSON.stringify([q.n,q.x,q.y,selected,angle,profile,width,height,q.ids.map(i=>s.tiles[i].terrain),[...q.buildings].map(([i,b])=>[i,b.kind,!!b.remaining,s.expansion.levels[b.id]||1,s.world.modules[b.id]||[]]),q.edges.map(e=>[e.a,e.b,e.kind]),q.cities.map(c=>c.tile)]);}
function resolution(w,h,dpr,p){const scale=Math.min(p.dpr,dpr||1,p.width/Math.max(1,w),p.height/Math.max(1,h));return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];}
const MAX_SEQUENCE=1000000000;
// CRC-32 over UTF-16LE code units. Detects accidental corruption, not malicious tampering.
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?(c>>>1)^0xedb88320:c>>>1;return c>>>0;});
function checksum(seq,payload){let crc=0xffffffff,raw=String(seq)+':'+payload;for(let i=0;i<raw.length;i++){let c=raw.charCodeAt(i);crc=(crc>>>8)^crcTable[(crc^c)&255];crc=(crc>>>8)^crcTable[(crc^(c>>>8))&255];}return ((crc^0xffffffff)>>>0).toString(16).padStart(8,'0');}
function encode(seq,payload){if(!Number.isSafeInteger(seq)||seq<1||seq>MAX_SEQUENCE||typeof payload!=='string'||payload.length>8*1024*1024)throw Error('Checkpoint inválido');let record=JSON.stringify({format:'atomic-checkpoint-2',seq,payload,crc:checksum(seq,payload)});if(record.length>8*1024*1024)throw Error('Checkpoint demasiado grande');return record;}
function boundedJSON(raw){
 if(typeof raw!=='string'||raw.length>8*1024*1024)return false;
 let depth=0,quoted=false,escaped=false;
 for(let i=0;i<raw.length;i++){
  let c=raw[i];if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue}
  if(c==='"')quoted=true;else if(c==='{'||c==='['){if(++depth>32)return false}else if(c==='}'||c===']'){if(--depth<0)return false}
 }return depth===0&&!quoted;
}
function decode(raw,load){try{if(!boundedJSON(raw))return null;let x=JSON.parse(raw);if(!x||typeof x!=='object'||Array.isArray(x))return null;if(x.format==='atomic-checkpoint-1'||x.format==='atomic-checkpoint-2'){if(Object.keys(x).some(k=>!['format','seq','payload','crc'].includes(k))||!Number.isSafeInteger(x.seq)||x.seq<1||x.seq>MAX_SEQUENCE||typeof x.payload!=='string')return null;if(x.format==='atomic-checkpoint-2'&&x.crc!==checksum(x.seq,x.payload))return null;return {seq:x.seq,state:load(x.payload),raw};}return {seq:0,state:load(raw),raw};}catch{return null;}}
function newest(candidates,load){let best=null;for(let c of candidates){if(!c.raw)continue;let v=decode(c.raw,load);if(v&&(!best||v.seq>best.seq))best={...v,slot:c.slot,source:c.source};}return best;}
// Authenticated checkpoints always take precedence over browser/legacy data.
function recovery(candidates,load,mask){if(!Number.isInteger(mask)||mask<0||mask>7)return {record:null,blocked:true};if(!mask)return {record:newest(candidates,load),blocked:false};let record=newest(candidates.filter(c=>c.auth===true),load);return {record,blocked:!record};}
function pageRows(rows,requested,size=30){if(!Array.isArray(rows)||!Number.isInteger(size)||size<1||size>100)throw Error('Paginación inválida');let pages=Math.max(1,Math.ceil(rows.length/size)),page=Math.min(pages-1,Math.max(0,Number.isSafeInteger(requested)?requested:0));return {rows:rows.slice(page*size,(page+1)*size),page,pages,total:rows.length};}
function nativeOrJS(jsValues,invoke,backend='C++'){try{let raw=invoke(),v=JSON.parse(raw);if(Array.isArray(v)&&v.length===jsValues.length&&v.every((x,i)=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x-jsValues[i])<=1e-10*Math.max(1,Math.abs(jsValues[i]))))return {values:v,backend:backend==='Rust'?'Rust':'C++'};}catch{}return {values:jsValues,backend:'JavaScript'};}
// Adaptive policy uses CPU render preparation times, not GPU FPS. Hysteresis prevents oscillation.
function adaptive(previous,ms){let a={...previous};if(!Number.isFinite(ms)||ms<0)return a;a.average=a.samples?0.25*ms+0.75*a.average:ms;a.samples++;a.cooldown=Math.max(0,a.cooldown-1);if(a.cooldown)return a;let levels=['eco','balanced','high'],i=levels.indexOf(a.profile);a.slow=a.average>24?a.slow+1:0;a.fast=a.average<9?a.fast+1:0;if(a.slow>=4&&i>0){a.profile=levels[i-1];a.slow=a.fast=0;a.cooldown=8;}else if(a.fast>=20&&i<2){a.profile=levels[i+1];a.slow=a.fast=0;a.cooldown=12;}return a;}
function adaptiveStart(profile='balanced'){return {profile:profiles[profile]?profile:'balanced',average:0,samples:0,slow:0,fast:0,cooldown:0};}
function overview(s){const n=s.world.size/10, cells=Array.from({length:n*n},(_,i)=>({x:i%n,y:Math.floor(i/n),buildings:0,cities:0}));const index=tile=>Math.floor(Math.floor(tile/s.world.size)/10)*n+Math.floor(tile%s.world.size/10);for(const b of s.buildings)if(!b.closed)cells[index(b.tile)].buildings++;for(const c of s.cities)cells[index(c.tile)].cities++;return {n,cells};}
const api={MAX_SEQUENCE,profiles,sector,sceneKey,resolution,encode,decode,newest,recovery,pageRows,nativeOrJS,adaptive,adaptiveStart,overview};if(typeof module!=='undefined')module.exports=api;else root.GridPerformance=api;
})(typeof globalThis!=='undefined'?globalThis:this);

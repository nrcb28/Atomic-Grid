(function(root){'use strict';
const polygon=(p,c)=>'<polygon points="'+p+'" fill="'+c+'"/>';
const rect=(x,y,w,h,c,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'"/>';
const line=(x,y,a,b,c,w=2)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function shade(c,f){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('')}
function faceTexture(x,y,w,h,d,c){
 let red=parseInt(c.slice(1,3),16),green=parseInt(c.slice(3,5),16),blue=parseInt(c.slice(5,7),16),out='';
 if(blue>red*1.07&&blue>green){ // Glass: highlights within the right façade.
  for(let i=1;i<=2;i++){let t=i/3;out+=line(x+w*.12,y-h*.85-d*.12+h*.12*t,x+w*.75,y-h*.85-d*.75+h*.12*t,shade(c,1.22),.7)}
 }else if(red>blue*1.14){ // Concrete: deterministic small aggregate marks on the face.
  for(let i=0;i<5;i++){let t=(i+1)/6,u=.2+((i*3)%5)*.12;out+=circle(x+w*t,y-d*t-h*u,.48,shade(c,.68))}
 }else{ // Metal: thin seams following the projection.
  for(let i=1;i<=2;i++)out+=line(x+w*.08,y-d*.08-h*i/3,x+w*.92,y-d*.92-h*i/3,shade(c,.68),.65);
 }
 return out;
}
const box=(x,y,w,h,d,c)=>polygon(`${x-w},${y-d-h} ${x},${y-h} ${x+w},${y-d-h} ${x},${y-2*d-h}`,c)+polygon(`${x-w},${y-d-h} ${x},${y-h} ${x},${y} ${x-w},${y-d}`,shade(c,.62))+polygon(`${x},${y-h} ${x+w},${y-d-h} ${x+w},${y-d} ${x},${y}`,shade(c,.82))+line(x-w,y-d-h,x,y-h,shade(c,1.12),.65)+line(x,y-h,x+w,y-d-h,shade(c,1.12),.65)+faceTexture(x,y,w,h,d,c);
const tree=(x,y)=>line(x,y,x,y-13,'#685645',3)+circle(x,y-15,7,'#3f946b')+circle(x-3,y-18,5,'#80c58c');
const tank=(x,y,h,c)=>rect(x-9,y-h,18,h,c,3)+'<ellipse cx="'+x+'" cy="'+(y-h)+'" rx="9" ry="4" fill="#d0e0df"/>';
const panel=(x,y)=>polygon(`${x-12},${y-14} ${x+5},${y-20} ${x+13},${y-9} ${x-4},${y-3}`,'#4e8ac8')+line(x-4,y-17,x+5,y-6,'#a4d3ff',1)+line(x-8,y-9,x+9,y-15,'#a4d3ff',1)+line(x,y-4,x,y,'#b0c7ca',2);
const windowRow=(x,y,n=3)=>Array.from({length:n},(_,i)=>rect(x+i*7,y,5,4,'#a8d7e3',.5)).join('');
const roofVent=(x,y)=>box(x,y,5,4,3,'#c7d4da');
const container=(x,y,c)=>box(x,y,10,7,5,c)+line(x-6,y-8,x-6,y-3,'#70858f',1)+line(x-2,y-6,x-2,y-1,'#70858f',1);
const models=Object.freeze({
 mine:()=>polygon('-27,-9 -11,-30 5,-32 24,-14 9,-4','#8f795c')+polygon('-17,-10 -6,-22 9,-22 16,-10','#243742')+line(-23,-2,4,8,'#d7ad72',3)+line(-16,-5,11,5,'#d7ad72',3)+box(15,-3,8,7,5,'#dca859'),
 plant:()=>box(-8,1,18,22,10,'#8dc6a5')+tank(17,-4,25,'#739b9d')+line(-17,-33,17,-29,'#c6d6c9',3),
 cert:()=>box(0,0,22,22,11,'#aa9ddd')+rect(-11,-22,13,9,'#b6eced',2)+circle(13,-27,4,'#e1e9ab'),
 factory:()=>box(0,0,26,17,12,'#8a9ad3')+polygon('-24,-29 -12,-40 0,-29 12,-40 24,-29','#c0c8e2')+rect(18,-46,6,24,'#748e9c'),
 depot:()=>box(0,0,27,15,12,'#c5a27e')+rect(-10,-13,15,12,'#c8d7dc')+rect(-8,-11,11,8,'#364c57')+box(25,2,7,5,4,'#e2af62'),
 reactor:()=>box(0,0,24,17,12,'#74c5c6')+'<ellipse cx="0" cy="-29" rx="16" ry="12" fill="#95d7d4"/>'+rect(-19,-8,38,5,'#345e69',2),
 waste:()=>box(0,0,24,13,12,'#c1aa82')+tank(-13,-12,16,'#a7b9b5')+tank(9,-10,16,'#a7b9b5')+line(-23,2,22,2,'#e5bf7c',3),
 lab:()=>box(0,0,22,22,11,'#a99ee4')+rect(-14,-22,28,8,'#9bdee3',2)+line(0,-34,0,-49,'#c4d2e0',2)+circle(0,-49,3,'#eacfa4'),
 solar:()=>panel(-12,-4)+panel(12,-5)+panel(0,8),
 wind:()=>line(0,4,0,-45,'#d2e0e5',5),
 battery:()=>box(-12,0,12,16,7,'#86c995')+box(12,-5,12,16,7,'#86c995')+rect(-16,-13,6,6,'#d6f1c1',1)+rect(8,-18,6,6,'#d6f1c1',1),
 recycle:()=>box(-5,0,21,15,11,'#8cc6a0')+box(18,1,9,10,5,'#cfb37c')+circle(-5,-28,8,'#426f5c')+line(-9,-27,-2,-31,'#b8e4ae',2)+line(-2,-31,0,-24,'#b8e4ae',2),
 campus:()=>box(-15,0,13,22,7,'#9b91d2')+box(15,0,13,22,7,'#9b91d2')+box(0,-2,12,32,8,'#c4b8ee')+rect(-6,-27,12,7,'#a5e0e3',2),
 weather:()=>box(0,1,14,9,7,'#91bdce')+line(0,-16,0,-47,'#d3e2e8',3)+line(-12,-42,12,-42,'#d3e2e8',2)+circle(-12,-42,4,'#e1bc78')+circle(12,-42,4,'#e1bc78')+circle(0,-48,3,'#e1bc78'),
 office:()=>box(0,0,18,38,9,'#a9c5d6')+rect(-14,-31,10,5,'#9adbe7')+rect(-14,-22,10,5,'#9adbe7')+rect(-14,-13,10,5,'#9adbe7')+rect(5,-33,9,5,'#badce6')+rect(5,-23,9,5,'#badce6'),
 park:()=>polygon('-29,-6 0,-21 29,-6 0,10','#6eaf80')+line(-20,-3,20,-7,'#d5bb87',4)+tree(-15,-7)+tree(13,-9)+tree(3,5)+circle(0,-6,4,'#6dc8dc'),
 terminal:()=>box(-12,-3,19,15,10,'#c5b095')+rect(-21,-16,13,9,'#354f5d',1)+container(15,-7,'#c27d5c')+container(18,3,'#7cabc3')+line(1,-4,1,-45,'#e1bd70',4)+line(1,-45,27,-45,'#e1bd70',4)+line(23,-45,23,-25,'#ddd7c0',1),
 clinic:()=>box(0,0,23,24,11,'#e0c5c6')+windowRow(-17,-24,3)+windowRow(-17,-16,3)+rect(8,-21,10,10,'#d7e3e3',1)+rect(12,-20,2,8,'#c66f72')+rect(9,-17,8,2,'#c66f72')+roofVent(12,-40),
 housing:()=>box(-14,0,13,24,8,'#dac3a3')+box(14,-4,13,31,8,'#cbb28e')+windowRow(-24,-21,2)+windowRow(-24,-13,2)+windowRow(4,-30,2)+windowRow(4,-21,2)+windowRow(4,-13,2)+tree(0,3),
 computing:()=>box(0,0,26,23,12,'#8eafd2')+windowRow(-21,-24,3)+windowRow(-21,-16,3)+roofVent(-12,-42)+roofVent(10,-44)+line(6,-14,22,-22,'#76d6c6',3)+rect(10,-12,8,6,'#a7c7d9',1),
 waterworks:()=>box(-14,0,14,13,8,'#91c7c9')+tank(11,-7,26,'#7aabb7')+tank(23,1,16,'#95c8cf')+line(-15,-19,10,-16,'#d6e2e0',3)+circle(9,-33,3,'#94d9d3'),
 workshop:()=>box(0,0,25,18,11,'#c9b29a')+rect(-17,-18,14,12,'#425864',1)+rect(-15,-15,10,2,'#aebbc2')+roofVent(14,-33)+container(22,5,'#aa8d68')+line(-26,0,24,0,'#e5bf7c',2),
 port:()=>polygon('-32,3 -4,-12 34,4 5,18','#567c8c')+polygon('-30,1 -10,-9 27,8 7,17','#b6ab8e')+box(-15,-4,12,12,7,'#a9b6bd')+container(3,3,'#c27d5c')+container(17,7,'#7cabc3')+line(5,1,5,-45,'#e1bd70',4)+line(5,-45,27,-45,'#e1bd70',3)+line(24,-45,24,-19,'#dcd7b9',1)+polygon('-26,8 -16,4 -3,12 -9,17 -22,15','#344e65')+rect(-19,7,9,5,'#c8dce2',1),
 airport:()=>polygon('-32,0 -1,-16 33,-1 0,17','#566777')+line(-26,0,20,7,'#d8dddb',2)+box(-13,-6,14,12,7,'#b3c9d6')+box(11,-8,5,31,5,'#9aaebc')+rect(6,-41,10,5,'#a8e1e4',1)+polygon('2,4 18,-5 21,-3 14,3 25,8 23,10 10,7 6,12 3,11 6,5','#e3e7e5'),
 mall:()=>box(0,0,27,17,12,'#d6b895')+windowRow(-21,-19,4)+rect(-7,-12,14,12,'#6f9fae',2)+line(-21,-8,22,-8,'#e1c48c',3)+roofVent(-12,-38)+tree(26,3)+rect(8,-24,14,5,'#c58a65',1),
 robotics:()=>box(0,0,24,24,11,'#abaad8')+windowRow(-20,-24,3)+rect(8,-22,13,12,'#5d768f',1)+roofVent(12,-44)+line(-13,-31,-13,-46,'#d9b786',3)+line(-13,-46,-3,-53,'#d9b786',3)+line(-3,-53,7,-46,'#d9b786',3)+circle(-3,-53,3,'#c4d2df'),
 academy:()=>box(-12,0,15,23,9,'#a8bda2')+box(14,-4,12,30,7,'#c4cfad')+windowRow(-23,-24,3)+windowRow(-23,-15,3)+windowRow(5,-30,2)+tree(21,5)+line(8,-43,8,-54,'#c4d2d6',2),
 telecom:()=>box(-10,1,18,19,10,'#8eacc8')+windowRow(-23,-20,3)+roofVent(-13,-37)+line(15,1,15,-58,'#b3c7d4',3)+line(5,-39,25,-39,'#b3c7d4',2)+line(9,-49,21,-49,'#b3c7d4',2)+circle(15,-58,3,'#e5af7a'),
 city:()=>box(-15,-1,12,28,7,'#b1c9d8')+box(12,-3,14,40,8,'#90adca')+box(0,5,12,17,7,'#cbb899')+rect(7,-32,7,5,'#d1e5f1')
});
const detailModels=Object.freeze({
 mine:()=>polygon('-29,3 -22,-3 -15,0 -10,7','#b39b77')+line(-26,-6,-2,5,'#4e4b40',1)+rect(13,-11,5,4,'#a7c7d0')+circle(18,0,3,'#283943')+circle(25,2,3,'#283943'),
 plant:()=>windowRow(-21,-20,2)+roofVent(-11,-37)+line(10,-12,24,-15,'#c3d6d5',2)+rect(-19,-8,6,6,'#345e60'),
 cert:()=>windowRow(-17,-14,3)+roofVent(12,-36)+line(-20,-2,18,-2,'#d7cde9',1),
 factory:()=>windowRow(-21,-18,3)+rect(9,-15,12,10,'#304958',1)+line(-23,-5,20,-5,'#b3bde0',1),
 depot:()=>container(-22,5,'#b88661')+line(-4,7,24,7,'#e5d4a9',1)+windowRow(-23,-20,2),
 reactor:()=>line(-25,7,24,7,'#9cc8c4',1)+box(24,0,5,9,3,'#a5c9cc')+circle(-22,-7,2,'#d1e4dc'),
 waste:()=>line(-27,-2,-27,-10,'#cbb794',2)+line(27,-2,27,-10,'#cbb794',2)+line(-27,-10,27,-10,'#b0a58d',1)+rect(18,-12,6,4,'#d7caa8'),
 lab:()=>windowRow(-18,-12,3)+roofVent(12,-38)+box(23,3,5,7,3,'#b3c6d6'),
 solar:()=>line(-25,9,25,9,'#c0d0cb',1)+box(24,3,5,6,3,'#8faebf')+line(-12,-19,0,-13,'#c0dcf1',.7),
 wind:()=>polygon('-7,3 0,-1 7,3 0,7','#acbbc4')+line(0,-29,0,-5,'#93aebd',1)+box(18,3,5,6,3,'#98b1c2'),
 battery:()=>windowRow(-21,-9,2)+windowRow(3,-15,2)+line(-19,4,22,4,'#a6d9ac',1),
 recycle:()=>container(-25,5,'#8bad82')+container(24,4,'#c4ac82')+line(-16,-9,9,-9,'#c0d8be',2),
 campus:()=>windowRow(-24,-21,2)+windowRow(8,-24,2)+tree(-26,5)+rect(-5,-10,10,9,'#7c9cae',1),
 weather:()=>rect(-9,-12,7,5,'#b0dce5')+line(-18,1,-18,-12,'#b7c8ce',2)+circle(-18,-14,3,'#d5e0dc'),
 office:()=>roofVent(-8,-53)+windowRow(-15,-4,2)+rect(6,-13,7,5,'#b1d6e0'),
 park:()=>rect(-18,4,8,2,'#bca786',1)+rect(12,-1,7,2,'#bca786',1)+circle(0,-6,2,'#bce3e3')+circle(23,4,3,'#b8d28e'),
 terminal:()=>container(26,3,'#b9a17c')+line(-19,5,22,12,'#ded1aa',1)+line(1,-35,12,-45,'#e1bd70',1),
 clinic:()=>windowRow(-17,-7,3)+rect(4,-11,8,10,'#9abcc9',1)+tree(-25,4),
 housing:()=>windowRow(-24,-5,2)+windowRow(4,-5,2)+rect(19,-8,6,8,'#9b8064')+tree(-27,4),
 computing:()=>windowRow(-21,-8,3)+roofVent(0,-47)+line(11,-22,24,-29,'#bfd9e2',1),
 waterworks:()=>line(-25,-8,-25,3,'#b0c9cc',2)+line(-25,3,24,8,'#b0c9cc',1)+circle(22,-16,3,'#c2dfe0'),
 workshop:()=>line(-16,-12,-6,-12,'#bacacf',1)+line(-16,-9,-6,-9,'#bacacf',1)+box(-24,4,4,5,3,'#c4b38e'),
 port:()=>line(-24,10,23,16,'#e5cf9f',1)+container(21,1,'#b9a478')+circle(-24,4,2,'#e6d3ac'),
 airport:()=>line(-27,7,24,12,'#e1e4d9',1)+windowRow(-23,-14,3)+circle(28,0,2,'#ffe6b0'),
 mall:()=>windowRow(-21,-5,3)+rect(7,-14,12,8,'#c0dce0',1)+tree(-27,4),
 robotics:()=>windowRow(-20,-12,3)+roofVent(-8,-44)+line(8,-15,19,-15,'#99c8dc',2),
 academy:()=>windowRow(-23,-7,3)+windowRow(5,-15,2)+rect(0,-9,7,8,'#789ba4',1),
 telecom:()=>windowRow(-22,-10,3)+line(10,-12,20,-12,'#94dfd2',2)+circle(15,-58,1.5,'#f1cb91'),
 city:()=>windowRow(-24,-28,2)+windowRow(-24,-17,2)+windowRow(2,-40,3)+windowRow(2,-30,3)+windowRow(2,-20,3)+tree(-28,3)
});
const artCache=new Map();
function artwork(kind,detail){
 if(!Object.hasOwn(models,kind))return '';
 detail=detail===true;
 let key=kind+':'+Number(detail);
 if(!artCache.has(key))artCache.set(key,models[kind]()+(detail?detailModels[kind]():''));
 return artCache.get(key);
}
function materialTexture(kind){
 const glass=['city','office','computing','telecom','clinic','mall','academy','cert','lab','campus'].includes(kind);
 const metal=['mine','factory','depot','terminal','port','airport','workshop','battery','robotics','plant','waterworks','recycle','waste','solar','wind','weather'].includes(kind);
 let out='';
 // Decorative marks on the foreground platform; no external textures.
 if(glass){for(let i=0;i<4;i++)out+=line(-20+i*9,8-i*.8,-15+i*9,5-i*.8,'#b4d8e1',.8)}
 else if(metal){for(let i=0;i<6;i++)out+=line(-23+i*8,6,-20+i*8,8,'#c0c6c3',.75)}
 else{for(let i=0;i<8;i++)out+=circle(-24+i*7,6+(i%3)*1.5,.7,'#c2bbab')}
 return '<g data-material="'+(glass?'glass':metal?'metal':'concrete')+'" opacity=".65">'+out+'</g>';
}
function rotor(animate){
 return '<g>'+line(0,-45,0,-65,'#edf6f7',3)+line(0,-45,18,-34,'#edf6f7',3)+line(0,-45,-18,-34,'#edf6f7',3)+circle(0,-45,5,'#9db6c6')+(animate?'<animateTransform attributeName="transform" type="rotate" from="0 0 -45" to="360 0 -45" dur="3s" repeatCount="indefinite"/>':'')+'</g>';
}
function machinery(kind){
 if(kind==='wind')return rotor(true);
 if(kind==='port'||kind==='terminal')return '<g>'+line(23,-42,23,-25,'#ddd7c0',1)+rect(19,-25,8,6,'#e1bd70',1)+'<animateTransform attributeName="transform" type="translate" values="0 0;0 10;0 0" dur="3s" repeatCount="indefinite"/></g>';
 if(kind==='mine')return '<g>'+rect(-5,-5,10,6,'#d5a35b',1)+circle(-3,2,2,'#283943')+circle(3,2,2,'#283943')+'<animateTransform attributeName="transform" type="translate" values="-12 -4;12 6;-12 -4" dur="3s" repeatCount="indefinite"/></g>';
 if(['factory','workshop','robotics'].includes(kind))return '<g>'+rect(-4,-6,9,5,'#e1bd70',1)+'<animateTransform attributeName="transform" type="translate" values="-12 0;12 0;-12 0" dur="3s" repeatCount="indefinite"/></g>';
 return '';
}
function lightShadow(night,phase,level){
 let p=Number.isInteger(phase)?((phase%4)+4)%4:0,dx=night?3:[-12,-5,9,16][p],dy=night?4:[10,5,6,12][p];
 return '<ellipse cx="'+dx+'" cy="'+dy+'" rx="'+(22+level*4+(night?0:p*2))+'" ry="9" fill="#15262e" opacity="'+(night?.17:.32)+'"/>';
}
function sprite(kind,x,y,options={}){
 if(!Object.hasOwn(models,kind)||!Number.isFinite(x)||!Number.isFinite(y))return '';
 let level=Math.max(1,Math.min(3,Number.isInteger(options.level)?options.level:1)),scale=[1,1.04,1.08][level-1];
 let detail=options.detail!==false,night=options.night===true,modules=Array.isArray(options.modules)?options.modules:[];
 let shadow=detail?lightShadow(night,options.phase,level):'';
 let base=detail?polygon('-32,0 -1,-16 33,-1 0,17','#324d4e')+polygon('-27,0 0,-13 28,0 0,13','#81978d'):'';
 let extension=level>=2?box(-24,7,6,6,4,'#a1bcc2'):'';
 if(level>=3)extension+=box(24,7,6,8,4,'#c6af82')+line(-24,9,24,9,'#e2cb93',1);
 let attachments=detail?(modules.includes('garden')?tree(-27,4):'')+(modules.includes('office')?box(22,3,7,10,4,'#8fb9d5'):'')+(modules.includes('service')?container(-20,5,'#bdad85'):''):'';
 let lighting=night&&!options.disabled&&!options.construction?circle(-12,-11,2,'#ffe6a1')+circle(12,-11,2,'#ffe6a1'):'';
 let decoration=detail&&['factory','plant','depot','lab','office','terminal','computing','workshop','cert'].includes(kind)?roofVent(0,-29):'';
 let status=options.construction?'construction':options.condition<20?'critical':options.disabled?'paused':options.condition<35?'repair':'active';
 let marker=options.construction?line(-29,-4,27,3,'#f1cb83',3)+line(-20,3,-20,-38,'#dcb16f',3)+line(-20,-38,20,-38,'#dcb16f',3)+line(17,-38,17,-22,'#e6d3a9',1)+line(-20,-28,-10,-20,'#f1cb83',1)+line(-20,-16,-10,-8,'#f1cb83',1):options.condition<20?circle(21,-26,5,'#da5852')+line(18,-29,24,-23,'#ffe3bd',1):options.disabled?rect(-6,-8,12,8,'#c7af86',2):options.condition<35?circle(21,-26,4,'#ef956f'):'';
 return '<g class="building model-2d" data-model="'+kind+'" data-status="'+status+'" pointer-events="none" transform="translate('+x+' '+y+') scale('+scale+')" opacity="'+(options.disabled?.68:1)+'">'+shadow+base+artwork(kind,detail)+decoration+extension+attachments+lighting+(detail?materialTexture(kind):'')+(detail&&options.animate===true&&!options.disabled&&!options.construction&&!(options.condition<20)?machinery(kind):kind==='wind'?rotor(false):'')+marker+'</g>';
}
function thumbnail(kind){return '<svg viewBox="-38 -78 76 98" width="56" height="56" aria-hidden="true">'+sprite(kind,0,0)+'</svg>'}
function terrain(kind,x,y,variant=0){
 if(!Number.isFinite(x)||!Number.isFinite(y))return '';
 let v=Number.isInteger(variant)?Math.abs(variant)%3:0;
 let shape=kind==='water'?line(-17,-3,-5,-9,'#70a6be',1)+line(3,5,15,-1,'#70a6be',1):kind==='hill'?polygon('-28,4 -18,-8 -8,4','#a0956a')+polygon('12,3 22,-9 31,3','#a0956a'):kind==='land'?(v===0?tree(-23,1):v===1?circle(-24,0,3,'#9cc18a')+circle(21,2,3,'#9cc18a'):line(-23,2,-20,-4,'#a6c38a',2)+line(22,4,25,-2,'#a6c38a',2)):'';
 return '<g pointer-events="none" transform="translate('+x+' '+y+')" opacity=".65">'+shape+'</g>';
}
function vehicle(kind){
 if(kind==='sea')return polygon('-15,1 -9,-5 12,-5 16,0 9,6 -9,6','#386b8d')+rect(-5,-9,9,5,'#d2e0e6',1)+rect(4,-4,7,3,'#d49c70',1);
 if(kind==='air')return polygon('-13,0 2,-2 7,-12 10,-12 8,-2 16,0 16,3 7,4 9,11 6,11 1,4 -13,3','#d9e7ed');
 if(kind==='rail')return rect(-11,-5,9,10,'#b7a3e6',2)+rect(0,-5,11,10,'#d9b8ff',2)+line(-2,0,0,0,'#243742',2)+circle(-8,5,2,'#14242b')+circle(6,5,2,'#14242b');
 if(kind==='road')return rect(-9,-5,10,9,'#dfa86c',2)+rect(1,-5,7,9,'#f1d2a4',2)+rect(3,-4,4,3,'#5d8195',1)+circle(-6,5,2,'#14242b')+circle(5,5,2,'#14242b');
 return '';
}
function weatherOverlay(weather,day,detail=true){
 if(!detail||!Number.isSafeInteger(day)||!['Lluvia','Tormenta'].includes(weather))return '';
 let n=weather==='Tormenta'?36:18,out='';
 for(let i=0;i<n;i++){let x=(i*173+day*29)%760,y=(i*83+day*17)%390;out+=line(x,y,x-5,y+12,'#b5dce9',1);}
 return '<g data-weather="'+weather+'" opacity="'+(weather==='Tormenta'?'.46':'.30')+'" pointer-events="none">'+out+'</g>';
}
function routePosition(track,depart,arrival,day){
 if(!Array.isArray(track)||track.length<2||![depart,arrival,day].every(Number.isFinite)||arrival<=depart)return null;
 let progress=Math.max(0,Math.min(1,(day-depart)/(arrival-depart)))*(track.length-1);
 let index=Math.min(track.length-2,Math.floor(progress));
 return {a:track[index],b:track[index+1],fraction:progress-index};
}
const api={sprite,thumbnail,artwork,materialTexture,lightShadow,machinery,terrain,vehicle,weatherOverlay,routePosition,kinds:Object.freeze(Object.keys(models))};
if(typeof module!=='undefined')module.exports=api;else root.GridModels2D=api;
})(globalThis);

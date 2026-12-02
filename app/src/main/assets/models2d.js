(function(root){'use strict';
const polygon=(p,c)=>'<polygon points="'+p+'" fill="'+c+'"/>';
const rect=(x,y,w,h,c,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'"/>';
const line=(x,y,a,b,c,w=2)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const box=(x,y,w,h,d,c)=>polygon(`${x-w},${y-d-h} ${x},${y-h} ${x+w},${y-d-h} ${x},${y-2*d-h}`,c)+polygon(`${x-w},${y-d-h} ${x},${y-h} ${x},${y} ${x-w},${y-d}`,'#304b59')+polygon(`${x},${y-h} ${x+w},${y-d-h} ${x+w},${y-d} ${x},${y}`,'#53717d');
const tree=(x,y)=>line(x,y,x,y-13,'#685645',3)+circle(x,y-15,7,'#3f946b')+circle(x-3,y-18,5,'#80c58c');
const tank=(x,y,h,c)=>rect(x-9,y-h,18,h,c,3)+'<ellipse cx="'+x+'" cy="'+(y-h)+'" rx="9" ry="4" fill="#d0e0df"/>';
const panel=(x,y)=>polygon(`${x-12},${y-14} ${x+5},${y-20} ${x+13},${y-9} ${x-4},${y-3}`,'#4e8ac8')+line(x-4,y-17,x+5,y-6,'#a4d3ff',1)+line(x-8,y-9,x+9,y-15,'#a4d3ff',1)+line(x,y-4,x,y,'#b0c7ca',2);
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
 wind:()=>line(0,4,0,-45,'#d2e0e5',5)+circle(0,-45,5,'#9db6c6')+line(0,-45,0,-65,'#dfeaf1',4)+line(0,-45,18,-34,'#dfeaf1',4)+line(0,-45,-18,-34,'#dfeaf1',4),
 battery:()=>box(-12,0,12,16,7,'#86c995')+box(12,-5,12,16,7,'#86c995')+rect(-16,-13,6,6,'#d6f1c1',1)+rect(8,-18,6,6,'#d6f1c1',1),
 recycle:()=>box(-5,0,21,15,11,'#8cc6a0')+box(18,1,9,10,5,'#cfb37c')+circle(-5,-28,8,'#426f5c')+line(-9,-27,-2,-31,'#b8e4ae',2)+line(-2,-31,0,-24,'#b8e4ae',2),
 campus:()=>box(-15,0,13,22,7,'#9b91d2')+box(15,0,13,22,7,'#9b91d2')+box(0,-2,12,32,8,'#c4b8ee')+rect(-6,-27,12,7,'#a5e0e3',2),
 weather:()=>box(0,1,14,9,7,'#91bdce')+line(0,-16,0,-47,'#d3e2e8',3)+line(-12,-42,12,-42,'#d3e2e8',2)+circle(-12,-42,4,'#e1bc78')+circle(12,-42,4,'#e1bc78')+circle(0,-48,3,'#e1bc78'),
 office:()=>box(0,0,18,38,9,'#a9c5d6')+rect(-14,-31,10,5,'#9adbe7')+rect(-14,-22,10,5,'#9adbe7')+rect(-14,-13,10,5,'#9adbe7')+rect(5,-33,9,5,'#badce6')+rect(5,-23,9,5,'#badce6'),
 park:()=>polygon('-29,-6 0,-21 29,-6 0,10','#6eaf80')+line(-20,-3,20,-7,'#d5bb87',4)+tree(-15,-7)+tree(13,-9)+tree(3,5)+circle(0,-6,4,'#6dc8dc'),
 city:()=>box(-15,-1,12,28,7,'#b1c9d8')+box(12,-3,14,40,8,'#90adca')+box(0,5,12,17,7,'#cbb899')+rect(7,-32,7,5,'#d1e5f1')
});
function sprite(kind,x,y,options={}){
 if(!Object.hasOwn(models,kind)||!Number.isFinite(x)||!Number.isFinite(y))return '';
 let scale=[1,1.08,1.15][Math.max(0,Math.min(2,(Number.isInteger(options.level)?options.level:1)-1))];
 let status=options.construction?'construction':options.disabled?'paused':options.condition<35?'repair':'active';
 let marker=options.construction?line(-27,-5,26,2,'#f1cb83',3)+rect(-3,-48,6,20,'#e9b65e')+line(-3,-48,20,-48,'#e9b65e',3):options.disabled?rect(-6,-8,12,8,'#c7af86',2):options.condition<35?circle(21,-26,4,'#ef956f'):'';
 return '<g class="building model-2d" data-model="'+kind+'" data-status="'+status+'" pointer-events="none" transform="translate('+x+' '+y+') scale('+scale+')" opacity="'+(options.disabled?.68:1)+'">'+models[kind]()+marker+'</g>';
}
function thumbnail(kind){return '<svg viewBox="-36 -76 72 92" width="48" height="48" aria-hidden="true">'+sprite(kind,0,0)+'</svg>'}
function terrain(kind,x,y,variant=0){
 if(!Number.isFinite(x)||!Number.isFinite(y))return '';
 let v=Number.isInteger(variant)?Math.abs(variant)%3:0;
 let shape=kind==='water'?line(-17,-3,-5,-9,'#70a6be',1)+line(3,5,15,-1,'#70a6be',1):kind==='hill'?polygon('-28,4 -18,-8 -8,4','#a0956a')+polygon('12,3 22,-9 31,3','#a0956a'):kind==='land'?(v===0?tree(-23,1):v===1?circle(-24,0,3,'#9cc18a')+circle(21,2,3,'#9cc18a'):line(-23,2,-20,-4,'#a6c38a',2)+line(22,4,25,-2,'#a6c38a',2)):'';
 return '<g pointer-events="none" transform="translate('+x+' '+y+')" opacity=".65">'+shape+'</g>';
}
function vehicle(kind){
 if(kind==='rail')return rect(-11,-5,9,10,'#b7a3e6',2)+rect(0,-5,11,10,'#d9b8ff',2)+line(-2,0,0,0,'#243742',2)+circle(-8,5,2,'#14242b')+circle(6,5,2,'#14242b');
 if(kind==='road')return rect(-9,-5,10,9,'#dfa86c',2)+rect(1,-5,7,9,'#f1d2a4',2)+rect(3,-4,4,3,'#5d8195',1)+circle(-6,5,2,'#14242b')+circle(5,5,2,'#14242b');
 return '';
}
function routePosition(track,depart,arrival,day){
 if(!Array.isArray(track)||track.length<2||![depart,arrival,day].every(Number.isFinite)||arrival<=depart)return null;
 let progress=Math.max(0,Math.min(1,(day-depart)/(arrival-depart)))*(track.length-1);
 let index=Math.min(track.length-2,Math.floor(progress));
 return {a:track[index],b:track[index+1],fraction:progress-index};
}
const api={sprite,thumbnail,terrain,vehicle,routePosition,kinds:Object.freeze(Object.keys(models))};
if(typeof module!=='undefined')module.exports=api;else root.GridModels2D=api;
})(globalThis);

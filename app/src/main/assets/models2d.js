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
const tree=(x,y)=>line(x,y,x,y-13,'#685645',2.4)+circle(x+3,y-13,5.5,'#326b53')+circle(x-3,y-15,6.2,'#478b60')+circle(x+2,y-19,5.4,'#639e68')+circle(x-4,y-20,3.8,'#8dc083')+circle(x-1,y-16,3.2,'#78ae73')+line(x,y-4,x-2,y-11,'#aa8d64',.55);
const tank=(x,y,h,c)=>rect(x-9,y-h,18,h,shade(c,.78),3)+rect(x-6,y-h,9,h,shade(c,1.05),2)+line(x-4,y-h+3,x-4,y-2,shade(c,1.28),.75)+'<ellipse cx="'+x+'" cy="'+(y-h)+'" rx="9" ry="4" fill="#d0e0df"/>'+line(x-8,y-h*.33,x+8,y-h*.33,shade(c,.62),.65)+line(x-8,y-h*.66,x+8,y-h*.66,shade(c,.62),.65);
const panel=(x,y)=>polygon(`${x-12},${y-14} ${x+5},${y-20} ${x+13},${y-9} ${x-4},${y-3}`,'#4e8ac8')+line(x-4,y-17,x+5,y-6,'#a4d3ff',1)+line(x-8,y-9,x+9,y-15,'#a4d3ff',.6)+line(x-10,y-12,x+7,y-18,'#8fbce4',.5)+line(x-6,y-6,x+11,y-12,'#8fbce4',.5)+line(x-7,y-16,x+1,y-5,'#8fbce4',.5)+line(x+1,y-19,x+9,y-8,'#8fbce4',.5)+line(x,y-4,x,y,'#b0c7ca',2);
const windowRow=(x,y,n=3)=>Array.from({length:n},(_,i)=>rect(x+i*7,y,5,4,'#a8d7e3',.5)).join('');
const roofVent=(x,y)=>box(x,y,5,4,3,'#c7d4da');
const container=(x,y,c)=>box(x,y,10,7,5,c)+line(x-6,y-8,x-6,y-3,'#70858f',1)+line(x-2,y-6,x-2,y-1,'#70858f',1);
function facade(x,y,w,h,d,c,cols=4,floors=2,glass='#9dcbd6'){
 let out=box(x,y,w,h,d,c),panes='',sills='',glints='';
 // One path for all projected windows; compact bounded geometry.
 const p=(side,u,v)=>[Math.round((x+side*w*u)*10)/10,Math.round((y-d*u-h*v)*10)/10].join(',');
 for(let side of [-1,1])for(let f=0;f<floors;f++)for(let col=0;col<cols;col++){
  let u=.08+col*.84/cols,v=.18+f*.70/floors,du=.60/cols,dv=.40/floors;
  panes+='M'+p(side,u,v)+'L'+p(side,u+du,v)+'L'+p(side,u+du,v+dv)+'L'+p(side,u,v+dv)+'Z';
  sills+='M'+p(side,u-.012,v-.014)+'L'+p(side,u+du+.012,v-.014);
  glints+='M'+p(side,u+.025,v+dv*.2)+'L'+p(side,u+du*.65,v+dv*.86);
 }
 return out+'<path data-glazing="true" d="'+panes+'" fill="'+glass+'" stroke="#354c59" stroke-width=".55"/><path d="'+sills+'" stroke="'+shade(c,1.15)+'" stroke-width=".65" fill="none"/><path data-reflection="true" d="'+glints+'" stroke="#d7eef1" stroke-width=".35" opacity=".65" fill="none"/>'+line(x-w*.92,y-d*.92-1,x,y-1,shade(c,1.18),.8)+line(x,y-1,x+w*.92,y-d*.92-1,shade(c,1.18),.8);
}
function silo(x,y,h,r,c){return rect(x-r,y-h,2*r,h,shade(c,.82),1)+'<ellipse cx="'+x+'" cy="'+(y-h)+'" rx="'+r+'" ry="'+r*.42+'" fill="'+shade(c,1.15)+'"/>'+line(x-r*.55,y-h+2,x-r*.55,y-2,shade(c,1.25),.8)+line(x-r,y-h*.33,x+r,y-h*.33,shade(c,.6),.7)}
function crane(x,y){return line(x,y,x,y-40,'#d7b26d',3)+line(x,y-40,x+24,y-40,'#d7b26d',2)+line(x,y-40,x+13,y-48,'#d7b26d',1)+line(x+13,y-48,x+24,y-40,'#d7b26d',1)+line(x+21,y-40,x+21,y-16,'#e1ddc6',1)+rect(x+17,y-16,8,5,'#b58d57',1)}
function turbine(x,y,h){return line(x,y,x,y-h,'#d3dfe2',2.8)+circle(x,y-h,2.7,'#a9c2ca')+line(x,y-h,x,y-h-12,'#eef4f3',2.4)+line(x,y-h,x+11,y-h+7,'#eef4f3',2.4)+line(x,y-h,x-11,y-h+7,'#eef4f3',2.4)}
function truck(x,y,c='#dbb184'){return rect(x-9,y-7,12,7,c,1)+rect(x+3,y-6,7,6,'#e6d9bb',1)+rect(x+5,y-5,3,3,'#628b9f')+circle(x-5,y,2,'#263944')+circle(x+6,y,2,'#263944')}
function lamp(x,y){return line(x,y,x,y-12,'#839ba5',1.2)+line(x,y-12,x+4,y-12,'#839ba5',1.2)+circle(x+4,y-12,1.5,'#e5d6a5')}
function stairs(x,y){return polygon((x-8)+','+(y-4)+' '+x+','+y+' '+(x+10)+','+(y-5)+' '+(x+2)+','+(y-9),'#a3acaa')+line(x-6,y-3,x+4,y-8,'#d0d6d3',.8)+line(x-3,y-1,x+7,y-6,'#d0d6d3',.8)}
function roofUnit(x,y){return box(x,y,6,3,3,'#aabdc6')+line(x-3,y-7,x+3,y-7,'#566e7b',.8)+line(x-2,y-5,x+4,y-5,'#566e7b',.8)}
const models=Object.freeze({
 mine:()=>polygon('-27,-9 -11,-30 5,-32 24,-14 9,-4','#8f795c')+polygon('-17,-10 -6,-22 9,-22 16,-10','#243742')+line(-23,-2,4,8,'#d7ad72',3)+line(-16,-5,11,5,'#d7ad72',3)+box(15,-3,8,7,5,'#dca859'),
 plant:()=>box(-8,1,18,22,10,'#8dc6a5')+tank(17,-4,25,'#739b9d')+line(-17,-33,17,-29,'#c6d6c9',3),
 cert:()=>box(0,0,22,22,11,'#aa9ddd')+rect(-11,-22,13,9,'#b6eced',2)+circle(13,-27,4,'#e1e9ab'),
 factory:()=>box(0,0,26,17,12,'#8a9ad3')+polygon('-24,-29 -12,-40 0,-29 12,-40 24,-29','#c0c8e2')+rect(18,-46,6,24,'#748e9c'),
 depot:()=>box(0,0,27,15,12,'#c5a27e')+rect(-10,-13,15,12,'#c8d7dc')+rect(-8,-11,11,8,'#364c57')+box(25,2,7,5,4,'#e2af62'),
 reactor:()=>stationExterior('classic',false),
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
 quarry:()=>polygon('-31,-4 0,-24 30,-5 3,13','#b5a183')+polygon('-24,-4 0,-17 22,-4 2,8','#776958')+polygon('-16,-4 0,-12 15,-4 0,3','#514c41')+line(-28,3,11,11,'#ddc69b',2)+truck(17,2)+box(-19,-8,6,7,4,'#c7ae83'),
 assembly:()=>facade(0,0,26,21,12,'#90a6b9',5,1)+polygon('-26,-33 -17,-42 -8,-33 1,-42 10,-33 19,-42 26,-33','#c7d4da')+box(18,3,9,10,5,'#b5bec0')+truck(-22,4),
 foundry:()=>box(-5,0,22,22,11,'#ad8b75')+silo(20,-8,39,6,'#8e9294')+polygon('-27,-33 -10,-46 10,-39 18,-32','#c5a58e')+rect(-12,-16,14,13,'#3f5055',1)+truck(20,5),
 materials:()=>facade(-8,0,19,24,10,'#9bbaad',4,2)+box(18,-3,10,16,6,'#c3cabe')+silo(23,2,18,5,'#91a4a8')+stairs(-4,7),
 solarField:()=>panel(-18,-12)+panel(4,-16)+panel(24,-9)+panel(-12,3)+panel(10,6)+box(27,8,5,6,3,'#b8c2c3'),
 windField:()=>turbine(-19,-5,37)+turbine(17,-4,43)+turbine(0,9,51)+box(23,7,5,6,3,'#a4bdc9'),
 substation:()=>box(-18,-3,10,13,6,'#a3b7b0')+box(12,2,13,12,7,'#929e9d')+line(-25,7,27,7,'#c8d1c9',1)+line(-7,-8,-7,-30,'#a7babd',2)+line(20,-7,20,-28,'#a7babd',2)+line(-7,-30,20,-28,'#a7babd',1)+circle(-7,-30,3,'#d3d8d1')+circle(20,-28,3,'#d3d8d1'),
 energyControl:()=>facade(-8,0,20,26,11,'#8ab5c4',4,3)+facade(16,-4,9,38,5,'#a6c2ce',2,3)+roofUnit(-10,-47)+stairs(-1,6),
 warehouse:()=>facade(0,0,28,15,12,'#c1af95',5,1)+rect(-19,-13,15,12,'#354d58',1)+rect(8,-16,13,10,'#465b63',1)+container(23,6,'#b48160')+truck(-23,7),
 railYard:()=>line(-32,-7,28,14,'#5d6668',5)+line(-32,-7,28,14,'#c5c6b6',1)+container(-5,7,'#969ab8')+container(15,13,'#b8a7c3')+facade(-8,-9,17,14,9,'#a8aeb9',3,1)+crane(6,-6),
 truckHub:()=>polygon('-34,0 0,-16 34,0 0,17','#596a71')+line(-29,0,0,14,'#e1cfa0',1)+facade(-11,-7,17,13,8,'#cfbda3',3,1)+truck(-17,5,'#b0a7c2')+truck(9,8,'#c98565')+lamp(28,1),
 customs:()=>facade(0,-2,24,22,11,'#91b1c8',5,2)+box(-23,4,6,8,4,'#c7c8bb')+line(-17,4,-3,10,'#e5b775',2)+truck(16,6)+stairs(0,7),
 heliport:()=>polygon('-31,-2 0,-18 31,-2 0,14','#63747c')+polygon('-23,-2 0,-13 23,-2 0,9','#87979b')+line(-7,-5,-7,2,'#e6e5d6',2)+line(7,-5,7,2,'#e6e5d6',2)+line(-7,-1,7,-1,'#e6e5d6',2)+facade(-19,-6,9,15,5,'#b3c4ca',2,1)+polygon('2,-12 19,-17 23,-12 10,-8','#e3e5e0')+line(11,-15,11,-22,'#647b87',1)+line(-2,-22,24,-22,'#dce4e4',2),
 innovation:()=>facade(-14,0,14,29,8,'#a5b1d6',3,3)+facade(14,-4,13,38,8,'#bec9e2',3,4)+box(0,4,10,12,5,'#b7d1d6')+roofUnit(14,-57)+tree(-26,6),
 electronics:()=>facade(0,0,25,24,11,'#93b7b2',5,2)+roofUnit(-12,-43)+roofUnit(12,-44)+line(-16,-32,-5,-35,'#c3dad5',2)+box(24,5,6,8,3,'#97aeb6'),
 headquarters:()=>facade(-7,1,18,42,10,'#9fb6cf',4,5)+facade(19,-4,10,28,6,'#c4cbd2',2,3)+box(-2,6,13,9,7,'#aabdc8')+tree(-26,4)+stairs(0,9),
 library:()=>facade(0,0,24,24,11,'#bfb1c5',4,3)+polygon('-24,-35 0,-51 24,-35 0,-24','#d8cbd3')+rect(-3,-13,8,12,'#6e8998',1)+stairs(0,8)+tree(26,3),
 hospital:()=>facade(-13,0,17,31,9,'#d7c6c2',4,4)+facade(13,-6,15,42,9,'#e2d4d0',3,5)+box(3,6,13,12,7,'#b1cdd4')+rect(9,-41,10,10,'#ebe6dd',1)+rect(13,-40,2,8,'#c46c68')+rect(10,-37,8,2,'#c46c68')+truck(25,7,'#e4ded1'),
 apartments:()=>facade(-15,0,13,39,8,'#d2b795',3,4)+facade(14,-4,13,49,8,'#bfa58e',3,5)+tree(-26,5)+tree(24,5)+stairs(0,7),
 marketHall:()=>box(0,0,27,15,11,'#cbaa86')+polygon('-27,-26 -18,-38 18,-38 27,-26 0,-15','#d7b58d')+rect(-22,-12,44,5,'#a66e54')+rect(-20,-7,9,8,'#5d7b7f')+rect(12,-7,9,8,'#5d7b7f')+truck(25,7)+stairs(0,8),
 civic:()=>facade(0,0,25,25,12,'#b6bfc1',5,2)+polygon('-23,-37 0,-50 23,-37 0,-25','#d3d5d0')+line(0,-50,0,-64,'#c5d3d8',1.5)+polygon('0,-64 13,-60 0,-55','#7297b8')+stairs(0,8)+tree(-26,6)+tree(26,6),
 sports:()=>polygon('-32,0 0,-17 32,0 0,17','#638e67')+polygon('-23,0 0,-12 23,0 0,12','#84aa73')+line(-22,0,22,0,'#e0e5c7',.8)+circle(0,0,4,'#b3caa1')+box(-19,-4,9,7,5,'#c1b7a3')+box(19,-4,9,7,5,'#c1b7a3')+lamp(-30,4)+lamp(28,5),
 city:()=>box(-15,-1,12,28,7,'#b1c9d8')+box(12,-3,14,40,8,'#90adca')+box(0,5,12,17,7,'#cbb899')+rect(7,-32,7,5,'#d1e5f1')
});
const detailModels=Object.freeze({
 mine:()=>polygon('-29,3 -22,-3 -15,0 -10,7','#b39b77')+line(-26,-6,-2,5,'#4e4b40',1)+rect(13,-11,5,4,'#a7c7d0')+circle(18,0,3,'#283943')+circle(25,2,3,'#283943'),
 plant:()=>windowRow(-21,-20,2)+roofVent(-11,-37)+line(10,-12,24,-15,'#c3d6d5',2)+rect(-19,-8,6,6,'#345e60'),
 cert:()=>windowRow(-17,-14,3)+roofVent(12,-36)+line(-20,-2,18,-2,'#d7cde9',1),
 factory:()=>windowRow(-21,-18,3)+rect(9,-15,12,10,'#304958',1)+line(-23,-5,20,-5,'#b3bde0',1),
 depot:()=>container(-22,5,'#b88661')+line(-4,7,24,7,'#e5d4a9',1)+windowRow(-23,-20,2),
 reactor:()=>stationFine('classic'),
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
const refinements18=Object.freeze({
mine:()=>truck(23,6,'#cda765')+line(-27,-2,-8,7,'#403e39',1.2)+line(-24,-5,-5,4,'#403e39',1.2)+polygon('-25,4 -20,0 -14,4 -18,7','#c2ad8d'),
plant:()=>silo(24,-2,20,5,'#a8b8b2')+roofUnit(-13,-39)+stairs(-7,8),
cert:()=>facade(-9,-1,12,18,6,'#b1a6d8',2,2)+stairs(4,8)+lamp(27,3),
factory:()=>roofUnit(-14,-38)+truck(-24,7)+container(24,6,'#a0a9be'),
depot:()=>truck(-20,6)+container(21,8,'#b98c65')+lamp(28,0),
reactor:()=>'',
waste:()=>box(22,4,7,6,3,'#b1a28e')+line(-24,7,24,7,'#d2c49f',1.5)+lamp(-29,4),
lab:()=>facade(-10,-1,13,20,7,'#a9a9d8',3,2)+stairs(4,8)+tree(27,3),
solar:()=>panel(-23,3)+roofUnit(27,0)+line(-28,9,26,10,'#b8c9cd',1),
wind:()=>box(-21,5,6,5,4,'#bac9cc')+lamp(25,5)+line(-24,8,24,8,'#b8c6c9',1),
battery:()=>box(0,6,7,5,4,'#a2b8a6')+line(-26,9,27,9,'#c7d4bd',1)+lamp(26,4),
recycle:()=>truck(-22,8,'#8eaa8e')+container(24,9,'#b1a482')+lamp(-29,4),
campus:()=>facade(-14,0,13,22,7,'#a99bd7',3,3)+stairs(2,8)+tree(27,7),
weather:()=>box(13,6,6,5,3,'#afc9d0')+line(22,3,22,-18,'#b9ced4',1.5)+circle(22,-18,3,'#d6e0df'),
office:()=>facade(0,0,18,38,9,'#a9c5d6',3,5)+stairs(0,7)+tree(-25,5),
park:()=>lamp(-25,3)+lamp(25,4)+rect(8,7,9,2,'#d1bc94',1)+tree(-3,-4),
terminal:()=>crane(-8,-4)+truck(-25,8,'#d5af75')+container(25,11,'#c19c78'),
clinic:()=>facade(-9,0,15,24,8,'#e0c5c6',3,3)+stairs(2,8)+lamp(27,4),
housing:()=>facade(-14,0,13,24,8,'#dac3a3',3,3)+stairs(5,8)+tree(27,5),
computing:()=>facade(-10,0,15,23,9,'#8eafd2',3,2)+roofUnit(11,-45)+stairs(0,7),
waterworks:()=>silo(-22,5,16,5,'#95bcc6')+line(-27,8,25,8,'#c4d7da',1)+lamp(29,3),
workshop:()=>truck(-18,8,'#bba181')+roofUnit(14,-34)+lamp(27,5),
port:()=>container(-22,4,'#a4a6b9')+crane(8,-2)+truck(22,11,'#cbb794'),
airport:()=>lamp(-28,6)+lamp(28,5)+line(-30,5,30,11,'#d7ddd7',1)+box(-21,3,6,6,3,'#b1c5cd'),
mall:()=>facade(-12,1,14,17,8,'#d6b895',3,2)+stairs(0,9)+lamp(27,6),
robotics:()=>facade(-10,0,14,24,8,'#abaad8',3,3)+roofUnit(12,-44)+stairs(4,8),
academy:()=>facade(-12,0,15,23,9,'#a8bda2',3,3)+stairs(0,8)+lamp(27,4),
telecom:()=>facade(-10,1,18,19,10,'#8eacc8',4,2)+roofUnit(-13,-37)+lamp(26,5),
city:()=>facade(-15,-1,12,28,7,'#b1c9d8',3,4)+facade(12,-3,14,40,8,'#90adca',3,5)+tree(27,7)+lamp(-27,6),
quarry:()=>polygon('-30,4 -25,0 -20,4 -23,8','#cbb595')+line(-14,-2,6,6,'#d2b991',1)+truck(-18,7,'#bb945f'),
assembly:()=>roofUnit(-11,-41)+roofUnit(12,-41)+container(24,10,'#8cabb7')+line(-27,8,27,8,'#d4cbae',1),
foundry:()=>silo(-21,-5,27,5,'#9c9b95')+roofUnit(4,-42)+lamp(28,4),
materials:()=>roofUnit(-11,-44)+container(23,7,'#9fbaad')+lamp(-27,3),
solarField:()=>line(-29,11,30,11,'#bac8c5',1)+box(-29,4,4,5,3,'#a0adb0')+lamp(29,3),
windField:()=>line(-28,11,29,11,'#b7c8cd',1)+stairs(-1,9)+lamp(-29,4),
substation:()=>line(-27,7,-27,-7,'#b9c9c4',1)+line(28,7,28,-7,'#b9c9c4',1)+line(-27,-7,28,-7,'#b9c9c4',.8)+lamp(28,5),
energyControl:()=>roofUnit(16,-52)+tree(-29,5)+lamp(27,3),
warehouse:()=>container(-27,4,'#c5a175')+roofUnit(-12,-34)+lamp(29,4),
railYard:()=>line(-31,-3,26,18,'#c5c6b6',1)+truck(-23,5)+lamp(29,7),
truckHub:()=>line(-3,6,9,0,'#e1cfa0',1)+line(12,11,24,5,'#e1cfa0',1)+roofUnit(-10,-30),
customs:()=>line(-24,10,25,10,'#d8c7a6',1)+roofUnit(-12,-41)+lamp(28,5),
heliport:()=>circle(-28,0,1.5,'#e9d9a1')+circle(28,0,1.5,'#e9d9a1')+roofUnit(-19,-29),
innovation:()=>tree(27,6)+lamp(-29,4)+stairs(0,9),
electronics:()=>roofUnit(0,-46)+stairs(0,7)+lamp(29,3),
headquarters:()=>roofUnit(-7,-62)+tree(28,6)+lamp(-27,6),
library:()=>rect(-23,5,8,2,'#b9a489',1)+lamp(27,6)+tree(-27,6),
hospital:()=>roofUnit(-13,-53)+roofUnit(13,-62)+lamp(-29,6),
apartments:()=>rect(-20,7,8,2,'#b9a489',1)+lamp(0,7)+roofUnit(14,-70),
marketHall:()=>rect(-23,-4,10,4,'#e4c78c',1)+rect(13,-4,10,4,'#a4c4a0',1)+lamp(-29,5),
civic:()=>roofUnit(-12,-44)+rect(-15,8,8,2,'#c5b394',1)+lamp(28,6),
sports:()=>line(-23,0,0,-12,'#d5dec1',.8)+line(0,-12,23,0,'#d5dec1',.8)+rect(-4,10,8,2,'#c2af90',1)
});
const artCache=new Map();
const stationThemes=Object.freeze(['classic','coastal','civic','modern']);
function stationExterior(theme,detail){
 let out='';
 // Stylized, imaginary public-facing architecture. Not engineering drawings.
 const dome=(x,y,w,h,c)=>'<path d="M'+(x-w)+' '+y+' Q'+(x-w)+' '+(y-h)+' '+x+' '+(y-h)+' Q'+(x+w)+' '+(y-h)+' '+(x+w)+' '+y+' Z" fill="'+c+'"/>'+line(x-w*.7,y-2,x-w*.45,y-h*.65,shade(c,1.18),.9);
 if(theme==='coastal'){
  out=polygon('-34,0 0,-17 34,0 0,17','#8fa7af')+polygon('-34,0 -10,12 0,17 14,10','#77a9c1')+box(-8,-2,19,21,10,'#b8cbd0')+dome(-8,-30,15,19,'#d7e1df')+facade(17,2,12,17,6,'#89b7c9',3,2)+stairs(16,10);
 }else if(theme==='civic'){
  out=polygon('-34,0 0,-17 34,0 0,17','#7b9b78')+box(-10,-5,18,24,10,'#b8b4a7')+dome(-10,-38,15,20,'#ded2ba')+facade(13,3,15,24,8,'#a8c0ca',3,3)+tree(-28,5)+tree(27,7)+stairs(8,10);
 }else if(theme==='modern'){
  out=box(-7,-3,19,29,10,'#9caec9')+polygon('-26,-42 -7,-59 12,-42 -7,-31','#c2d7e0')+facade(15,1,13,35,8,'#9abcc9',3,4)+roofUnit(15,-53)+stairs(3,10);
 }else{
  out=box(-8,-4,19,24,10,'#aabdbd')+dome(-8,-37,16,24,'#c9dddc')+facade(14,3,15,19,9,'#94b7bf',4,2)+polygon('-26,-12 -8,-20 8,-12 -9,-4','#c4d2cb')+stairs(4,10);
 }
 return out+(detail?stationFine(theme):'');
}
function stationFine(theme){
 let accent=theme==='coastal'?'#86b4cd':theme==='civic'?'#c6af82':theme==='modern'?'#aab8e2':'#82c4c0';
 let out=lamp(-29,4)+lamp(28,6)+rect(-15,8,7,2,'#bdb39d',1)+rect(8,9,8,2,'#bdb39d',1)+line(-27,10,26,10,'#d4d9d4',.8)+rect(-4,-8,8,4,accent,1)+line(-2,-6,2,-6,'#e1ece7',.65);
 if(theme==='coastal')out+=line(-31,5,-19,10,'#b8d7e2',.7)+line(-24,10,-16,13,'#b8d7e2',.7)+roofUnit(17,-32);
 else if(theme==='civic')out+=tree(-21,6)+rect(17,6,8,2,'#d4b68b',1)+roofUnit(13,-43);
 else if(theme==='modern')out+=line(-21,-37,-8,-47,'#d6e5ec',1)+line(-5,-48,5,-39,'#d6e5ec',1)+roofUnit(-8,-60);
 else out+=line(-23,-35,-16,-48,'#dce9e7',.7)+roofUnit(16,-36)+tree(-25,6);
 return out;
}
function artwork(kind,detail){
 if(!Object.hasOwn(models,kind))return '';
 detail=detail===true;
 let key=kind+':'+Number(detail);
 if(!artCache.has(key))artCache.set(key,models[kind]()+(detail?(detailModels[kind]?.()||'')+refinements18[kind]():''));
 return artCache.get(key);
}
// Finite cache: at most 51 x 2 detail levels x 3 illumination modes.
const illuminationCache=new Map();
const glazingColors=new Set(['#a8d7e3','#9dcbd6','#a5e0e3','#9bdee3','#a5e0e3','#a5e0e3','#9adbe7','#badce6','#b6eced','#b0dce5','#a8e1e4','#a5dce1']);
function nightColor(c){return '#'+[1,3,5].map((i,j)=>Math.round(parseInt(c.slice(i,i+2),16)*[.48,.57,.72][j]).toString(16).padStart(2,'0')).join('')}
function illuminatedArt(kind,detail,mode,theme='classic'){
 if(!Object.hasOwn(models,kind))return '';
 let state=mode==='night'?'night':mode==='dark'?'dark':'day',hi=detail===true;
 let variant=kind==='reactor'&&stationThemes.includes(theme)?theme:'classic';
 const source=()=>kind==='reactor'&&variant!=='classic'?stationExterior(variant,hi):artwork(kind,hi);
 if(state==='day'&&variant==='classic')return source();
 let key=kind+':'+Number(hi)+':'+state+':'+variant;
 if(!illuminationCache.has(key)){
  let lit=state==='night';
  let art=state==='day'?source():source().replace(/<(?:path|polygon|rect|circle|ellipse)\b[^>]*>/g,tag=>{
    let glazing=tag.includes('data-glazing="true"');
    return tag.replace(/(fill|stroke)="(#[0-9a-f]{6})"/gi,(all,attr,c)=>attr+'="'+(attr==='fill'&&lit&&(glazing||glazingColors.has(c.toLowerCase()))?'#f6d69a':nightColor(c))+'"');
  });
  illuminationCache.set(key,art);
 }
 return illuminationCache.get(key);
}
function materialTexture(kind){
 const glass=['city','office','computing','telecom','clinic','mall','academy','cert','lab','campus','innovation','electronics','headquarters','library','hospital','apartments','civic','energyControl'].includes(kind);
 const metal=['mine','factory','depot','terminal','port','airport','workshop','battery','robotics','plant','waterworks','recycle','waste','solar','wind','weather','assembly','foundry','materials','solarField','windField','substation','warehouse','railYard','truckHub','heliport'].includes(kind);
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
function siteSurface(kind,night){
 const green=['park','sports','housing','apartments','academy','campus','library','civic','clinic','hospital','city'].includes(kind);
 const dirt=['mine','quarry'].includes(kind);
 const water=['port','waterworks'].includes(kind);
 let c=green?'#75946d':dirt?'#ac9475':water?'#71909a':'#87949a',edge=green?'#b8c5a1':dirt?'#cfba95':'#c3cdd0';
 if(night){c=nightColor(c);edge=nightColor(edge)}
 let out=polygon('-34,0 0,-17 34,0 0,17',shade(c,.7))+polygon('-31,0 0,-15 31,0 0,15',c)+line(-31,0,0,15,edge,.8)+line(0,15,31,0,edge,.8);
 if(green)out+=polygon('-30,1 -20,-4 -11,0 -21,5',shade(c,1.12))+polygon('15,4 23,0 30,3 22,7',shade(c,1.12));
 else if(!dirt)out+=line(-23,5,-12,10,edge,.7)+line(12,10,23,5,edge,.7);
 return '<g data-site="true">'+out+'</g>';
}
function damageDetail(kind,status){
 let out='';
 if(status==='construction'){
  out=line(-29,4,-29,-29,'#d7ad70',1.8)+line(-13,10,-13,-23,'#d7ad70',1.8)+line(-29,-29,-13,-23,'#e6c58e',1.5)+line(-29,-18,-13,-12,'#e6c58e',1.5)+line(-29,-7,-13,-1,'#e6c58e',1.5)+line(-29,-18,-13,-23,'#d7ad70',1)+line(-29,-7,-13,-12,'#d7ad70',1)+line(-29,4,-13,-1,'#d7ad70',1)+rect(17,5,11,4,'#bda17b',1)+line(19,5,19,9,'#806c52',.8)+line(23,5,23,9,'#806c52',.8);
 }else if(status==='repair'||status==='critical'){
  out=truck(-19,8,'#d9aa62')+line(7,8,26,-1,'#e7bd72',1.5);
  for(let i=0;i<3;i++){let x=10+i*6,y=6-i*2.5;out+=polygon((x-2)+','+y+' '+x+','+(y-4)+' '+(x+2)+','+y,'#e39b54')}
  if(status==='critical')out+=line(23,-15,19,-9,'#693b3b',1.4)+line(19,-9,24,-6,'#693b3b',1.4)+line(24,-6,20,1,'#693b3b',1.4)+circle(25,-27,6,'#d75f54')+circle(25,-27,2,'#ffe0b9');
 }else if(status==='paused')out=rect(-7,1,14,9,'#374c58',2)+rect(-3,3,2,5,'#e4d8b5')+rect(1,3,2,5,'#e4d8b5');
 return '<g data-condition-art="'+status+'">'+out+'</g>';
}
function lightShadow(night,phase,level){
 let p=Number.isInteger(phase)?((phase%4)+4)%4:0,dx=night?3:[-12,-5,9,16][p],dy=night?4:[10,5,6,12][p];
 return '<ellipse cx="'+dx+'" cy="'+dy+'" rx="'+(22+level*4+(night?0:p*2))+'" ry="9" fill="#15262e" opacity="'+(night?.17:.24)+'"/>'+polygon((-18+dx)+','+(dy-4)+' '+(16+dx)+','+(dy-4)+' '+(25+dx)+','+(dy+3)+' '+(-9+dx)+','+(dy+7),'#172b31');
}
function sprite(kind,x,y,options={}){
 if(!Object.hasOwn(models,kind)||!Number.isFinite(x)||!Number.isFinite(y))return '';
 let level=Math.max(1,Math.min(3,Number.isInteger(options.level)?options.level:1)),scale=[1,1.04,1.08][level-1];
 let detail=options.detail!==false,night=options.night===true,modules=Array.isArray(options.modules)?options.modules:[];
 let shadow=detail?lightShadow(night,options.phase,level):'';
 let base=detail?siteSurface(kind,night):'';
 let extension=level>=2?box(-24,7,6,6,4,'#a1bcc2'):'';
 if(level>=3)extension+=box(24,7,6,8,4,'#c6af82')+line(-24,9,24,9,'#e2cb93',1);
 let attachments=detail?(modules.includes('garden')?tree(-27,4):'')+(modules.includes('office')?box(22,3,7,10,4,'#8fb9d5'):'')+(modules.includes('service')?container(-20,5,'#bdad85'):''):'';
 let lighting=night&&!options.disabled&&!options.construction&&!(options.condition<20)?'<g opacity=".55">'+polygon('-29,7 -16,2 -7,10 -20,15','#d8b879')+polygon('13,6 23,1 33,6 23,12','#d8b879')+'</g>'+circle(-12,-11,2,'#ffe6a1')+circle(12,-11,2,'#ffe6a1'):'';
 let decoration=detail&&['factory','plant','depot','lab','office','terminal','computing','workshop','cert'].includes(kind)?roofVent(0,-29):'';
 let status=options.construction?'construction':options.condition<20?'critical':options.disabled?'paused':options.condition<35?'repair':'active';
 let marker=options.construction?line(-29,-4,27,3,'#f1cb83',3)+line(-20,3,-20,-38,'#dcb16f',3)+line(-20,-38,20,-38,'#dcb16f',3)+line(17,-38,17,-22,'#e6d3a9',1)+line(-20,-28,-10,-20,'#f1cb83',1)+line(-20,-16,-10,-8,'#f1cb83',1):options.condition<20?circle(21,-26,5,'#da5852')+line(18,-29,24,-23,'#ffe3bd',1):options.disabled?rect(-6,-8,12,8,'#c7af86',2):options.condition<35?circle(21,-26,4,'#ef956f'):'';
 return '<g class="building model-2d" data-model="'+kind+'" data-status="'+status+'" pointer-events="none" transform="translate('+x+' '+y+') scale('+scale+')" opacity="'+(options.disabled?.68:1)+'">'+shadow+base+illuminatedArt(kind,detail,night?(options.disabled||options.construction||options.condition<20?'dark':'night'):'day',options.theme)+decoration+extension+attachments+lighting+(detail?materialTexture(kind):'')+(detail&&options.animate===true&&!options.disabled&&!options.construction&&!(options.condition<20)?machinery(kind):kind==='wind'?rotor(false):'')+marker+(detail?damageDetail(kind,status):'')+'</g>';
}
function thumbnail(kind){return '<svg viewBox="-42 -84 84 108" width="64" height="64" aria-hidden="true">'+sprite(kind,0,0,{detail:false})+'</svg>'}
function preview(kind,options={}){return '<svg viewBox="-46 -92 92 116" width="100%" height="240" role="img" aria-label="Modelo de instalación">'+sprite(kind,0,0,options)+'</svg>'}
function terrain(kind,x,y,variant=0,options={}){
 if(!Number.isFinite(x)||!Number.isFinite(y))return '';
 let v=Number.isInteger(variant)?Math.abs(variant)%3:0,hi=options.detail!==false,night=options.night===true;
 let shape=kind==='water'?line(-17,-3,-5,-9,'#70a6be',1)+line(3,5,15,-1,'#70a6be',1):kind==='hill'?polygon('-28,4 -18,-8 -8,4','#a0956a')+polygon('12,3 22,-9 31,3','#a0956a'):kind==='land'?(v===0?tree(-23,1):v===1?circle(-24,0,3,'#9cc18a')+circle(21,2,3,'#9cc18a'):line(-23,2,-20,-4,'#a6c38a',2)+line(22,4,25,-2,'#a6c38a',2)):'';
 if(hi){
  if(kind==='water'){for(let j=0;j<4;j++){let px=-25+j*13,py=(j%2)*5-3;shape+=line(px,py,px+9,py-3,'#92c4d2',.7)+line(px+2,py+4,px+7,py+2,'#3b83a6',.7)}}
  else if(kind==='hill'||kind==='rock'){shape+=polygon('-29,5 -24,-2 -15,2 -20,7','#746f60')+polygon('-24,-2 -20,-8 -12,-3 -15,2','#b0aa8c')+polygon('13,6 18,-2 26,1 23,9','#7e8174')+line(18,-2,22,-6,'#c2b9a1',.9)}
  else if(kind==='land'){for(let j=0;j<6;j++){let px=(j%3)*15-18,py=Math.floor(j/3)*8-3;shape+=line(px,py,px-2,py-3,'#719a68',.9)+line(px,py,px+2,py-4,'#9fb781',.9)}if(v===2)shape+=circle(19,1,3,'#58875c')+circle(17,-1,2.4,'#8eaf76');}
 }
 if(night)shape=shape.replace(/(fill|stroke)="(#[0-9a-f]{6})"/gi,(_,attr,c)=>attr+'="'+nightColor(c)+'"');
 return '<g pointer-events="none" transform="translate('+x+' '+y+')" opacity=".65">'+shape+'</g>';
}
function vehicle(kind){
 if(kind==='sea')return polygon('-19,1 -11,-7 13,-7 20,-1 12,7 -12,7','#244a68')+polygon('-16,-1 -10,-5 12,-5 17,-1 10,3 -11,3','#638a9f')+rect(-11,-9,10,7,'#c0d0d5',1)+rect(-9,-12,6,3,'#8baebb',1)+rect(-8,-8,3,2,'#466575')+rect(1,-5,6,4,'#c39264',1)+rect(8,-5,6,4,'#a6b0bd',1)+line(0,-5,0,-12,'#d4cfc1',1)+line(0,-12,6,-12,'#d4cfc1',1)+circle(-13,2,1.3,'#e5cda0')+line(-16,7,-24,8,'#94c2d4',.75);
 if(kind==='air')return polygon('-18,0 -12,-3 1,-4 8,-15 12,-15 9,-4 22,-1 24,1 20,3 9,4 12,14 8,14 1,4 -12,3 -18,2','#c9dce6')+polygon('-13,-2 19,-1 22,1 -12,1','#e9eff1')+polygon('-17,0 -12,-8 -8,-8 -10,0','#7e9cad')+rect(16,-1,4,2,'#4e7085',1)+line(-7,1,13,1,'#7395a9',.7)+circle(9,-9,1.2,'#e19a83')+circle(9,10,1.2,'#82c8a9');
 if(kind==='rail')return rect(-17,-5,11,10,'#a6a6c0',2)+rect(-4,-5,12,10,'#c3a9d8',2)+rect(10,-6,9,11,'#98a9c1',2)+line(-6,0,-4,0,'#243742',2)+line(8,0,10,0,'#243742',2)+rect(14,-4,3,4,'#5d8195',1)+line(-14,-3,-9,-3,'#d5dbe2',.8)+line(-1,-3,5,-3,'#e1d2e7',.8)+circle(-14,5,2,'#14242b')+circle(-8,5,2,'#14242b')+circle(1,5,2,'#14242b')+circle(15,5,2,'#14242b');
 if(kind==='road')return rect(-13,-6,14,10,'#b28b60',2)+rect(-12,-7,12,3,'#ebc48e',1)+rect(2,-5,9,9,'#f1d2a4',2)+rect(5,-4,4,4,'#5d8195',1)+line(-11,-2,-1,-2,'#e6be8b',.65)+circle(-10,5,2.4,'#14242b')+circle(-3,5,2.4,'#14242b')+circle(7,5,2.4,'#14242b')+circle(10,1,1,'#fff0c4');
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
const api={stationThemes,sprite,thumbnail,preview,artwork,illuminatedArt,siteSurface,damageDetail,materialTexture,lightShadow,machinery,terrain,vehicle,weatherOverlay,routePosition,kinds:Object.freeze(Object.keys(models))};
if(typeof module!=='undefined')module.exports=api;else root.GridModels2D=api;
})(globalThis);

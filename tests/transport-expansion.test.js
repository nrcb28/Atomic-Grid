const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
function unlock(s){for(const k of Object.keys(E.TECH)){if(E.techReady(s,k)){s.research=1000;assert.equal(E.act(s,{type:'research',key:k}),null);}}}
function setup(){
 let s=E.create(42,'sandbox');unlock(s);
 let coast=s.tiles.findIndex((t,i)=>E.coastal(s,i)&&!s.cities.some(c=>c.tile===i)&&![22,23,24,32].includes(i));
 assert.ok(coast>=0);
 assert.equal(E.act(s,{type:'build',kind:'port',tile:coast}),null);
 for(const [kind,tile] of [['mine',22],['airport',23],['mall',24],['robotics',32]])assert.equal(E.act(s,{type:'build',kind,tile}),null);
 for(let i=0;i<5;i++)s=E.transaction(s,d=>E.tick(d)).state;
 return s;
}
test('port placement, transport quotes and inventory limits',()=>{
 let s=E.create(42,'sandbox');unlock(s);let i=s.tiles.findIndex((t,i)=>t.terrain!=='water'&&!E.coastal(s,i)&&!s.cities.some(c=>c.tile===i));
 let before=E.save(s);assert.ok(E.act(s,{type:'build',kind:'port',tile:i}));assert.equal(E.save(s),before);
 s=setup();let sea=E.exportQuote(s,'north','sea',5),air=E.exportQuote(s,'north','air',5);
 assert.ok(sea.available&&air.available);assert.ok(sea.days>air.days&&sea.fee<air.fee);assert.equal(E.exportQuote(s,'north','air',31),null);
 before=E.save(s);assert.ok(E.act(s,{type:'international',region:'north',good:'fuel',transport:'air',amount:1}));assert.equal(E.save(s),before);
});
test('both export types deliver, preserve balances and survive saves',()=>{
 let s=setup(),start=s.world.exports;
 for(const transport of ['sea','air'])assert.equal(E.act(s,{type:'international',region:'north',good:'ore',amount:5,transport}),null);
 s=E.load(E.save(s));assert.equal(s.shipments.length,2);
 for(let i=0;i<6;i++)s=E.transaction(s,d=>E.tick(d)).state;
 assert.equal(s.world.exports,start+2);assert.equal(s.world.exportUnits,10);assert.ok(E.validate(s));
});
test('reject forged transport mode and excessive air load',()=>{
 let s=setup();assert.equal(E.act(s,{type:'international',region:'north',good:'ore',amount:5,transport:'air'}),null);
 let copy=E.load(E.save(s));copy.shipments[0].transport='unknown';assert.equal(E.validate(copy),false);
 copy=E.load(E.save(s));copy.shipments[0].amount=31;assert.equal(E.validate(copy),false);
});
test('weather overlays are bounded deterministic and disabled in eco mode',()=>{
 assert.equal(M.weatherOverlay('Despejado',1), '');assert.equal(M.weatherOverlay('Lluvia',1,false),'');
 assert.equal(M.weatherOverlay('Tormenta',1),M.weatherOverlay('Tormenta',1));
 assert.equal((M.weatherOverlay('Tormenta',1).match(/<path/g)||[]).length,36);
 assert.equal(M.kinds.length,27);
});

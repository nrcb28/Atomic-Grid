const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
function unlock(s,key){s.research=1000;assert.equal(E.act(s,{type:'research',key}),null);assert.ok(E.validate(s));}
test('each installation has its own vector sprite and city is covered',()=>{
 assert.equal(Object.keys(E.C).length,16);assert.equal(M.kinds.length,17);
 const shapes=new Set(Object.keys(E.C).map(k=>M.sprite(k,0,0).replace(/data-model="[^"]+"/,'')));
 assert.equal(shapes.size,16);
 for(const k of Object.keys(E.C)){assert.ok(M.sprite(k,1,2).includes('data-model="'+k+'"'));assert.ok(M.thumbnail(k).includes('<svg'));}
 assert.equal(M.sprite('<script>',0,0),'');assert.equal(M.sprite('mine',Infinity,0),'');
});
test('research prerequisites and locked buildings refuse without mutation',()=>{
 let s=E.create(42,'sandbox');s.research=1000;let before=E.save(s);
 assert.ok(E.act(s,{type:'research',key:'academic'}));assert.ok(E.act(s,{type:'build',kind:'campus',tile:23}));assert.equal(E.save(s),before);
 unlock(s,'dataAnalysis');unlock(s,'academic');assert.equal(E.act(s,{type:'build',kind:'campus',tile:23}),null);
 let invalid=E.load(E.save(s));invalid.tech=invalid.tech.filter(k=>k!=='dataAnalysis');assert.equal(E.validate(invalid),false);
});
test('four new buildings work and save without schema changes',()=>{
 let s=E.create(42,'sandbox');
 for(const k of ['dataAnalysis','academic','renewables','climate','digitalOffice','greenDesign','training','wellbeingInfrastructure'])unlock(s,k);
 s.research=0;
 for(const [kind,tile] of [['campus',23],['weather',24],['office',32],['park',33]])assert.equal(E.act(s,{type:'build',kind,tile}),null);
 let before=s.revenue;for(let i=0;i<5;i++)s=E.transaction(s,d=>E.tick(d)).state;
 assert.ok(s.research>=8);assert.ok(s.revenue>before);assert.ok(s.management.morale>=79);assert.ok(E.validate(E.load(E.save(s))));
});
test('research effects have exact general logistics and land discounts',()=>{
 let s=E.create(42,'sandbox');assert.equal(E.shipmentFee(s,10),200);assert.equal(E.restorationRate(s),18);
 unlock(s,'market');unlock(s,'logisticsPlan');unlock(s,'greenDesign');assert.equal(E.shipmentFee(s,10),160);assert.equal(E.restorationRate(s),14);
});

test('route display uses full route progress, not the visible segment list',()=>{
 let track=[0,1,2,3,4];assert.deepEqual(M.routePosition(track,0,8,3),{a:1,b:2,fraction:.5});assert.deepEqual(M.routePosition(track,0,8,8),{a:3,b:4,fraction:1});assert.equal(M.routePosition(track,2,2,2),null);assert.notEqual(M.vehicle('rail'),M.vehicle('road'));assert.notEqual(M.terrain('water',0,0),M.terrain('hill',0,0));
});

const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
test('group finance and subsidiaries maintain balances',()=>{
 let s=E.create(42,'sandbox');
 for(const a of [{type:'groupStart'},{type:'subsidiary',key:'digital'},{type:'insurance',enabled:true},{type:'termLoan',amount:30000}])assert.equal(E.act(s,a),null);
 for(let i=0;i<35;i++)s=E.transaction(s,d=>E.tick(d)).state;
 assert.equal(s.world.group.term,25000);assert.equal(s.world.group.premiums,3150);assert.equal(s.debt,25000);assert.ok(E.validate(E.load(E.save(s))));
});
test('sandbox editor and all-or-nothing building batch',()=>{
 let s=E.scenario(42,600000,20);assert.equal(s.world.size,20);
 let before=E.save(s);assert.ok(E.act(s,{type:'blueprint',kind:'lab',tile:19,amount:2}));assert.equal(E.save(s),before);
 assert.equal(E.act(s,{type:'blueprint',kind:'lab',tile:42,amount:3}),null);assert.equal(s.buildings.length,3);assert.ok(E.validate(s));
});
test('urban growth is deterministic and bounded',()=>{
 let s=E.create(42,'sandbox'),c=s.cities[0],p=E.urbanPopulation(s,c);
 s.world.population=Object.fromEntries(s.cities.map(c=>[c.id,E.urbanPopulation(s,c)]));
 s.cities[0].sold=s.cities[0].demand;s.day=6;
 // Growth is tested on two identical valid snapshots; prior city sales are inputs only.
 let a=E.load(E.save(s)),b=E.load(E.save(s));E.tick(a);E.tick(b);
 assert.equal(E.urbanPopulation(a,a.cities[0]),p+12);assert.deepEqual(a,b);assert.ok(E.validate(a));
});
test('decorative textures and animation are bounded and optional',()=>{
 for(const k of M.kinds){assert.ok(M.materialTexture(k).includes('data-material'));assert.ok(!/NaN|undefined/.test(M.materialTexture(k)));}
 assert.notEqual(M.lightShadow(false,0,1),M.lightShadow(false,3,1));
 assert.ok(M.sprite('wind',0,0,{animate:true}).includes('animateTransform'));
 assert.ok(!M.sprite('wind',0,0,{animate:true,detail:false}).includes('animateTransform'));
});

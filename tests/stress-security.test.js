const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),P=require('../app/src/main/assets/performance.js');
test('2000 deterministic daily transactions with recovery checkpoints',()=>{
 let a=E.create(42,'sandbox');
 let b=E.load(E.save(a));
 for(let day=1;day<=2000;day++){
  E.tick(a);b=E.transaction(b,d=>E.tick(d)).state;
  if(day%100===0){
   const record=P.encode(day,E.save(b));const restored=P.decode(record,E.load);
   assert.ok(restored);b=restored.state;assert.equal(E.save(a),E.save(b));
  }
 }
 assert.equal(b.day,2000);assert.ok(E.validate(b));
});
test('large territory repeatedly survives transaction and save restore',()=>{
 let s=E.create(42,'sandbox');s=E.transaction(s,d=>E.act(d,{type:'expandWorld',size:100})).state;
 for(let i=1;i<=100;i++){
  s=E.transaction(s,d=>E.tick(d)).state;
  if(i%10===0)s=P.decode(P.encode(i,E.save(s)),E.load).state;
 }
 assert.equal(s.tiles.length,10000);assert.equal(s.day,100);assert.ok(E.validate(s));
});

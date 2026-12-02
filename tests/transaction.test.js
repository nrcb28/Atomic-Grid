const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js');
test('successful transactions commit a distinct valid state',()=>{
 let s=E.create(),before=E.save(s);
 let result=E.transaction(s,d=>E.act(d,{type:'build',kind:'mine',tile:22}));
 assert.equal(result.error,null);assert.notEqual(result.state,s);assert.equal(E.save(s),before);
 assert.equal(result.state.buildings.length,1);assert.ok(E.validate(result.state));
});
test('refused or throwing transactions preserve the original',()=>{
 let s=E.create(),before=E.save(s);
 let result=E.transaction(s,d=>{d.cash=0;return 'Rejected'});
 assert.equal(result.state,s);assert.equal(result.error,'Rejected');
 assert.throws(()=>E.transaction(s,d=>{d.cash=0;throw Error('Failure')}));
 assert.throws(()=>E.transaction(s,d=>{d.cash=0}));
 assert.equal(E.save(s),before);
});
test('transactional days match direct deterministic simulation',()=>{
 let a=E.create(42),b=E.load(E.save(a));
 E.act(a,{type:'build',kind:'mine',tile:22});E.act(b,{type:'build',kind:'mine',tile:22});
 for(let i=0;i<30;i++){E.tick(a);b=E.transaction(b,d=>E.tick(d)).state}
 assert.deepEqual(a,b);
});
test('counter exhaustion is refused before charging',()=>{
 let s=E.create();s.nextId=1000000000;let before=E.save(s);assert.ok(E.act(s,{type:'build',kind:'mine',tile:22}));assert.equal(E.save(s),before);
});
test('large territory transaction still preserves tile count',()=>{
 let s=E.create(42,'sandbox');
 s=E.transaction(s,d=>E.act(d,{type:'expandWorld',size:100})).state;
 let t=E.transaction(s,d=>E.tick(d)).state;
 assert.equal(t.tiles.length,10000);assert.equal(t.day,1);assert.equal(s.day,0);assert.ok(E.validate(t));
});

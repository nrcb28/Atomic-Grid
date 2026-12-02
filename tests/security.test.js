const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),P=require('../app/src/main/assets/performance.js');
function rejects(fn){let s=E.create();fn(s);assert.throws(()=>E.load(E.save(s)));}
test('unsafe save counters and amounts rejected',()=>{
 rejects(s=>{s.day=Number.MAX_SAFE_INTEGER});
 rejects(s=>{s.nextId=Number.MAX_SAFE_INTEGER});
 rejects(s=>{s.cash=s.start=1e300});
 rejects(s=>{s.inventory.ore=s.ledger.ore=Number.MAX_SAFE_INTEGER});
 rejects(s=>{s.shipments.push({good:'ore',amount:2,arrival:1,price:1e300})});
});
test('oversized collections and hostile keys rejected',()=>{
 rejects(s=>{s.events=Array.from({length:121},()=>({day:0,msg:'x',type:'info'}))});
 rejects(s=>{s.history=Array.from({length:91},()=>({day:0,cash:0,generated:0,sold:0,price:0,net:0}))});
 rejects(s=>{s.shipments=Array.from({length:2049},()=>({good:'ore',amount:1,arrival:1,price:100}))});
 let raw=E.save(E.create());assert.throws(()=>E.load(raw.slice(0,-1)+',"__proto__":{"bad":true}}'));
 assert.throws(()=>E.load('['.repeat(33)+'0'+']'.repeat(33)));
 assert.throws(()=>E.load(' '.repeat(8*1024*1024+1)));
});
test('save parser accepts escaped quotes and brackets in event text',()=>{
 let s=E.create();s.events[0].msg='Texto " \\ [ ] { }';assert.deepEqual(E.load(E.save(s)),s);
});
test('invalid actions and day exhaustion fail before mutation',()=>{
 let s=E.create(),before=E.save(s);assert.ok(E.act(s,null));assert.ok(E.act(s,[]));assert.equal(E.save(s),before);
 s.day=10000000;before=E.save(s);assert.throws(()=>E.tick(s));assert.equal(E.save(s),before);
});
test('checkpoint counters cannot exceed safe operational limit',()=>{
 let raw=E.save(E.create());assert.throws(()=>P.encode(Number.MAX_SAFE_INTEGER,raw));
 assert.equal(P.decode(JSON.stringify({format:'atomic-checkpoint-1',seq:Number.MAX_SAFE_INTEGER,payload:raw}),E.load),null);
 assert.ok(P.decode(P.encode(P.MAX_SEQUENCE,raw),E.load));
});

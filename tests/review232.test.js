const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),P=require('../app/src/main/assets/performance.js');
test('hostile checkpoint envelopes are refused before loading',()=>{
 let called=0,load=raw=>{called++;return E.load(raw)},raw=P.encode(1,E.save(E.create(42)));
 assert.equal(P.decode('['.repeat(10000)+'0'+']'.repeat(10000),load),null);
 assert.equal(P.decode(JSON.stringify({...JSON.parse(raw),extra:1}),load),null);
 assert.equal(called,0);assert.ok(P.decode(raw,load));assert.equal(called,1);
});
test('malformed dictionary shapes and history are rejected',()=>{
 for(const mutate of [s=>s.world.modules=42,s=>s.expansion.levels=[],s=>s.expansion.charge='x',s=>s.management.restored=42,s=>s.history[0].day=-1]){
  let s=E.create(42,'sandbox');E.tick(s);mutate(s);assert.equal(E.validate(s),false);assert.throws(()=>E.load(E.save(s)));
 }
});
test('bounded list slicing handles 20,000 rows and invalid indexes',()=>{
 let rows=Array.from({length:20000},(_,i)=>i);
 assert.equal(P.pageRows(rows,0).rows.length,30);assert.equal(P.pageRows(rows,Infinity).page,0);assert.equal(P.pageRows(rows,99999).rows.length,20);
 assert.throws(()=>P.pageRows(rows,0,10000));assert.equal(P.pageRows([],0).pages,1);
});

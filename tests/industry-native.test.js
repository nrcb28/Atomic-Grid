const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js');
test('market uses the same fixed-point integer sequence as native',()=>{
 let seed=0,D=2**32;
 for(let i=0;i<100000;i++){
  let rng=seed,draw=()=>rng=(Math.imul(rng,1664525)+1013904223)>>>0;
  let r=draw(),w=r*100<12*D?0:r*100<30*D?1:2;
  let cents=6500+(w===0?1200:0)+Math.floor((draw()*5000+D/2)/D),d=120+Math.floor(draw()*150/D),m=205+Math.floor(draw()*65/D);
  assert.deepEqual(E.marketStep(seed),[rng,w,cents,d,m]);seed=rng;
 }
});
test('native provider preserves full game determinism and invalid provider falls back',()=>{
 let a=E.create(44),b=E.load(E.save(a)),c=E.load(E.save(a)),calls=0;
 for(let i=0;i<100;i++){E.tick(a);E.tick(b,(rng,step)=>{calls++;return [...step]});E.tick(c,()=>[1,2,3,4,5]);}
 assert.equal(calls,100);assert.equal(E.save(a),E.save(b));assert.equal(E.save(a),E.save(c));assert.ok(E.validate(a));
});

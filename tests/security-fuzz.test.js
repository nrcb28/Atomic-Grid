const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),P=require('../app/src/main/assets/performance.js');
test('checksum catches payload and sequence changes and reads old checkpoints',()=>{
 const raw=E.save(E.create()),encoded=P.encode(1,raw),x=JSON.parse(encoded);
 assert.equal(x.format,'atomic-checkpoint-2');
 assert.ok(P.decode(encoded,E.load));
 x.seq=2;assert.equal(P.decode(JSON.stringify(x),E.load),null);
 x.seq=1;x.payload=raw.replace('Empresa fundada','Empresa cambiada');assert.equal(P.decode(JSON.stringify(x),E.load),null);
 assert.ok(P.decode(JSON.stringify({format:'atomic-checkpoint-1',seq:1,payload:raw}),E.load));
});
test('deterministic malformed save fuzz: 2000 mutations',()=>{
 const original=E.save(E.create()),bad=['null','[]','{}','1e999','"x"','[[]]'];
 for(const raw of bad)assert.throws(()=>E.load(raw));
 let rng=987654321;const next=()=>rng=(Math.imul(rng,1664525)+1013904223)>>>0;
 for(let i=0;i<2000;i++){
  const pos=next()%original.length;let raw=original.slice(0,pos)+String.fromCharCode(next()%128)+original.slice(pos+1);
  let s;try{s=E.load(raw)}catch{continue}
  assert.ok(E.validate(s));assert.ok(E.validate(E.load(E.save(s))));
 }
});
test('unreachable shipment prices and contract bonuses rejected',()=>{
 for(const item of [{good:'ore',amount:1,arrival:1,price:9999},{good:'ore',amount:41,arrival:1,price:145,route:'road',city:1},{good:'ore',amount:1,arrival:1,price:110,region:'north'}]){
  let s=E.create();s.shipments.push(item);assert.throws(()=>E.load(E.save(s)));
 }
 let s=E.create();s.contract={target:350,delivered:0,deadline:10,bonus:6001};assert.throws(()=>E.load(E.save(s)));
});
test('path bounds and known shipment price compatibility',()=>{
 let s=E.create();assert.equal(E.path(s,999,999,'road'),null);
 s.shipments.push({good:'ore',amount:5,arrival:3,price:110});assert.ok(E.validate(s));
});

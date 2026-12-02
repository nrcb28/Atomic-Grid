const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
test('all 51 models have actual distinct illuminated geometry',()=>{
 for(const k of M.kinds){let day=M.illuminatedArt(k,true,'day'),night=M.illuminatedArt(k,true,'night'),dark=M.illuminatedArt(k,true,'dark');assert.notEqual(day,night,k);assert.equal(M.illuminatedArt(k,true,'night'),night);assert.ok(night.length<24000,k);assert.ok(!/NaN|undefined|<script/.test(night));assert.ok(M.sprite(k,0,0,{construction:true}).includes('data-condition-art="construction"'));assert.ok(M.sprite(k,0,0,{condition:25}).includes('data-condition-art="repair"'));assert.ok(M.sprite(k,0,0,{condition:10}).includes('data-condition-art="critical"'));assert.ok(dark.length>0);}
 assert.ok(M.illuminatedArt('hospital',true,'night').includes('#f6d69a'));assert.ok(!M.illuminatedArt('hospital',true,'dark').includes('#f6d69a'));assert.equal(M.illuminatedArt('unknown',true,'night'),'');
});
test('batch maintenance is fully quoted, bounded and atomic on rejection',()=>{
 let s=E.create(42,'sandbox');
 for(let tile of [23,24]){assert.equal(E.act(s,{type:'build',kind:'lab',tile}),null);}
 for(let b of s.buildings){b.remaining=0;b.condition=60;}
 let ids=s.buildings.map(b=>b.id),q=E.maintenanceQuote(s,ids);
 assert.deepEqual(q,{total:3600,count:2});let snapshot=E.save(s);
 for(let bad of [[ids[0],ids[0]],[99999],[],Array.from({length:31},(_,i)=>i+1)]){assert.ok(E.act(s,{type:'repairBatch',ids:bad}));assert.equal(E.save(s),snapshot);}
 let before=s.cash;s.cash=0;let zero=E.save(s);assert.ok(E.act(s,{type:'repairBatch',ids}));assert.equal(E.save(s),zero);s.cash=before;
 assert.equal(E.act(s,{type:'repairBatch',ids}),null);assert.equal(s.cash,before-3600);assert.ok(s.buildings.every(b=>b.condition===100));assert.ok(E.validate(E.load(E.save(s))));
});

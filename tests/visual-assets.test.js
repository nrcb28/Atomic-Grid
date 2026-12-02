const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
test('every model has its own detailed art and bounded eco variant',()=>{
 for(const kind of M.kinds){let low=M.artwork(kind,false),high=M.artwork(kind,true);assert.ok(high.startsWith(low));assert.ok(high.length>low.length);assert.ok(high.length<15000);assert.equal(M.artwork(kind,true),high);assert.ok(!/NaN|undefined|<script/.test(high));}
 assert.equal(M.kinds.length,29);
 assert.notEqual(M.vehicle('sea'),M.vehicle('air'));
});
test('new facilities and research work in saved games',()=>{
 let s=E.create(42,'sandbox');
 for(const k of Object.keys(E.TECH))if(E.techReady(s,k)){s.research=1000;assert.equal(E.act(s,{type:'research',key:k}),null);}
 for(const [kind,tile] of [['academy',23],['telecom',24]])assert.equal(E.act(s,{type:'build',kind,tile}),null);
 for(let i=0;i<3;i++)s=E.transaction(s,d=>E.tick(d)).state;
 assert.equal(E.courseCost(s),1800);assert.equal(E.repairCost(s,{condition:80}),765);
 assert.equal(E.act(s,{type:'course'}),null);assert.equal(s.management.training,2);
 for(let i=0;i<2;i++)s=E.transaction(s,d=>E.tick(d)).state;
 assert.equal(s.management.skill,1);assert.ok(E.validate(E.load(E.save(s))));
});
test('asset state classification and legacy tracking',()=>{
 assert.equal(E.assetStatus({condition:19,enabled:true}),'critical');
 assert.equal(E.assetStatus({remaining:2,condition:100,enabled:true}),'construction');
 assert.equal(E.shipmentProgress({day:3},{depart:1,arrival:5}),.5);
 assert.equal(E.shipmentProgress({day:3},{arrival:5}),null);
});

test('critical condition overrides paused marker and unknown artwork is rejected',()=>{assert.equal(M.artwork('unknown',true),'');assert.ok(M.sprite('mine',0,0,{disabled:true,condition:10}).includes('data-status="critical"'));assert.ok(M.sprite('mine',0,0,{disabled:true,condition:10}).includes('#da5852'));});

const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
test('50 distinct buildable installations and one urban model with detailed variants',()=>{
 assert.equal(Object.keys(E.C).length,50);assert.equal(M.kinds.length,51);
 assert.equal(new Set(M.kinds.map(k=>M.artwork(k,true))).size,51);
 for(const k of M.kinds){const hi=M.artwork(k,true),lo=M.artwork(k,false);assert.ok(hi.length>lo.length,k);assert.ok(hi.length<24000,k);assert.ok(!/NaN|undefined|<script/.test(hi),k);
 for(const o of [{condition:100},{condition:30},{condition:10},{construction:true},{disabled:true},{level:3,night:true}])assert.ok(M.preview(k,o).includes('data-model="'+k+'"'));}
});
test('new facilities are research gated and function after save restore',()=>{
 let s=E.scenario(42,1000000,10);
 for(const k of Object.keys(E.TECH)){if(E.techReady(s,k)){s.research=1000;assert.equal(E.act(s,{type:'research',key:k}),null,k);}}
 assert.equal(s.tech.length,Object.keys(E.TECH).length);s.research=1000;
 let base=E.save(s);
 for(const [kind,c] of Object.entries(E.C).filter(([,c])=>c.group)){
 let t=E.load(base);assert.equal(E.act(t,{type:'build',kind,tile:23}),null,kind);
 for(let d=0;d<c.days+1;d++)t=E.transaction(t,x=>E.tick(x)).state;
 assert.ok(E.validate(E.load(E.save(t))),kind);assert.equal(t.buildings[0].remaining,0);
 if(c.daily.research)assert.ok(t.research>1000,kind);
 if(c.daily.income)assert.ok(t.revenue>0,kind);
 if(E.logisticsKind(kind))assert.equal(E.capacity(t),440,kind);
 }
});

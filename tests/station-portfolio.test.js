const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
function action(s,a){let r=E.transaction(s,d=>E.act(d,a));assert.equal(r.error,null,JSON.stringify(a));return r.state}
function advance(s,n){for(let i=0;i<n;i++)s=E.transaction(s,d=>E.tick(d)).state;return s}
function unlock(s,k){if(s.tech.includes(k))return s;for(let p of E.TECH[k].requires||[])s=unlock(s,p);s.research=1000;return action(s,{type:'research',key:k})}
function site(){let s=E.scenario(42,1000000,10);s=unlock(s,'stationArchitecture');s=unlock(s,'stationOutreach');s=action(s,{type:'build',kind:'reactor',tile:23});return advance(s,4)}
test('four original exterior themes are distinct, bounded, and support night and condition variants',()=>{
 let arts=new Set();
 for(let theme of M.stationThemes){let day=M.preview('reactor',{theme}),night=M.preview('reactor',{theme,night:true}),critical=M.preview('reactor',{theme,condition:10});assert.notEqual(day,night);assert.ok(critical.includes('data-status="critical"'));assert.ok(day.length<24000&&!/NaN|undefined|<script/.test(day));arts.add(day);}
 assert.equal(arts.size,4);assert.equal(M.preview('reactor',{theme:'<script>'}),M.preview('reactor',{theme:'classic'}));
});
test('all five institutional programs complete once and survive save restore',()=>{
 let s=site();s=action(s,{type:'stationTheme',id:1,key:'modern'});assert.equal(E.stationTheme(s,1),'modern');
 for(const [key,p] of Object.entries(E.STATION_PROJECTS)){
  let cash=s.cash;s=action(s,{type:'stationProject',id:1,key});assert.equal(s.cash,cash-p.cost);
  let before=E.save(s);assert.ok(E.act(s,{type:'stationProject',id:1,key}));assert.equal(E.save(s),before);
  s=advance(s,p.days-1);assert.equal(E.stationCount(s,key),0);s=E.load(E.save(s));s=advance(s,1);assert.equal(E.stationCount(s,key),1);
  assert.ok(E.act(s,{type:'stationProject',id:1,key}));
 }
 assert.equal(E.stationDashboard(s)[0].done.length,5);assert.ok(E.missionProgress(s).find(x=>x.key==='stationPortfolio').done);assert.ok(E.validate(E.load(E.save(s))));
});
test('invalid actions are atomic and forged records fail validation',()=>{
 let s=site(),before=E.save(s);for(let a of [{type:'stationTheme',id:1,key:'__proto__'},{type:'stationProject',id:99,key:'report'},{type:'stationProject',id:1,key:'bad'}])assert.ok(E.act(s,a));assert.equal(E.save(s),before);
 s=action(s,{type:'stationProject',id:1,key:'report'});let forged=E.load(E.save(s));forged.world.stationRecords[0].project.due++;assert.equal(E.validate(forged),false);
 s=action(s,{type:'toggle',id:1});s=action(s,{type:'close',id:1});assert.equal(E.stationDashboard(s)[0].project,null);assert.ok(E.validate(E.load(E.save(s))));
});
test('appearance and administrative projects do not change the existing virtual production rules',()=>{
 let a=site(),b=E.load(E.save(a));b=action(b,{type:'stationTheme',id:1,key:'civic'});b=action(b,{type:'stationProject',id:1,key:'report'});
 a=advance(a,1);b=advance(b,1);assert.equal(a.last.generated,b.last.generated);assert.equal(a.totalEnergy,b.totalEnergy);assert.deepEqual(a.inventory,b.inventory);
});

test('120 distinct vector variants across exterior themes, levels, condition and lighting',()=>{let signatures=new Set();for(const theme of M.stationThemes)for(const level of [1,2,3])for(const state of ['active','construction','paused','repair','critical'])for(const night of [false,true]){let art=M.sprite('reactor',0,0,{theme,level,night,disabled:state==='paused',construction:state==='construction',condition:state==='critical'?10:state==='repair'?30:100});assert.ok(!/NaN|undefined|<script/.test(art));signatures.add(art);}assert.equal(signatures.size,120);});

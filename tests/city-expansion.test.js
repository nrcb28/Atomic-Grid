const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),M=require('../app/src/main/assets/models2d.js');
function unlock(s,key){s.research=1000;assert.equal(E.act(s,{type:'research',key}),null);assert.ok(E.validate(s));}
function all(s){for(const k of Object.keys(E.TECH))if(E.techReady(s,k))unlock(s,k)}
test('six new facilities unlock through their own research dependencies',()=>{
 let s=E.create(42,'sandbox');
 assert.ok(E.act(s,{type:'build',kind:'terminal',tile:23}));all(s);
 for(const [kind,tile] of [['terminal',23],['clinic',24],['housing',32],['computing',33],['waterworks',34],['workshop',42]])assert.equal(E.act(s,{type:'build',kind,tile}),null);
 let before=s.revenue;s.research=0;
 for(let i=0;i<5;i++)s=E.transaction(s,d=>E.tick(d)).state;
 assert.equal(E.capacity(s),440);assert.ok(s.revenue>before);assert.ok(s.research>0);assert.ok(s.management.morale>75);assert.ok(E.validate(E.load(E.save(s))));
});
test('terminal supports freight without a depot',()=>{
 let s=E.create(42,'sandbox');all(s);assert.equal(E.act(s,{type:'build',kind:'terminal',tile:23}),null);
 for(let i=0;i<3;i++)E.tick(s);assert.equal(E.capacity(s),440);
 let city=s.cities[0];let tile=city.tile,prev=23;
 // Build a road to any reachable neighbor using an existing game path search over candidate land.
 let q=[prev],parents=new Map([[prev,null]]);
 for(let i=0;i<q.length&&!parents.has(tile);i++){let u=q[i];for(let v=0;v<s.tiles.length;v++){if(Math.abs(u%10-v%10)+Math.abs(Math.floor(u/10)-Math.floor(v/10))!==1||s.tiles[v].terrain==='water'||parents.has(v))continue;parents.set(v,u);q.push(v)}}
 assert.ok(parents.has(tile));let track=[tile];while(parents.get(track.at(-1))!==null)track.push(parents.get(track.at(-1)));track.reverse();
 for(let i=1;i<track.length;i++)assert.equal(E.act(s,{type:'network',kind:'road',a:track[i-1],b:track[i]}),null);
 assert.ok(E.freightOptions(s).some(o=>o.depot===s.buildings[0].id&&o.city===city.id));assert.ok(E.validate(s));
});
test('render variants change geometry and preserve state markers',()=>{
 assert.notEqual(M.sprite('terminal',0,0,{level:1}),M.sprite('terminal',0,0,{level:3}));
 assert.notEqual(M.sprite('clinic',0,0),M.sprite('clinic',0,0,{night:true}));
 assert.notEqual(M.sprite('workshop',0,0,{modules:['garden']}),M.sprite('workshop',0,0));
 assert.ok(M.sprite('computing',0,0,{construction:true}).includes('data-status="construction"'));
 assert.equal(M.kinds.length,29);
});

const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),P=require('../app/src/main/assets/performance.js');
test('authenticated recovery is isolated from unsigned data and fails closed',()=>{
 const raw=P.encode(1,E.save(E.create(42))),unsigned=P.encode(100,E.save(E.create(73)));
 const a={slot:0,auth:true,raw},b={slot:1,auth:false,raw:unsigned};
 assert.equal(P.recovery([a,b],E.load,1).record.state.seed,42);
 assert.equal(P.recovery([b],E.load,1).blocked,true);
 assert.equal(P.recovery([b],E.load,0).record.state.seed,73);
 assert.equal(P.recovery([a],E.load,null).blocked,true);
});
test('optimized freight distances and direct quotes match original paths',()=>{
 let s=E.create(42,'sandbox');
 for(let i=0;i<s.tiles.length;i++)if(s.tiles[i].terrain!=='water'&&!s.cities.some(c=>c.tile===i)&&s.buildings.length<8){assert.equal(E.act(s,{type:'build',kind:'depot',tile:i}),null);}
 E.tick(s);
 for(let i=0;i<s.tiles.length;i++)for(let v of [i%s.world.size!==s.world.size-1?i+1:-1,i+s.world.size])if(s.tiles[i]?.terrain!=='water'&&s.tiles[v]&&s.tiles[v].terrain!=='water')for(let kind of ['road','rail']){if(s.cash>=E.NETWORK[kind].cost)assert.equal(E.act(s,{type:'network',kind,a:i,b:v}),null);}
 let expected=[];for(let d of s.buildings)for(let c of s.cities)for(let kind of ['road','rail']){let route=E.path(s,d.tile,c.tile,kind);if(route&&route.length>1){let distance=route.length-1;expected.push({depot:d.id,city:c.id,kind,distance,days:Math.max(1,Math.ceil(distance/(kind==='rail'?6:3))),capacity:E.NETWORK[kind].capacity});}}
 assert.ok(expected.length>0);assert.deepEqual(E.freightOptions(s),expected);for(let q of expected)assert.deepEqual(E.freightQuote(s,q.depot,q.city,q.kind),q);
 assert.equal(E.freightQuote(s,999,1,'road'),null);assert.ok(E.validate(E.load(E.save(s))));
});

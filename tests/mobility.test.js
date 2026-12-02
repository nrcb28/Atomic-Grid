const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js');
function action(s,a){let r=E.transaction(s,d=>E.act(d,a));assert.equal(r.error,null,JSON.stringify(a));return r.state}
function tick(s){let r=E.transaction(s,d=>E.tick(d));assert.equal(r.error,null);return r.state}
function unlock(s,k){if(s.tech.includes(k))return s;for(let p of E.TECH[k].requires||[])s=unlock(s,p);s.research=1000;return action(s,{type:'research',key:k})}
function link(s,a,b,kind){
 let size=s.world.size,start=s.cities.find(c=>c.id===a).tile,end=s.cities.find(c=>c.id===b).tile,q=[start],prev=new Map([[start,null]]);
 for(let i=0;i<q.length&&!prev.has(end);i++){let u=q[i],neighbors=[u-size,u+size,...(u%size?[u-1]:[]),...(u%size<size-1?[u+1]:[])];for(let v of neighbors)if(s.tiles[v]&&s.tiles[v].terrain!=='water'&&!prev.has(v)){prev.set(v,u);q.push(v)}}
 assert.ok(prev.has(end));let route=[end];while(prev.get(route[0])!==null)route.unshift(prev.get(route[0]));
 for(let i=1;i<route.length;i++)if(!s.network.some(e=>e.kind===kind&&e.a===Math.min(route[i-1],route[i])&&e.b===Math.max(route[i-1],route[i])))s=action(s,{type:'network',kind,a:route[i-1],b:route[i]});
 return s;
}
test('road and rail lines operate, pay wages and preserve balances',()=>{
 let s=E.scenario(42,1000000,10);s=unlock(s,'smartTransit');
 for(let mode of ['road','rail']){s=link(s,2,3,mode);s=action(s,{type:'transitStart',a:2,b:3,mode});}
 assert.equal(E.transitOffers(s).length,6);
 s=tick(s);assert.ok(s.world.transit.lines.every(l=>l.last.status==='operating'&&l.last.passengers>0));assert.ok(s.world.transit.revenue>0);assert.ok(E.validate(E.load(E.save(s))));
 let road=s.world.transit.lines[0],before=road.passengers;
 s=action(s,{type:'transitToggle',key:road.key,enabled:false});s=tick(s);assert.equal(s.world.transit.lines[0].passengers,before);
 s=action(s,{type:'transitToggle',key:road.key,enabled:true});let edge=s.network.find(e=>e.kind==='road');s=action(s,{type:'removeNetwork',kind:'road',a:edge.a,b:edge.b});s=tick(s);assert.equal(s.world.transit.lines[0].last.status,'disconnected');assert.equal(s.world.transit.lines[0].passengers,before);
});
test('invalid starts and forged totals rejected without changing save',()=>{
 let s=E.create(42,'sandbox'),before=E.save(s);assert.ok(E.act(s,{type:'transitStart',a:2,b:3,mode:'road'}));assert.ok(E.act(s,{type:'transitStart',a:2,b:2,mode:'rail'}));assert.equal(E.save(s),before);
 s=unlock(E.scenario(42,1000000,10),'mobilityPlanning');s=link(s,2,3,'road');s=action(s,{type:'transitStart',a:2,b:3,mode:'road'});before=E.save(s);assert.ok(E.act(s,{type:'transitStart',a:3,b:2,mode:'road'}));assert.equal(E.save(s),before);s=tick(s);s.world.transit.passengers++;assert.equal(E.validate(s),false);
});
test('passenger capacity shared and lines survive expansion',()=>{
 let s=unlock(E.scenario(42,1000000,10),'mobilityPlanning');
 s=link(s,1,2,'road');s=link(s,2,3,'road');for(let [a,b] of [[1,2],[1,3],[2,3]])s=action(s,{type:'transitStart',a,b,mode:'road'});
 s=tick(s);let used=new Map();for(let l of s.world.transit.lines){let q=E.passengerQuote(s,l.a,l.b,l.mode);for(let i=1;i<q.route.length;i++){let k=[q.route[i-1],q.route[i]].sort((a,b)=>a-b).join(':');used.set(k,(used.get(k)||0)+l.last.passengers)}}assert.ok([...used.values()].every(n=>n<=40));
 s=action(s,{type:'expandWorld',size:20});s=tick(s);assert.ok(E.validate(E.load(E.save(s))));assert.equal(E.urbanDashboard(s).length,3);
});

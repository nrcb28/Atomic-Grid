const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js');
function complete(c){
 let s=E.startCampaign(c.id);
 function act(a){let r=E.transaction(s,d=>E.act(d,a));if(r.error)throw Error(c.id+': '+JSON.stringify(a)+' '+r.error);s=r.state}
 function tick(){if(s.day>=c.deadline)throw Error(c.id+' deadline');let r=E.transaction(s,d=>E.tick(d));if(r.error)throw Error(r.error);s=r.state}
 function build(k){let tile=s.tiles.findIndex((t,i)=>t.terrain!=='water'&&!s.cities.some(c=>c.tile===i)&&!s.buildings.some(b=>b.tile===i&&!b.closed)&&(k!=='port'||E.coastal(s,i))&&(k!=='mine'||t.reserve>20));if(tile<0)throw Error('no tile');act({type:'build',kind:k,tile})}
 function research(k){if(s.tech.includes(k))return;for(let p of E.TECH[k].requires||[])research(p);if(!s.buildings.some(b=>b.kind==='lab'))build('lab');while(s.research<E.TECH[k].cost)tick();act({type:'research',key:k})}
 for(let g of c.goals){
  if(g.type==='build'){if(E.C[g.key].requires)research(E.C[g.key].requires);for(let n=0;n<g.target;n++)build(g.key)}
  if(g.type==='research')research(g.key);
  if(g.type==='network'){let n=0;for(let i=0;i<s.tiles.length&&n<g.target;i++)if(i%s.world.size!==s.world.size-1&&s.tiles[i].terrain!=='water'&&s.tiles[i+1].terrain!=='water'){act({type:'network',kind:g.key,a:i,b:i+1});n++}if(n!==g.target)throw Error('no edges')}
  if(g.type==='firms'){act({type:'groupStart'});for(let k of Object.keys(E.FIRMS).slice(0,g.target))act({type:'subsidiary',key:k})}
  if(g.type==='exports'){build('mine');while(s.inventory.ore<g.target||!E.exportQuote(s,'north','sea',1).available)tick();for(let i=0;i<g.target;i++)act({type:'international',transport:'sea',region:'north',good:'ore',amount:1})}
 }
 while(!E.campaignProgress(s).claimable)tick();
 act({type:'claimCampaign'});if(!E.campaignProgress(s).claimed||!E.validate(E.load(E.save(s))))throw Error('bad completion');
 return {id:c.id,day:s.day,deadline:c.deadline,cash:s.cash};
}
test('all 12 campaigns can be won through normal actions before their deadlines',()=>{for(const c of E.CAMPAIGNS){let result=complete(c);assert.ok(result.day<=c.deadline,c.id);}});

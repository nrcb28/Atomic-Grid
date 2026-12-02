const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../app/src/main/assets/engine.js'),H=require('../app/src/main/assets/hd-content.js'),M=require('../app/src/main/assets/models2d.js');
test('all twelve campaign presets have three reachable objective definitions and valid save state',()=>{
 assert.equal(E.CAMPAIGNS.length,12);
 for(const c of E.CAMPAIGNS){let s=E.startCampaign(c.id);assert.ok(E.validate(s),c.id);assert.equal(s.staff,c.staff);assert.equal(s.world.size,c.size);assert.equal(E.campaignProgress(s).rows.length,3);assert.ok(E.validate(E.load(E.save(s))));assert.ok(E.act(s,{type:'claimCampaign'}));}
 assert.throws(()=>E.startCampaign('unknown'));
});
test('campaign reward is paid once, and late claims are rejected',()=>{
 let s=E.startCampaign('greenCity'),c=E.CAMPAIGNS.find(c=>c.id==='greenCity');
 let free=s.tiles.map((t,i)=>i).filter(i=>s.tiles[i].terrain!=='water'&&!s.cities.some(c=>c.tile===i));
 let i=0;for(let g of c.goals)for(let n=0;n<g.target;n++)assert.equal(E.act(s,{type:'build',kind:g.key,tile:free[i++]}),null);
 for(let d=0;d<5;d++)s=E.transaction(s,d=>E.tick(d)).state;
 assert.ok(E.campaignProgress(s).claimable);let before=s.cash;
 assert.equal(E.act(s,{type:'claimCampaign'}),null);assert.equal(s.cash,before+c.reward);
 assert.ok(E.act(s,{type:'claimCampaign'}));assert.ok(E.validate(E.load(E.save(s))));
 s.world.campaign.claimedDay=null;s.day=c.deadline+1;assert.ok(E.act(s,{type:'claimCampaign'}));
});
test('HD keys are bounded, complete and aligned with current game artwork',()=>{
 let entries=H.entries();assert.equal(entries.length,1530);assert.equal(new Set(entries.map(e=>e.path)).size,1530);
 for(const e of entries){assert.ok(M.kinds.includes(e.kind));assert.ok(M.sprite(e.kind,0,0,H.options(e.level,e.state,e.night)).includes('data-status="'+e.state+'"'));}
 assert.equal(H.spritePath('../private',1,'active',false),null);assert.equal(H.spritePath('mine',4,'active',false),null);assert.equal(H.spritePath('mine',1,'bad',false),null);
});

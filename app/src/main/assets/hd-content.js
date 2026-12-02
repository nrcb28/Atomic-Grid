(function(root){
'use strict';
const kinds=Object.freeze(["mine","plant","cert","factory","depot","reactor","waste","lab","solar","wind","battery","recycle","campus","weather","office","park","terminal","clinic","housing","computing","waterworks","workshop","port","airport","mall","robotics","academy","telecom","quarry","assembly","foundry","materials","solarField","windField","substation","energyControl","warehouse","railYard","truckHub","customs","heliport","innovation","electronics","headquarters","library","hospital","apartments","marketHall","civic","sports","city"]);
const states=Object.freeze(['active','construction','paused','repair','critical']);
function spritePath(kind,level,state,night){
 if(!kinds.includes(kind)||![1,2,3].includes(level)||!states.includes(state)||typeof night!=='boolean')return null;
 return 'hd/sprites/'+kind+'-l'+level+'-'+state+'-'+(night?'night':'day')+'.png';
}
function options(level,state,night){return {level,night,construction:state==='construction',disabled:state==='paused',condition:state==='critical'?10:state==='repair'?30:100,detail:true,animate:false};}
function entries(){let out=[];for(let kind of kinds)for(let level of [1,2,3])for(let state of states)for(let night of [false,true])out.push({kind,level,state,night,path:spritePath(kind,level,state,night)});return out;}
const api={kinds,states,spritePath,options,entries};if(typeof module!=='undefined')module.exports=api;else root.GridHD=api;
})(globalThis);

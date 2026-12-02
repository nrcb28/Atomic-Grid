(function initForecast(root){'use strict';
const strategies=Object.freeze(['actual','economy','wellbeing','preventive']);
const labels=Object.freeze({actual:'Sin cambios',economy:'Austeridad',wellbeing:'Bienestar',preventive:'Mantenimiento preventivo'});
function seedFor(rng,i){return i===0?rng:(rng^Math.imul(i,0x9e3779b9))>>>0;}
function makeRun(E,raw,strategy,days,i){
 if(!strategies.includes(strategy)||![7,30,60].includes(days)||!Number.isInteger(i)||i<0||i>11)throw Error('Escenario inválido');
 const s=E.load(raw);s.rng=seedFor(s.rng,i);const start=s.cash;
 if(strategy==='economy'||strategy==='wellbeing'){const e=E.act(s,{type:'policy',key:strategy});if(e)throw Error(e);}
 if(strategy==='preventive'&&!s.auto){const e=E.act(s,{type:'auto'});if(e)throw Error(e);}
 let remaining=days,low=s.cash;
 return {step(){if(!remaining)return false;E.tick(s);low=Math.min(low,s.cash);remaining--;return remaining>0;},result(){if(remaining)throw Error('Escenario incompleto');if(!E.validate(s))throw Error('Estado inconsistente');return {cash:s.cash,change:s.cash-start,low,energy:s.totalSold,distress:low<5000};}};
}
function simulate(E,raw,strategy,days,i){let r=makeRun(E,raw,strategy,days,i);while(r.step()){}return r.result();}
function summarize(rows){if(!rows.length)throw Error('Sin resultados');let sorted=rows.map(r=>r.cash).sort((a,b)=>a-b),q=p=>sorted[Math.floor((sorted.length-1)*p)];return {mean:rows.reduce((n,r)=>n+r.cash,0)/rows.length,p10:q(.1),p50:q(.5),p90:q(.9),risk:rows.filter(r=>r.distress).length/rows.length,minimum:Math.min(...rows.map(r=>r.low)),meanChange:rows.reduce((n,r)=>n+r.change,0)/rows.length};}
function jobs(days,count){if(![7,30,60].includes(days)||![4,8,12].includes(count))throw Error('Configuración inválida');return strategies.flatMap(strategy=>Array.from({length:count},(_,i)=>({strategy,days,i})));}
const api={strategies,labels,makeRun,simulate,summarize,jobs};if(typeof module!=='undefined')module.exports=api;else{root.GridForecast=api;root.GridForecastSource='('+initForecast.toString()+')(self);';}
})(globalThis);

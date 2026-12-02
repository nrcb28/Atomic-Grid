(function(root){'use strict';
// Workers run independent copies of the game. If unavailable, time-slice the same tasks.
function workerBudget(tiles,pressure,available){
 if(pressure||Number.isFinite(available)&&available<256)return 0;
 if(tiles>=10000||Number.isFinite(available)&&available<512)return 1;
 return 3;
}
function run(E,F,raw,days,count,options={}){
 const tasks=F.jobs(days,count),results=Object.fromEntries(F.strategies.map(k=>[k,[]]));
 let cancelled=false,done=0,workers=[],url=null,timer=null,next=0,current=null,mode='Cooperativo';
 const onProgress=options.onProgress||(()=>{}),onDone=options.onDone||(()=>{}),onError=options.onError||(()=>{});
 function stop(){workers.forEach(w=>w.terminate());workers=[];if(url){URL.revokeObjectURL(url);url=null;}if(timer!==null)clearTimeout(timer);timer=null;}
 function cancel(){cancelled=true;stop();}
 function fail(e){cancel();onError(e);}
 function add(task,result){if(cancelled)return;results[task.strategy].push(result);done++;onProgress(done,tasks.length,mode);if(done===tasks.length){stop();onDone(Object.fromEntries(F.strategies.map(k=>[k,F.summarize(results[k])])),mode);}}
 function cooperative(){if(cancelled)return;try{const start=performance.now();do{if(!current){if(next>=tasks.length)return;let task=tasks[next++];current={task,run:F.makeRun(E,raw,task.strategy,task.days,task.i)};}if(!current.run.step()){add(current.task,current.run.result());current=null;}}while(done<tasks.length&&performance.now()-start<8);if(done<tasks.length)timer=setTimeout(cooperative,0);}catch(e){fail(e);}}
 function fallback(){if(cancelled||mode==='Cooperativo'&&timer!==null)return;stop();next=0;done=0;current=null;for(const k of F.strategies)results[k]=[];mode='Cooperativo';onProgress(0,tasks.length,mode);timer=setTimeout(cooperative,0);}
 try{
  if(options.maxWorkers===0||typeof Worker==='undefined'||typeof Blob==='undefined'||!root.AtomicGridWorkerSource||!root.GridForecastSource)throw Error('Workers no disponibles');
  const source="if(!Object.hasOwn)Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);\n"+root.AtomicGridWorkerSource+'\n'+root.GridForecastSource+`\nself.onmessage=e=>{let {raw,task}=e.data;try{self.postMessage({result:GridForecast.simulate(AtomicGrid,raw,task.strategy,task.days,task.i)})}catch(x){self.postMessage({error:String(x.message)})}};`;
  url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));mode='Workers';
  const n=Math.max(1,Math.min(Number.isInteger(options.maxWorkers)?options.maxWorkers:3,3,Number(root.navigator?.hardwareConcurrency||2)-1));
  for(let i=0;i<n;i++){
   const w=new Worker(url);workers.push(w);let task=null;
   const dispatch=()=>{if(cancelled||next>=tasks.length)return;task=tasks[next++];w.postMessage({raw,task});};
   w.onerror=()=>fallback();w.onmessage=e=>{if(cancelled||mode!=='Workers')return;if(e.data.error){fallback();return;}add(task,e.data.result);dispatch();};dispatch();
  }
 }catch(e){fallback();}
 return {cancel};
}
root.GridForecastRunner={run,workerBudget};
if(typeof module!=='undefined')module.exports=root.GridForecastRunner;
})(globalThis);

import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {save,digest} from './harness.mjs';
import {SeriesStrategy} from '../../src/gsa/series-strategy.mjs';
import {armsFromStart} from './isolated-arms.mjs';

// A fresh instance of the evaluation host is required for each seed.
// The solver sees only the commanded public boards. No seed, code or
// adversary mode enters its constructor or any of its decisions.
if(!isMainThread){
  const {code,seed,cases}=workerData;
  const arms=await armsFromStart(code,cases,(k,c)=>new SeriesStrategy(k,c),{seed,quiet:true});
  const results=arms.map(a=>({config:a.config,won:a.won,cost:a.cost,
    levels:a.levels.map(t=>({l:t.l,won:t.won,cost:t.path.length,history:t.path.map(p=>{
      const q=p.observed?.find(t=>t.relation==='result-and-successor');
      return {action:p.action,from:p.before,to:p.after,reply:q?.actual?.[0]??null,
        agrees:q?.matched,claims:p.observed?.filter(t=>t.matched===false).map(t=>t.relation),
        guaranteed:p.evidence?.guaranteed,upper:p.evidence?.upper};
    })})),record:digest(a)}));
  parentPort.postMessage({seed,results});
}else{
  const [code,file,length='16',offset='1',jobs='3']=process.argv.slice(2);
  const cases=[{local:true,uniform:true},{local:true},{uniform:true},{}];
  const count=Number(length),start=Number(offset),workers=Number(jobs);
  assert(Number.isSafeInteger(count)&&count>0&&Number.isSafeInteger(workers)&&workers>0);
  const samples=Array(count);
  let cursor=0;
  async function run(){
    while(cursor<count){
      const j=cursor++;
      const workerData={code,seed:start+j,cases};
      samples[j]=await new Promise((resolve,reject)=>{
        const t=new Worker(fileURLToPath(import.meta.url),{workerData});
        t.on('message',resolve);
        t.once('error',reject);
        t.once('exit',n=>{if(n)reject(new Error('worker failed '+n))});
      });
    }
  }
  await Promise.all(Array.from({length:Math.min(count,workers)},run));
  const stats=cases.map((config,i)=>{
    const runs=samples.map(t=>t.results[i]),costs=runs.map(t=>t.cost).sort((a,b)=>a-b);
    return {config,won:runs.filter(t=>t.levels.every(l=>l.won)).length,
      games:count,levels:runs.reduce((s,t)=>s+t.won,0),clicks:costs.reduce((s,t)=>s+t,0),
      least:costs[0],median:costs[Math.floor(count/2)],most:costs.at(-1),
      failures:runs.flatMap(r=>r.levels.flatMap(l=>l.history.filter(p=>!p.agrees))).length,
      distinct:new Set(runs.map(r=>digest(r.levels))).size};
  });
  console.log(stats);
  save(file,{code,samples,stats});
}

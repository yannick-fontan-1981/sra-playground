// No base, label, truth, evaluator or trajectory is available to createInquiry.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {episode,report,reproduce} from './exposed-comparison.mjs';
import {developmentWorlds} from './exposed-worlds.mjs';
import {digest,save} from './harness.mjs';
import {detached} from './detached-model.mjs';
import {sourceRevision} from './project-occasions.mjs';

export const arms=Object.freeze({
  model:{},direct:{direct:true},first:{policy:'first'},unlinked:{policy:'unlinked'},
  information:{policy:'information'},
  permuted:{invert:true,repeat:true,reverseSensors:true,reverseOptions:true},
  blind:{variation:{visible:false}},cautious:{variation:{permitRisk:false}},
  neither:{variation:{question:false,independent:false}},
  tail:{variation:{question:false}},question:{variation:{independent:false}}
});
export function watched(create,factory,tape=new Map(),detail=false){
  const reports=[];
  let actor;
  const proxy={
    consider(v){
      const p=actor.consider(v);
      const {proof,usage}=actor.trace();
      const d=proof.decision,t=proof.project;
      const steps=proof.candidates.map(c=>c.first);
      const entry={used:usage,before:proof.cost.spent,width:proof.cost.branches,
        options:new Set(steps.map(s=>JSON.stringify(s))).size,
        live:d.rows.find(q=>q.index===d.chosen)?.live??[],
        excluded:d.rows.find(q=>q.index===d.chosen)?.risk??[],
        chosen:d.chosen,preferred:d.preferred,rejected:d.rejected.map(o=>o.reason),
        current:t?.evidence?digest(t.evidence):null,
        tests:proof.forecasts.map(a=>a.change),details:proof.attempts};
      if(detail)entry.proof=proof;
      reports.push(entry);
      return p;
    },
    commit(v){return actor.commit(v)},
    receive(v){
      const response=actor.receive(v);
      const e=reports.at(-1);
      e.updates=response.reads;e.used=actor.trace().usage;
      return response;
    },
    trace(){return actor.trace()}
  };
  const r=episode(create,()=>{actor=factory();return proxy},tape);
  assert.equal(r.events.length,reports.length);
  r.events.forEach((e,i)=>Object.assign(e,reports[i]));
  reproduce(create,r);
  return r;
}
export function* placements(){
  for(const t of developmentWorlds())if(t.class==='exchange')yield t;
}
export async function study(path,selection,worlds,versions,verbose=()=>false,entry='inquiry'){
  const {createCommon,receipt}=await detached(entry);
  const source=sourceRevision();
  for(const arm of selection){
    assert(Object.hasOwn(versions,arm));
    const config=versions[arm];
    const file=path+'-'+arm+'.json.gz';assert(!existsSync(file));
    const start=performance.now(),cpu=process.cpuUsage(),tape=new Map(),rows=[];
    for(const {create,...meta} of worlds){
      const r=watched(create,()=>createCommon(config),tape,verbose(meta,arm));
      rows.push({...meta,...r});
    }
    const result={arm,config,source,receipt,rows,summary:report(rows),node:process.version,
      elapsed:performance.now()-start,cpu:process.cpuUsage(cpu),memory:process.resourceUsage().maxRSS};
    save(file,result);
    console.log(arm,JSON.stringify(result.summary));
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await study(process.argv[2],process.argv[3].split(','),[...placements()],arms,
    ({base,truth:t},arm)=>base<2&&t.bar===0&&t.control==='jump'&&['model','unlinked'].includes(arm));

// Open diagnostics only. Compare alternatives with identical budgets
// and prior. Assert the traces before assigning an earlier decision to
// a later credit. A replayed credit still is not a transfer.
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,digest} from './harness.mjs';
import {trial} from './demand-experiment.mjs';
import {compareTrial} from './demand-report.mjs';

export const policies={reference:'creditagreement',frozen:'needplan',strict:'needshort',review:'needrenew'};
export function reviewVerdict(root){
  const runs={},rows=[];
  for(const [arm,suffix] of Object.entries(policies)){
    runs[arm]=trial(root,arm,suffix,['reference','review'].includes(arm),false);
    for(const row of runs[arm]){
      const base=runs.reference.find(t=>t.code===row.code);
      row.vs=compareTrial(base,row);
      const {unified}=read(join(root,'native',row.policy,row.code+'.json.gz')).receipt;
      row.reviews=unified.decisions.flatMap(({modeling},i)=>{
        const p=modeling?.question?.participantPlan;
        if(!p?.review)return [];
        return [{at:i+1,corrections:p.corrections,mode:p.mode,chosen:row.moves[i],...p.review}];
      });
      rows.push(row);
    }
  }
  const [example]=runs.review;
  assert(rows.every(t=>t.source===example.source&&t.fingerprint===example.fingerprint));
  const vsFrozen=compareTrial(runs.frozen[0],example);
  const vsStrict=compareTrial(runs.strict[0],example);
  const replayed=rows.reduce((n,r)=>n+r.run.count,0);
  const hash=digest(rows.map(t=>[t.policy,t.run.hash,t.reviews,t.demand]));
  return {source:example.source,fingerprint:example.fingerprint,hash,replayed,vsFrozen,vsStrict,runs};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,task,output]=process.argv.slice(2);
  assert(root&&task);
  if(task!=='report'){
    for(const name of task==='all'?Object.keys(policies):task.split(',')){
      assert(Object.hasOwn(policies,name));
      trial(root,name,policies[name],['reference','review'].includes(name));
    }
  }
  if(task==='all'||task==='report'){
    assert(output);
    const report=reviewVerdict(root);
    save(output,report);
    console.log(report.source,report.hash,report.replayed,report.vsStrict);
  }
}

import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './provision-verdict.mjs';
import {reportCost} from './reconstruct.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './prerequisite-projects.mjs';

export const source='aac6720b466e1b78d2cf0f1685936c8c724a5c5e';
export const asset='docs/unified/evidence/U793b-native.json.gz';
export function observations(result,options){
  const events=[];
  for(const [i,t]of result.events.entries())for(const trial of t.proof.attempts??[]){
    for(const stage of trial.services?.stages??[]){
      const d=stage.dependencies;
      if(!d)continue;
      assert(options.reverseNeeds&&stage.approach&&!stage.approach.found);
      const cost=reportCost(t).spent;
      assert(cost.search>=trial.expanded&&trial.expanded>=d.expanded);
      assert(cost.edges>=trial.transitions&&trial.transitions>=d.transitions);
      for(const p of d.steps??[]){
        if(!options.independentStores)assert.equal(new Set(p.causes.map(q=>q.cargo)).size,p.causes.length);
        const requested=[...new Set([...(options.omitSupport?[]:p.causes.flatMap(t=>t.via)),...p.exit])];
        assert.deepEqual(p.extra,requested.filter(x=>!p.causes.some(t=>t.goal===x)));
      }
      const plan=t.proof.project;
      const length=plan?.steps.length??0;
      const used=!!(length&&d.found&&trial.services.length===length);
      const row={at:i+1,context:t.proof.remaining,prior:stage.approach.expanded,cost,
        used,construction:d,length,placement:stage.length,resume:trial.services.resume?.length};
      if(used){
        const parts=result.events.slice(i,i+length);
        assert.equal(length,parts.length);
        const same=parts.every((q,k)=>digest(q.proof.command??null)===digest(plan.steps[k])&&
          (!k||q.proof.project?.revalidated));
        const credited=parts.at(-1).review?.credit;
        const changes=[];
        for(const [k,u]of parts.entries()){
          const effect=u.review?.reads.find(t=>t.relation==='mobility')?.actual;
          if(!effect?.bridges.length||changes.at(-1)?.bridges.length>=effect.bridges.length)continue;
          changes.push({at:i+k+1,bridges:effect.bridges,crates:effect.crates});
        }
        const intact=!!(same&&credited&&parts.slice(0,-1).every(q=>q.review.outcome==='confirmed'));
        Object.assign(row,{same,changes,credited,intact,command:t.proof.command});
      }
      events.push(row);
    }
  }
  return events;
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['neither','nosupport','noexit','model']});
  const trials={};
  for(const {arm,result:r}of batch.items){
    const rows=observations(r,policies[arm].surface);
    if(rows.length)(trials[arm]??={})[r.code]=rows;
  }
  return JSON.parse(JSON.stringify({...report,trials}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data))
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,Object.keys(report.differences[arm]));
  console.log(report.joint,report.trials.model);
}
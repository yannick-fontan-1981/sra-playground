import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './prerequisite-verdict.mjs';
import {reportCost} from './reconstruct.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './joint-approach-projects.mjs';

export const source='8045db1a16af046ebb897a0880d6fd4a974a97e2';
export const asset='docs/unified/evidence/U794b-native.json.gz';
export function observations(result,options){
  const events=[];
  for(const [i,t]of result.events.entries())for(const trial of t.proof.attempts??[]){
    for(const stage of trial.services?.stages??[]){
      const d=stage.joint;
      if(!d)continue;
      assert(options.jointSupply&&stage.dependencies&&!stage.dependencies.found);
      const cost=reportCost(t).spent;
      assert(cost.search>=trial.expanded&&trial.expanded>=d.expanded);
      assert(cost.edges>=trial.transitions&&trial.transitions>=d.transitions);
      const contacts=stage.approach.binding.contacts;
      if(d.placementOnly)assert.deepEqual(d.goals,contacts);
      for(const test of d.trials??[]){
        assert.equal(new Set(test.taken).size,contacts.length);
        const stock=trial.services.obligations.flatMap(q=>q.plates);
        assert(stock.length>=contacts.length);
        for(const round of test.rounds??[]){
          assert.equal(new Set(round.map(c=>c.cargo)).size,round.length);
          if(!options.lendHolders)for(const {cargo}of round)assert(!test.taken.includes(cargo));
        }
        if(test.refused==='shortfall')assert(test.missing>0);
      }
      if(options.firstMatch)assert((d.trials?.length??0)<=1);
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
        const delivery=parts[stage.length-1]?.review?.reads.find(t=>t.relation==='mobility')?.actual;
        const desired=d.goals.filter(p=>!contacts.includes(p));
        const held=delivery&&contacts.every(p=>delivery.crates.includes(p));
        const covered=delivery&&desired.every(p=>delivery.bridges.includes(p));
        const seals=parts.slice(stage.length,-1).map(u=>u.review.reads.find(t=>t.relation==='mobility')?.actual)
          .filter(q=>q&&contacts.every(p=>q.crates.includes(p))).length;
        Object.assign(row,{same,changes,credited,intact,command:t.proof.command,contacts,desired,delivery,
          held,covered,seals});
        if(intact&&row.resume>0)assert(held&&covered);
      }
      events.push(row);
    }
  }
  return events;
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['both','pass','free','model']});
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
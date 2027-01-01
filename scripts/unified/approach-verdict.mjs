import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './motion-disclosures-verdict.mjs';
import {outcomes} from './surface-attribution.mjs';
import {reportCost} from './reconstruct.mjs';
import {policies,names} from './approach-projects.mjs';

export const source='762e593a349d5b5b828a1a371a2c9bb20b9e4e5d';
export const asset='docs/unified/evidence/U791b-native.json.gz';
export function evidence(result,options){
  const rows=[];
  for(const [i,t]of result.events.entries()){
    for(const a of t.proof.attempts??[]){
      const u=a.services;
      if(!u)continue;
      for(const q of u.stages){
        const p=q.approach;
        if(!p)continue;
        assert(options.supplyAccess);
        assert(q.cut&&!q.provisional);
        assert(p.expanded<=a.expanded&&p.transitions<=a.transitions);
        const stats=reportCost(t);
        assert(a.expanded<=stats.spent.search&&a.transitions<=stats.spent.edges);
        const plan=t.proof.project;
        const length=plan?.steps?.length??0;
        const used=p.found&&length>0&&u.length===length;
        const credited=used&&result.events[i+length-1]?.review?.credit===true;
        if(used)assert(q.after&&q.length<=length);
        const review=used?result.events.slice(i,i+length):[];
        const same=used&&review.length===length&&review.every((j,b)=>
          digest(j.proof.command??null)===digest(plan.steps[b])&&(!b||j.proof.project?.revalidated));
        const intact=credited&&same&&review.slice(0,-1).every(z=>z.review.outcome==='confirmed');
        rows.push({at:i+1,used,credited,same,intact,length,context:t.proof.remaining,
          before:q.expanded,shifts:p.examined?.shifts??0,first:p.examined?.first,
          expanded:p.expanded,transitions:p.transitions,total:stats.spent,found:p.found,cut:p.cut,
          placement:q.length,resume:u.resume?.length});
      }
    }
  }
  return rows;
}
export function results(batch){
  // U791 emits provisional after the accounting fields. Compare every
  // field without making object insertion order an experimental factor.
  const earlier=read(previous).items.filter(t=>t.arm==='model');
  const reordered=[];
  for(const {result:r}of batch.items.filter(t=>t.arm==='prior')){
    const old=earlier.find(t=>t.origin.code===r.code).result.events;
    assert.deepStrictEqual(r.events,old);
    if(digest(r.events)!==digest(old))reordered.push(r.code);
  }
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {strict:false,factors:['both','free','absent','model']});
  const trials={};
  for(const {arm,result:r}of batch.items){
    const rows=evidence(r,policies[arm].surface);
    if(rows.length)(trials[arm]??={})[r.code]=rows;
  }
  return JSON.parse(JSON.stringify({...report,trials,reordered}));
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
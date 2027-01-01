import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous,evidence} from './approach-verdict.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './provision-projects.mjs';

export const source='7cfb4eedebffe97e5b92674a45c3a6c63e9a4589';
export const asset='docs/unified/evidence/U792b-native.json.gz';
export function observations(result,options){
  const events=evidence(result,options);
  for(const row of events){
    const t=result.events[row.at-1];
    const trial=t.proof.attempts.flatMap(a=>a.services?.stages??[])
      .find(s=>s.approach?.expanded===row.expanded);
    const item=trial?.approach?.examined?.firstBalance;
    if(!item)continue;
    assert(options.provision);
    for(const t of item.due){
      const after=item.free-t.cost+(options.noRenewal?0:t.supply)-(options.noReservation?0:t.due);
      assert.equal(t.after,after);
      assert.equal(t.margin,after-t.next);
    }
    row.balance=item;
    if(!row.used)continue;
    const steps=result.events.slice(row.at-1,row.at-1+row.length);
    const positions=steps.flatMap(({review:r},k)=>{
      const obs=r.reads.find(o=>o.relation==='mobility')?.actual;
      return obs&&obs.bridges?[{at:row.at+k,bridges:obs.bridges,crates:obs.crates}]:[];
    });
    row.changes=positions.filter((p,i)=>p.bridges.length>(positions[i-1]?.bridges.length??0));
  }
  return events;
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['both','free','fixed','model']});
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
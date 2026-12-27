// Keep the actual selected proposals and responses. In particular a
// solution obtained by searching the strip one mark at a time differs
// from a prediction based on an exposure seen in a film.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,evidence,save,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';

export function proposals(prefix,source){
  const results=read(source);
  const arms=results.arms.map(arm=>{
    const policy=arm.manifest.policy;
    const folder=join(prefix+'-'+policy.replace(/^counted-/,'')+'-native','native',policy);
    const rows=collect(folder).rows.map(r=>{
      assert.equal(r.hash,arm.rows.find(x=>x.code===r.code).hash);
      const {receipt}=read(join(folder,r.code+'.json.gz'));
      const records=receipt.unified.decisions.map((v,i)=>{
        const q=v.modeling?.question?.course;
        const observation=v.modelReceipt?.itinerary?.find(t=>t.selected);
        const shared=v.modelReceipt?.itinerary?.find(t=>t.shared);
        return {i,level:r.steps[i].level,choice:r.steps[i].point,command:r.steps[i].action,
          proposal:q,observation,shared};
      });
      const count=pred=>records.filter(pred).length;
      const stats={paid:records.length,proposed:count(t=>t.proposal),
        confirmed:count(t=>t.observation?.confirmed),discriminants:count(t=>t.proposal?.identity),
        paidAsExpected:count(t=>t.observation?.identity?.cost),closure:count(t=>t.observation?.done&&t.observation.confirmed),
        retrieved:count(t=>t.proposal?.mode==='recall'&&t.proposal?.witness!=null&&t.observation?.confirmed),
        shared:count(t=>!!t.shared)};
      console.log(policy,r.code,r.won,Object.values(stats).join(' '));
      return {code:r.code,hash:r.hash,stats,records};
    });
    return {policy,rows};
  });
  return {arms,proof:digest(arms)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [prefix,key]=process.argv.slice(2);
  save(evidence+key+'-selected.json.gz',proposals(prefix,evidence+key+'-results.json.gz'));
}

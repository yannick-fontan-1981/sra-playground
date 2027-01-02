// Independent witness from the state actually reached. Confirm all
// subsequent pre-choice records, including the decision to abstain.
import '../readiness/closed.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {revision,archive,evaluate} from './conditional-results.mjs';
import {plan} from './conditional-series.mjs';
import {environment,certify} from './conditional-diversion.mjs';
import {arms} from './diversion-series.mjs';
import {mark,budget} from './stock-draw.mjs';
import {read} from './stock-trial.mjs';
export function check(batch){
  const r=evaluate(batch);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),batch.report);
  const {entries,tasks}=plan(revision);
  const raw=(i,k)=>batch.rows[tasks.findIndex(t=>t.i===i&&t.arm===k)].result.records;
  const proofs=[];
  for(const c of r.details.filter(t=>t.bypass&&t.law==='drain')){
    for(const k of arms){
      const {deposit:z}=c.paths[k];if(!z)continue;
      const g=environment(entries[c.i]),a=raw(c.i,k),b=raw(c.i-2,k);
      const state=a.slice(0,z.at).reduce((s,e)=>g.move(s,e.event.proof.command),g.start);
      assert.equal(mark(g.frame(state)),z.after);
      assert.notEqual(a[z.at]?.image,b[z.at]?.image);
      const future=arr=>arr.slice(z.at).map(t=>t.event.proof);
      const identical=mark(future(a))===mark(future(b));
      const path=certify(entries[c.i]);
      let alternate=g.start;
      for(let i=0;i<path.first;i++)alternate=g.move(alternate,{d:4});
      const sameState=mark(state)===mark(alternate);
      const route=r.certificates[z.id];
      const suffix=route.status==='reachable'?route.length:sameState?path.steps-path.first:null;
      const valid=suffix!=null&&suffix+z.at<=budget;
      proofs.push({k,i:c.i,at:z.at,remaining:budget-z.at,forecast:z.forecast,identical,
        count:future(a).length,matched:route.status,sameState,suffix,valid});
    }
  }
  return proofs;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=check(read(archive));
  for(const k of arms){
    const entries=rows.filter(t=>t.k===k);
    console.log(k,entries.length,entries.filter(t=>t.valid).length,entries.filter(t=>t.identical).length,
      entries.reduce((p,t)=>p+t.count,0));
  }
  console.log(rows.filter(t=>t.k==='active').map(t=>[t.i,t.at,t.suffix,t.remaining]));
}

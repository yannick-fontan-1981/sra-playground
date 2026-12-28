import assert from 'node:assert/strict';
import {read,digest,evidence} from './harness.mjs';
import {pairedBranches} from './branch-tests.mjs';
import {seriesBasis,identicalSeries} from './success-series.mjs';

export function seriesBranches(tag){
  const {ref,paid}=pairedBranches('U214a');
  const paired=read(evidence+tag+'-paired.json.gz'),p=read(evidence+tag+'-paired.json');
  assert.equal(p.chain,digest(paired));
  const views=paired.map(t=>{
    assert.equal(digest(t.decisions),t.row.audit);assert.equal(t.row.hash,t.proof.hash);
    return {...t,active:t.row.policy===p.policies[1],view:t.row.view,finished:t.row.won===t.row.levels};
  });
  const current=views.find(t=>t.active&&t.view==='native');
  identicalSeries(ref,current);
  return {current,views,paid};
}
export function optionReceipts(current,paid,filter){
  return paid.cases.flatMap(({i,trials})=>{
    const d=current.decisions[i],q=seriesBasis(d);
    const options=filter(q,d);
    return options.flatMap(choice=>{
      const t=trials[choice];
      assert.equal(t.choice,choice);
      return {i,choice,selected:choice===q.index,won:t.history.at(-1).credited};
    });
  });
}

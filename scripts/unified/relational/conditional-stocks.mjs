// Examiner-only circumstances. The encodings are local and the learner
// has no access to the governing policy or to a planned question.
import assert from 'node:assert/strict';
import {rules} from './prior-receipts.mjs';
import {expected} from './service-workshop.mjs';
import {requests} from './contrast-targets.mjs';

function alter(t,features,part){
  const {a,b}=t;
  const {origins,label,...rest}=features;
  const sample=structuredClone({...t.sample,...rest});
  sample.pairs=origins.flatMap((v,i)=>origins.slice(i+1).map((other,j)=>
    [i,i+j+1,Number(v===other)]));
  delete sample.stamps;
  delete sample.labels;
  const privileged=expected(sample,origins,rules('allocate')[a],rules('maintain')[b]);
  return {sample,privileged,origins,label,part,a,b};
}
function spare(t){
  const parallel=[[1],[0],[1]],without=[[1],[0],[0]],need=[1,1],budget=2;
  const distinct=[0,1,2],alias=[0,1,1];
  return [
    {offers:without,need,budget,origins:distinct,label:'needed'},
    {offers:parallel,need,budget,origins:distinct,label:'alternative'},
    {offers:parallel,need,budget,origins:alias,label:'alias'},
    {offers:parallel,need,budget:1,origins:distinct,label:'impossible'}
  ].map(p=>alter(t,p,'stock'));
}
export function cases(){
  const rows=requests();
  for(const tests of rows){
    const extra=tests.filter(t=>t.newDomain&&['handoff','reverse'].includes(t.label));
    for(const t of extra)tests.push(...spare(t));
  }
  assert.equal(rows.flat().length,432);
  return rows;
}

// A separate destination after restart. Only the derived terms may be
// carried. Different length, original, arrangement, stock and numbering.
export function renewal(t,orientation){
  const left=[1,0,0,1,0,0,0],right=[0,1,1,0,0,0,0];
  const hold={people:7,original:3,affected:[2],frames:[left,left,right,right,right],
    authority:orientation?[[3,1]]:[[1,3]]};
  return alter(t,{hold,offers:[[0],[0],[1]],need:[2,1],budget:3,
    origins:[2,1,0],label:orientation?'forward':'backward'},'after');
}

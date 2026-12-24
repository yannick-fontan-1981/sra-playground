import assert from 'node:assert/strict';
import { casesFor,compare } from './contrasts.mjs';
import { evidence,read } from './harness.mjs';

const codes=['SB26','SKBN','HOLE'];
const modes=['filtered-generated','filtered-compartments'];
const views=['native','combined'];
function bands(r){
  const changes=[];
  for(const [i,d]of r.unified.decisions.entries()){
    if(i&&r.steps[i-1].level===r.steps[i].level){
      assert.deepEqual(d.reference,r.unified.decisions[i-1].reference);
      continue;
    }
    const {evidence,marks,provisional,origin,directions}=d.reference??{};
    changes.push({level:r.steps[i].level,at:i+1,evidence,marks,provisional,origin,directions});
  }
  return {changes};
}
const cases=views.flatMap(v=>casesFor(codes,modes,v));
const label='U58c-controls';
await compare(label,cases,modes[1],[],bands,{allTraces:true});
const {comparisons,trace}=read(evidence+label+'.json');
for(const code of codes){
  const [left,right,different,aligned]=comparisons.filter(r=>r.code===code);
  assert.equal(left.physical,right.physical);
  assert.equal(left.physical,aligned.physical);
  const reports=trace.filter(r=>r.code===code&&r.policy==='counted-'+modes[1]);
  assert.deepEqual(reports[0].changes.map(q=>q.evidence),reports[1].changes.map(q=>q.evidence));
  console.log(code,different.won,aligned.won,aligned.gestures);
}

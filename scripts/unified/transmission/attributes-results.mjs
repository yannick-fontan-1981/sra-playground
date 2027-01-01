// Rebuild the comparisons and test both the causal split and the
// intermediate forecasts, including the lawful uncertainty at credit.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,focus} from './incidence.mjs';
import {contrast} from './attributes.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

export const source='ea96ea23ada45a2639ebba0f33ae0511f278917a';
export const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U854b-'+k+'.json.gz');
const previous='docs/unified/evidence/U853b-general.json.gz';

function targeted({groups}){
  for(const code of focus){
    const [both,a,b,neither]=['joined','action','recurrence','neither'].map(k=>by(groups,k,code).won);
    assert.equal(both-a-b+neither,code==='LS20'?1:0);
  }
  const pupil=k=>by(groups,k,'LS20');
  assert.deepEqual(Object.keys(contrast).map(k=>pupil(k).won),
    [1,1,1,1,2,2,1,1,1,1,2,2,2,2,1,2,2,2]);
  assert.equal(pupil('blind').steps.length,39);
  for(const k of ['direct','compatible','reverse','flat','frozen','investigate','late'])
    assert.equal(pupil(k).hash,pupil('joined').hash);
  assert.equal(by(groups,'joined','LS19').hash,by(groups,'previous','LS19').hash);
  assert.equal(by(groups,'joined','LS19').events[20].proof.acquisition.stop,'no-compatible-transformation');
}
function general({groups,report}){
  const a=by(groups,'active','LS20'),e=by(groups,'empty','LS20');
  const p=by(groups,'passive','LS20');
  assert.deepEqual(a.cost,[17,47,2]);
  assert.equal(e.won,1);
  const event=(s,i)=>s.events[i-1];
  assert.equal(event(a,37).proof.acquisition.inferred[0].maps.length,2);
  assert.equal(event(a,40).proof.acquisition.planned,25);
  assert.equal(event(a,40).proof.acquisition.stock.remaining,21);
  const w=event(a,40).proof.project.basis[0];
  assert.deepEqual(w.marks.map(t=>t.at),[3,5,20]);
  assert.deepEqual(w.reference,w.marks[1].resulting);
  for(let i=40;i<=64;i++){
    const t=event(a,i);
    const r=t.review.reads.find(t=>t.relation==='registration');
    assert.equal(t.proof.project.effect,'conform');
    assert.equal(t.proof.project.steps.length,65-i);
    assert.equal(r.status,i===64?'unmeasured':'confirmed');
    if(i===42||i===44)assert.equal(r.revision.remaining,1);
    if(i===59)assert.equal(r.actual.stock.status,'restored');
    if(i<=42){
      const b=event(p,i).proof;
      assert.deepEqual(t.proof.candidates,b.candidates);
      assert.equal(t.proof.decision.preferred,b.decision.preferred);
      assert.notEqual(t.proof.decision.chosen,b.decision.chosen);
    }
  }
  const first=report.increment.differences.find(t=>t.code==='LS20').first;
  assert.equal(first.at,42);
  assert.equal(first.reference.command.d,1);
  assert.equal(first.tested.command.d,4);
  assert.equal(by(groups,'active','CATR').won,6);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});

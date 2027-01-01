// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {focus} from './incidence.mjs';
import {paired,contrast} from './combined.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='7216ad64a0240e4054b4f84b7805cf36dbf96dcc';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U855b-'+k+'.json.gz');
const previous='docs/unified/evidence/U854b-general.json.gz';

function targeted({groups}){
  const rr=k=>by(groups,k,'LS20');
  assert.deepEqual(Object.keys(contrast).map(k=>rr(k).won),
    [2,2,2,5,2,2,5,3,2,3,1,2,2,4,3,5,2,2,5,5,5,1,4,5]);
  for(const code of focus){
    const [both,a,b,neither]=['joined','material','extended','previous'].map(k=>by(groups,k,code).won);
    assert.equal(both-a-b+neither,code==='LS20'?3:0);
  }
  for(const k of ['direct','reverse','flat','unlimited'])
    assert.equal(rr(k).hash,rr('joined').hash);
  assert.equal(rr('oldview').steps.length,66);
  assert.equal(rr('orthogonal').steps.length,193);
  assert.equal(rr('optimistic').cost[3],45);
}
function general({groups}){
  const a=by(groups,'active','LS20');
  const e=i=>a.events[i-1];
  const observed=i=>e(i).review.reads.find(t=>t.relation==='registration');
  assert.deepEqual(a.cost,[17,47,44,51,50,11]);
  assert.equal(e(65).review.reads[0].revision.reopened.eligible,1);
  const initial=observed(75).actual.displacement,transferred=observed(107).actual.displacement;
  assert.equal(initial.fixed,5);
  assert.deepEqual(transferred.normal,[0,1]);
  assert.equal(transferred.space,8);
  assert.equal(transferred.observed,8);
  assert.equal(transferred.fixed,null);
  assert.deepEqual(e(107).proof.project.basis[0].at,observed(107).actual.p);
  assert.equal(e(110).review.reads[0].revision.next,'check-axis');
  const order=e(128).proof.acquisition.assignments.find(t=>t.order).order;
  for(const [j,at]of [127,129,131].entries()){
    const m=observed(at).actual;
    assert.deepEqual([...new Set(m.seen.filter(v=>v>=0))],[order[j][1]]);
    assert.equal(observed(at).status,j?'confirmed':'contradicted');
  }
  assert.equal(e(188).proof.acquisition.preserveClass.possibilities,2);
  assert.equal(e(188).proof.command.d,2);
  for(const t of [108,159,209])assert(e(t).review.credit);
  assert.equal(e(211).proof.acquisition.stop,'no-comparable-reading');
  for(const c of ['CATR','LOGI','LS19']){
    const r=by(groups,'active',c);
    assert.equal(r.won,({CATR:6,LOGI:2,LS19:1})[c]);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});

import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account} from '../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {support,terms,describe,freshProof,validateProof} from '../../src/gsa/knowledge/common/evidence-footprint.mjs';
import {apprentice} from '../../src/gsa/knowledge/common/acquire-footprint.mjs';
import {assessor} from '../../src/gsa/knowledge/common/carry-footprint.mjs';
import {instance,lessons,families,cases} from '../../scripts/unified/relational/continuity-domains.mjs';
import {semantic,acquire,validateSchool} from '../../scripts/unified/relational/footprint-school.mjs';
import {apply,scenes,audit} from '../../scripts/unified/relational/footprint-field.mjs';

function educate(domain,seed='dev',wrong=false){
  const a=apprentice();
  for(const {pool,test}of lessons(seed,domain)){
    const pick=a.choose(pool.map(t=>t.publicView),test);
    const r=pool[pick.which];
    a.receive(test&&wrong?!r.actual:r.actual);
  }
  return a.save();
}
test('The same obligation can enable a move or keep it forbidden',()=>{
  const m=families.map(t=>educate(t));
  assert.deepEqual(m.map(t=>t.projection.axes),[[0,1],[1,2],[0,2]]);
  assert(m.every(t=>t.projection.test==='includes'));
  assert.deepEqual(educate('loads','dev',true),freshProof());
  assert.throws(()=>validateProof({...m[0],evidence:[]}));
  assert.throws(()=>validateProof({...m[0],projection:{test:'same',axes:[1,1]}}));
  assert.throws(()=>validateProof({...m[0],confirmations:0}));
});
test('All bounded projections agree with independent consumable matches',()=>{
  for(const f of families)for(const {query:v}of cases('dev',f)){
    const b=account(),list=terms(b);
    const d=describe(v.publicView,b);
    for(const form of list)assert.equal(support(form,d,b),semantic(form,v.publicView));
  }
});
test('A triple can fail despite agreement of every pair, and excess can break an exact constraint',()=>{
  const u=instance('same','loads','weave','identity'),w=instance('same','loads','weave');
  assert.deepEqual(u.publicView,w.publicView);assert.notEqual(u.actual,w.actual);
  const a=instance('spare','dispatch','surplus','saturated');
  const b=instance('spare','dispatch','surplus');
  assert.deepEqual(a.publicView,b.publicView);assert.notEqual(a.actual,b.actual);
});
test('Challenge the proposed transfer and abandon it upon disproof',()=>{
  const x=assessor(educate('loads'));
  const u=instance('case','loads','weave','identity');
  const v=instance('other','loads','as-is','identity');
  const p=x.ask([v.publicView,u.publicView],u.publicView);
  assert.equal(p.which,1);
  assert.throws(()=>x.judge(v.publicView));
  assert.equal(x.receive(u.actual).rejected,true);
  assert.equal(x.judge(u.publicView).action,u.actual);
  assert.throws(()=>x.receive(true));
});
test('A hidden anchor cannot be manufactured by counting',()=>{
  const x=assessor(educate('loads'));
  const u=instance('case','dispatch','weave','masked');
  assert.equal(x.judge(u.publicView).action,null);
  const y=assessor(freshProof());
  const t=instance('t','loads','drop');
  for(let n=0;n<4;n++){
    y.ask([t.publicView],u.publicView);
    y.receive(t.actual);
  }
  assert.throws(()=>y.ask([t.publicView],u.publicView));
});
test('Training, frozen reading, late withdrawal and sealed replay are separate',async()=>{
  const first=await acquire('sample');
  const {memory}=validateSchool('sample',first);
  const data=scenes('small').filter((v,i)=>i%20<2);
  const r=await apply(memory,data);
  assert.notEqual(r.manifest.seal,first.manifest.seal);
  const review=audit(data,r,memory);
  assert.equal(review.A.trace,review.restart.trace);
  assert.equal(review.A.operations,review.shadow.operations);
  assert.equal(review.cold.trace,review.backToCold.trace);
  assert(review.A.peak<=32);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { contactChoice, theories } from '../../src/gsa/contact-choice.mjs';
import { ReactionStudy,simulate } from '../../src/gsa/reaction-study.mjs';
import { projection } from '../../scripts/unified/motor-experiences.mjs';

const unit={reach:1,spread:false},paired={reach:1,spread:true};
const prior=[unit,paired].map(m=>({kind:'displacement',...m}));
const floor=new Set(Array.from({length:24},(_,i)=>[i%6,Math.floor(i/6)].join()));
const start={at:'2,2',boxes:['2,1','4,2'],seen:0};
const goal={floor,targets:new Set(['3,1','5,2'])};
const simulateHere=(s,d,m)=>simulate(s,d,floor,m);
const priorPath=[{d:0,interaction:'push',after:simulateHere(start,0,unit)}];

test('multiple proposals are distinct effects, not votes from repeated frames',()=>{
  const sample={motif:unit,opening:'same-image'};
  assert.deepEqual(projection([sample,sample,sample]),[]);
  assert.deepEqual(projection([sample,{...sample,opening:'different'}]),prior.slice(0,1));
  assert.equal(theories([...prior,...prior]).length,2);
  assert.throws(()=>theories([{kind:'displacement',spread:true,reach:0}]));
});
test('no extra information or an incomplete search cannot change the first experiment',()=>{
  assert.equal(contactChoice(goal,start,35,priorPath,[unit],simulateHere),undefined);
  assert.equal(contactChoice(goal,start,35,priorPath,[unit,paired],simulateHere,1),undefined);
  const study=new ReactionStudy({options:{reactions:{anticipate:true},displacements:prior.slice(0,1)}});
  assert.equal(study.preview(goal,start,35,priorPath),undefined);
});
test('select an accessible alternative preserving more possible ways to finish',()=>{
  const study=new ReactionStudy({options:{reactions:{anticipate:true},displacements:prior}});
  const advice=study.preview(goal,start,35,priorPath);
  assert(advice.record.changed);
  assert(advice.record.selected.feasible>advice.record.prior.feasible);
  assert(advice.record.selected.estimates[0]>0);
  let state=start;
  for(const step of advice.path){
    state=simulateHere(state,step.d,unit);
    assert.deepEqual(state,step.after);
  }
  assert.equal(study.preview(goal,start,35,priorPath),undefined);
  study.boundary();
  assert.deepEqual(study.preview(goal,start,35,priorPath),advice);
});

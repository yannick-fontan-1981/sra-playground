import assert from 'node:assert/strict';
import test from 'node:test';
import {conditionFamily,assess,responseAt} from '../../src/gsa/factors/condition-branches.mjs';
import {couple,subjectValue} from '../../src/gsa/factors/condition-pairs.mjs';
import {mixed,paired} from '../../scripts/unified/condition-pairs.mjs';

const one=(active,material)=>({any:active+material,active,material});
const base=()=>conditionFamily(2,{subjects:['any','active','material']});
test('separate silent readings do not refute an interaction, the missing corner can',()=>{
  const series=[one(0,0),one(1,0),one(0,0),one(0,1),one(0,0)];
  const journal=series.slice(1).map((_,i)=>({history:series.slice(0,i+2),changed:false}));
  const model=couple(base(),['active','material']);
  const both=model.children.find(t=>t.bindings.subject.bits==='0001'&&!t.bindings.delay);
  assert(both);
  assert(assess(model,journal).accepted.some(x=>x.child===both));
  const trial={history:[one(0,1),one(1,1)],changed:false};
  assert.equal(responseAt(both,2,trial.history),true);
  assert(assess(model,journal.concat(trial)).rejected.some(x=>x.child===both));
  assert.equal(subjectValue(both.bindings.subject,{active:1},2),undefined);
  assert.equal(subjectValue(both.bindings.subject,{active:1,material:0},2),0);
});
test('five coupled changes suffice up to complementary absolute polarities',()=>{
  const a=base(),b=paired(2,{subjects:['any','active','material']});
  assert.equal(b.children.length-a.children.length,10);
  assert.deepEqual(b.children.slice(0,a.children.length),a.children);
  const c=couple(a,['active','material'],{limit:a.children.length+1});
  assert(c.truncated);
  for(let k=2;k<7;k++){
    const q=mixed(k,true);assert(q.some(t=>t.full.some(x=>x.active&&x.material)));
    for(const step of q){
      assert.equal(step.cost+step.restore,step.full.length);
      assert(step.full.every(x=>x.any<=k));assert.equal(step.full.at(-1).any,0);
    }
  }
});

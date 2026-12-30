import test from 'node:test';
import assert from 'node:assert/strict';
import {inverseSlot,changeInParticipation} from '../../src/gsa/factors/participation-change.mjs';

const step=(reading,subject,other)=>({subject,other,reading,relation:['worker','team']});
function trial(){
  const closed=step('private',1,3),open=step('shared',1,3);
  return {untreated:{input:'publish',before:closed,after:step('private',2,3)},
    intervention:{input:'delegate',before:structuredClone(closed),after:open},
    treated:{input:'publish',before:structuredClone(open),after:step('shared',2,4)}};
}
test('the intervention can enable participation, disable it or leave two independently changing actors',()=>{
  const t=trial();
  assert(changeInParticipation(t).enabled);
  const {untreated,treated,intervention:{input,before,after}}=t;
  assert(changeInParticipation({untreated:treated,treated:untreated,intervention:{input,before:after,after:before}}).disabled);
  t.treated.after.other=3;
  assert.equal(changeInParticipation(t).status,'same');
});
test('moving the participants, changing both commands or omitting a transition blocks causal attribution',()=>{
  for(const change of [
    t=>t.untreated.before.other=4,t=>t.intervention.before.subject=5,
    t=>t.intervention.after=undefined,t=>t.treated.input='replace',
    t=>t.untreated.after.subject=0,t=>t.treated.before.reading='trial',
    t=>t.treated.after.other=null,t=>t.intervention=undefined
  ]){
    const t=trial();change(t);
    assert.notEqual(changeInParticipation(t).status,'changed');
  }
});
test('one remaining inverse assignment is only a suggestion',()=>{
  const invert=p=>p.map(v=>v?-v:0);
  const names=['red','gold','azure','bronze'];
  const m=new Map([['red',[0,3]],['gold',[4,0]],['azure',[0,-3]]]);
  assert.deepEqual(inverseSlot(names,m,invert),{input:'bronze',predicted:[-4,0]});
  assert.equal(inverseSlot([...names,'extra'],m,invert),undefined);
  m.set('bronze',[-4,0]);assert.equal(inverseSlot(names,m,invert),undefined);
});

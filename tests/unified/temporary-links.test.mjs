import assert from 'node:assert/strict';
import test from 'node:test';
import {assign,evidence,influences,success} from '../../src/gsa/factors/interventions.mjs';
import {corridors,joinedConflict} from '../../src/gsa/factors/temporary-links.mjs';
import {evaluateConduits} from '../../scripts/unified/transfer-conduits.mjs';

function study(spec,state,form){
  const h=evidence();if(form)h.forms.set('assignment',[form]);
  return assign(spec,state,h,{relayTrials:true});
}
function discharge(spec,state,trial){
  for(const step of trial.path){
    if(step.select!=null){state={...state,active:step.select};continue}
    const mask=influences(spec.neighbors,state.values,spec.needs,step.variable).predictions[trial.form];
    assert.deepEqual(step.mask,mask);assert.equal(step.value,state.active);
    state={...state,values:state.values.map((v,i)=>mask.includes(i)?state.active:v)};
  }
  assert(success(spec.needs,state.values));
}
test('deep relay generation does not require that the first mutation help on its own',()=>{
  const spec={needs:[3,2,2,3],alphabet:[1,2,3],neighbors:[[1],[0,2],[1,3],[2]]};
  const state={values:[1,2,2,1],active:1};
  assert(corridors(spec,state).proposals.some(t=>t.path.join()==='1,2'));
  assert(corridors(spec,state,{width:1}).proposals.length===0);
  const p=study(spec,state,'filtered');
  discharge(spec,state,p);
  assert.equal(p.path.length,3);
  assert(p.conduits.attempts.every(t=>t.cost>=p.path.length));
});
test('only an inseparable equal component forbids a future separation',()=>{
  const spec={needs:[2,3,2],alphabet:[1,2,3],neighbors:[[1],[0,2],[1]]};
  const state={values:[1,1,1],active:2};
  assert(joinedConflict(spec,state.values));assert.equal(study(spec,state,'flood'),undefined);
  const t=study(spec,state,'filtered');
  discharge(spec,state,t);
  const middle=t.conduits.proof.stations[0].via;
  assert.deepEqual(middle,[{medium:1,lost:[2]}]);
  assert.equal(joinedConflict({...spec,neighbors:[[1],[2],[]]},state.values),undefined);
});
test('a third setting can avoid an irreversible accidental merger',()=>{
  const spec={needs:[1,2],alphabet:[0,1,2],neighbors:[[1],[0]]};
  const state={values:[2,1],active:0};
  const solution=study(spec,state,'flood');
  assert(solution.staging);
  discharge(spec,state,solution);
  assert(solution.path.some(t=>t.value===0));
  assert.equal(study({...spec,alphabet:[1,2]},state,'flood'),undefined);
});
test('with no causal evidence retain the old action, use a learned condition to change the route',()=>{
  const report=evaluateConduits(11,775931).summary.result;
  assert.equal(report.totals[0].served,report.totals[2].served);
  assert.equal(report.totals[3].wrong,0);assert.equal(report.composition[1],0);
  assert(report.totals[3].conflicts>0);
});

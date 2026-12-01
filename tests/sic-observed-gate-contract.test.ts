import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyGateLaws, observeGateLaws, projectGateStates, gateExpectations, verifyGateExpectations,
  type GateObservation } from '../src/sic/observed-gate-contract.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const view=(held:boolean,open:boolean|undefined):GateObservation=>({
  controls:{pad:{accent:37,held}},gates:{passage:{accent:37,open}},
});

test('a public isolated contrast changes the prediction after actor or load handoff',()=>{
  const memory=emptyGateLaws();
  observeGateLaws(memory,view(false,false),view(true,true),'released','pressed');
  assert.deepEqual(memory.laws.passage,{control:'pad',accent:37,closedWhenPressed:false,evidence:['released','pressed']});
  assert.equal(projectGateStates(view(true,true),memory,new Set(['pad'])).passage,true);
  assert.equal(projectGateStates(view(true,true),memory,new Set()).passage,false);
  // The input is occupancy, not the identity of the holder. Another actor or a
  // load that preserves pressure preserves the same observed condition.
  assert.equal(projectGateStates(view(true,true),memory,new Set(['pad'])).passage,true);
});

test('release can open a passage; there is no global preserve-pressure rule',()=>{
  const memory=emptyGateLaws();
  observeGateLaws(memory,view(true,false),view(false,true),'closed-under-weight','released-open');
  assert.equal(memory.laws.passage?.closedWhenPressed,true);
  assert.equal(projectGateStates(view(false,true),memory,new Set()).passage,true);
  assert.equal(projectGateStates(view(false,true),memory,new Set(['pad'])).passage,false);
});

test('initial openness is not carried through an unmeasured pressure change',()=>{
  assert.equal(projectGateStates(view(true,true),undefined,new Set(['pad'])).passage,true);
  assert.equal(projectGateStates(view(true,true),undefined,new Set()).passage,undefined);
  const a=gateExpectations(view(true,true),{passage:true},{passage:undefined});
  assert.equal(verifyGateExpectations(view(false,false),a,'after'),null);
});

test('confounded or ambiguous controls do not establish a single-input law',()=>{
  for(const accent of [37,91]){
    const memory=emptyGateLaws(), before=view(false,false), after=view(true,true);
    before.controls.other={accent,held:false};after.controls.other={accent,held:accent!==37};
    observeGateLaws(memory,before,after,'before','after');
    assert.deepEqual(memory.laws,{});
  }
  const memory=emptyGateLaws();
  observeGateLaws(memory,view(false,undefined),view(true,true),'covered-gate','open-gate');
  assert.deepEqual(memory.laws,{});
});

test('a refutation is scoped to its gate and cannot be overwritten by a fresh contrast',()=>{
  const memory=emptyGateLaws();
  observeGateLaws(memory,view(false,false),view(true,true),'before','after');
  memory.laws.other={control:'different-pad',accent:91,closedWhenPressed:true,evidence:['prior','return']};
  observeGateLaws(memory,view(true,true),view(true,false),'after','contradiction');
  assert.equal(memory.laws.passage,undefined);
  assert.equal(memory.refuted.passage?.reference,'contradiction');
  assert.ok(memory.laws.other);
  observeGateLaws(memory,view(false,false),view(true,true),'repeated-before','repeated-after');
  assert.equal(memory.laws.passage,undefined);
  assert.ok(memory.laws.other);
});

test('a remote contradiction fails even if the moving actor reaches its predicted tile',()=>{
  const expected=gateExpectations(view(true,true),{passage:true},{passage:true});
  assert.equal(verifyGateExpectations(view(true,true),expected,'before'),true);
  assert.equal(verifyGateExpectations(view(true,false),expected,'after'),false);
  assert.equal(verifyGateExpectations(view(true,undefined),expected,'after'),null);
});

test('occluded gate expectations survive the actual native JSON persistence boundary',()=>{
  assert.throws(()=>splitNativeState({steps:[{arrivalGates:[{gate:'passage',accent:37,before:true,after:undefined}]}]},
    'gate-contract-regression'),/Native state requires explicit JSON values/,
  'A plain JSON.stringify check would silently omit the undefined property and miss this regression');
  for(const [before,after] of [[true,undefined],[undefined,false],[undefined,undefined]] as const){
    const expectations=gateExpectations(view(true,undefined),{passage:before},{passage:after});
    assert.deepEqual(expectations,[{gate:'passage',accent:37,before:before??null,after:after??null}]);
    const plan={steps:[{arrivalGates:expectations}]};
    const split=splitNativeState(plan,'gate-contract-regression');
    const fragments=new Map(split.fragments.map(fragment=>[fragment.id,fragment.value]));
    assert.deepEqual(hydrateNativeState(split.root,id=>fragments.get(id)),plan);
    assert.equal(verifyGateExpectations(view(true,undefined),expectations,'before'),null);
    assert.equal(verifyGateExpectations(view(true,undefined),expectations,'after'),null);
  }
});

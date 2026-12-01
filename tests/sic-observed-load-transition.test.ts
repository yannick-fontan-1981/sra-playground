import assert from 'node:assert/strict';
import test from 'node:test';
import { observedLoadTransition,conditionalLoadRisk,type LoadPlacement,type LoadEffectWitness,type LoadTransitionWorld } from '../src/sic/observed-load-transition.ts';
import { projectGateStates,type GateObservation,type GateLawMemory } from '../src/sic/observed-gate-contract.ts';

const motor={command:'move-south',axis:[0,1] as const,evidence:['public-motor-return']};
const pose:LoadPlacement={actors:[{id:'worker',cell:'0,0',context:'actor-body-A'}],loads:[{id:'load',cell:'0,-1',context:'cargo-body-X'}]};
const pull:LoadEffectWitness={actorContext:'actor-body-A',loadContext:'cargo-body-X',motion:'pull',capacity:1,evidence:['public-load-displacement-return']};
function world(initial:LoadPlacement,effects:readonly LoadEffectWitness[]=[],gate=true):LoadTransitionWorld {
  const held=(state:LoadPlacement)=>new Set([...state.actors,...state.loads].filter(item=>item.cell==='0,0').map(item=>item.cell));
  const view:GateObservation={controls:{'0,0':{accent:4,held:held(initial).size>0}},
    gates:gate?{'0,1':{accent:4,open:held(initial).size>0}}:{}};
  const laws:GateLawMemory={laws:{'0,1':{accent:4,control:'0,0',closedWhenPressed:false,evidence:['pressed-view','released-view']}},refuted:{}};
  const projected=(state:LoadPlacement)=>projectGateStates(view,laws,held(state));
  return {effects,traversable:(cell,state)=>{
    const [x,y]=cell.split(',').map(Number);
    return Math.abs(x!)<=4&&Math.abs(y!)<=4&&(!(cell in view.gates)||projected(state)[cell]===true);
  },guard:(before,after)=>{
    const closing=[...after.actors,...after.loads].some(item=>projected(after)[item.cell]===false);
    return {admitted:!closing,reason:closing?'observed_gate_would_close_on_occupant':'conditional_occupancy_preserved',
      evidence:['pressed-view','released-view']};
  }};
}

test('an unknown withdrawal exposes its conditional closing risk without admitting it',()=>{
  const inquiry=observedLoadTransition(world(pose),pose,'worker',motor);
  assert.equal(inquiry?.kind,'inquiry');
  if(inquiry?.kind!=='inquiry')return;
  assert.equal(inquiry.admitted,false);
  assert.deepEqual(inquiry.outcomes.map(row=>[row.hypothesis,row.guard.admitted]),[['load_stays',false],['load_moves',true]]);
  assert.equal(conditionalLoadRisk(inquiry).certainty,'conditional_on_load_response');
  assert.equal(conditionalLoadRisk(inquiry).admissionUnchanged,false);
});

test('a measured same-actor same-load effect permits the load to maintain pressure',()=>{
  const step=observedLoadTransition(world(pose,[pull]),pose,'worker',motor);
  assert.equal(step?.kind,'measured');
  if(step?.kind!=='measured')return;
  assert.equal(step.after.actors[0]?.cell,'0,1');
  assert.equal(step.after.loads[0]?.cell,'0,0');
  assert.ok(step.evidence.includes('public-load-displacement-return'));
  assert.ok(step.evidence.includes('released-view'));
  assert.equal(pose.actors[0]?.cell,'0,0','planning does not mutate the acquired placement');
});

for(const mismatch of ['actor','load'])test('an incompatible '+mismatch+' context does not authorize displacement',()=>{
  const effect={...pull,...(mismatch==='actor'?{actorContext:'actor-body-B'}:{loadContext:'cargo-body-Y'})};
  const result=observedLoadTransition(world(pose,[effect]),pose,'worker',motor);
  assert.equal(result?.kind,'inquiry');
  assert.equal(result?.kind==='inquiry'&&result.admitted,false);
});

test('a witnessed stationary load keeps the closing consequence blocking',()=>{
  const noPull:LoadEffectWitness={...pull,motion:'no_pull',evidence:['actor_moved_load_stayed']};
  assert.equal(observedLoadTransition(world(pose,[noPull]),pose,'worker',motor),undefined);
});

test('an unknown push on safe visible ground produces an admissible causal question',()=>{
  const initial:LoadPlacement={actors:[{id:'worker',cell:'0,-2',context:'actor-body-A'}],loads:pose.loads};
  const result=observedLoadTransition(world(initial,[],false),initial,'worker',motor);
  assert.equal(result?.kind,'inquiry');
  if(result?.kind!=='inquiry')return;
  assert.equal(result.admitted,true);
  assert.equal(result.outcomes[0]?.after,initial,'a failed push may leave the actor and load unchanged');
  assert.equal(result.outcomes[1]?.after.loads[0]?.cell,'0,0');
});

test('an observed push composes a load change only within its measured capacity',()=>{
  const initial:LoadPlacement={actors:[{id:'worker',cell:'0,-3',context:'actor-body-A'}],
    loads:[{id:'first',cell:'0,-2',context:'cargo-body-X'},{id:'second',cell:'0,-1',context:'cargo-body-X'}]};
  const one:LoadEffectWitness={...pull,motion:'push',capacity:1};
  assert.equal(observedLoadTransition(world(initial,[one],false),initial,'worker',motor),undefined);
  const two:LoadEffectWitness={...one,capacity:2,evidence:['public-two-load-return']};
  const step=observedLoadTransition(world(initial,[two],false),initial,'worker',motor);
  assert.equal(step?.kind,'measured');
  if(step?.kind==='measured')assert.deepEqual(step.after.loads.map(load=>load.cell),['0,-1','0,0']);
});

test('a direction without an observed motor return supplies no transition',()=>{
  assert.equal(observedLoadTransition(world(pose,[pull]),pose,'worker',{...motor,evidence:[]}),undefined);
});

test('present Undo availability is not an admission condition',()=>{
  const availableNow=Object.assign(world(pose),{canUndo:true});
  const result=observedLoadTransition(availableNow,pose,'worker',motor);
  assert.equal(result?.kind,'inquiry');
  assert.equal(result?.kind==='inquiry'&&result.admitted,false);
});

test('contradictory effects remain a question and cannot silently authorize the positive branch',()=>{
  const negative={...pull,motion:'no_pull' as const,evidence:['contrary-public-return']};
  for(const effects of [[pull,negative],[negative,pull]]){
    const inquiry=observedLoadTransition(world(pose,effects),pose,'worker',motor);
    assert.equal(inquiry?.kind,'inquiry');
    if(inquiry?.kind==='inquiry')assert.equal(inquiry.admitted,false);
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmRemoteBarrier } from '../src/sic/remote-phase-barrier.ts';
import { handoffWorld, commuteHandoff, resumeHandoff } from '../src/sic/relay-handoff-search.ts';
import { relaySingleSteps, relayTransitionKey } from '../src/sic/observed-relay-plan.ts';
import { planCargoHandoff } from '../src/sic/relay-cargo-handoff.ts';
import { grow, phasePlateau, varyJunctions } from '../scripts/sic-handoff-curriculum.mjs';

function lanes() {
  const controls=[[{action:'east',axis:1}],[{action:'east',axis:1}]];
  const model={controls,floor:new Set([65,66,67,68,129,130,131,132]),water:new Set(),goals:[67,131],
    gates:[],arms:[],capacity:[0,0],plate:null,trigger:'',activeActor:0};
  const start={actors:[65,129],loads:[],reflectors:[],supports:[]};
  return {model,start};
}
function stepsFor(model,start,order){
  const steps=[];
  for(const actor of order){
    const step=relaySingleSteps(model,steps.at(-1)?.after??start).find(e=>e.actor===actor&&e.action==='east');
    assert.ok(step);steps.push(step);
  }
  return steps;
}
test('consecutive controller turns save two selections and keep the entire final pose',()=>{
  const {model,start}=lanes(), steps=stepsFor(model,start,[0,1,0,1]);
  const optimized=commuteHandoff(handoffWorld(model,start),steps,30);
  assert.deepEqual(optimized.steps.map(s=>s.actor),[0,0,1,1]);
  assert.deepEqual(optimized.steps.at(-1).after,steps.at(-1).after);
  assert.deepEqual(commuteHandoff(handoffWorld(model,start),steps,0).steps,steps);
});
test('a local contradicted move blocks the cheaper interleaving',()=>{
  const {model,start}=lanes(),steps=stepsFor(model,start,[0,1,0,1]);
  model.refuted=new Set([relayTransitionKey(steps[0].after,0,'east')]);
  const optimized=commuteHandoff(handoffWorld(model,start),steps,30);
  for(const step of optimized.steps)assert.ok(relaySingleSteps(model,step.before).some(e=>e.actor===step.actor&&e.action===step.action));
  assert.notDeepEqual(optimized.steps.map(s=>s.actor),[0,0,1,1]);
  assert.deepEqual(optimized.steps.at(-1).after,steps.at(-1).after);
});
test('release an isolated actor only with its own measured cargo interaction',async()=>{
  const m={floor:new Set([65,68,69,70,71,131]),water:new Set([66,67]),goals:[70,71],plate:null,gates:[],arms:[],
    controls:[[{action:'east',axis:1}],[{action:'east',axis:1}]],activeActor:0,
    capacity:[0,1],exchanges:[{cargo:'witness'},undefined],trigger:'reflect'};
  const s={actors:[65,71],reflectors:[],loads:[68],supports:[]};
  const plan=()=>planCargoHandoff(m,s,0,{yieldControl:async()=>{}});
  const path=await plan();assert.equal(path.length,1);assert.deepEqual(path[0].after.actors,[68,71]);
  assert.deepEqual(path[0].after.loads,[65]);m.exchanges[0]=undefined;assert.equal(await plan(),undefined);
});
test('compose ordered, conjunctive and alternative stages, preserve both budgets',()=>{
  let seq=[[]];for(let i=0;i<5;i++)seq=grow(seq);
  assert.equal(new Set(seq.map(x=>x.join())).size,2520);
  const branches=varyJunctions([['exchange','peer']]).flat();assert.ok(branches.includes('cargo|exchange'));assert.ok(branches.includes('cargo&exchange'));
  const {model,start}=lanes(),cap={states:40,actions:8,width:6};
  const result=resumeHandoff(handoffWorld(model,start),['exchange|peer','arrival'],cap);
  assert.ok(result.solved&&result.expanded<=cap.states);
  assert.deepEqual(result.steps.at(-1).after.actors,model.goals);
});

test('a load-like mark needs two opposite measured returns from the same controlled site',()=>{
  const off={control:4,cell:17,pressed:false,solid:false,before:'striped',after:'empty',from:'r1',to:'r2'};
  const on={control:4,cell:17,pressed:true,solid:true,before:'empty',after:'striped',from:'r2',to:'r3'};
  assert.equal(confirmRemoteBarrier(undefined,off),undefined);
  for(const change of [{cell:18},{control:5},{to:'r2'},{solid:false},{after:'other'}])
    assert.equal(confirmRemoteBarrier(off,{...on,...change}),undefined);
  assert.deepEqual(confirmRemoteBarrier(off,on),{control:4,closedWhenPressed:true,closed:'striped',open:'empty',evidence:['r1','r2','r2','r3']});
});

test('open a new structural family only after the recorded phase plateau',()=>{
  const before={policy:{before:'both',after:'both'}};
  const after={...before,previousFailures:4,repaired:0,wins:75,total:80};
  assert.equal(phasePlateau([before,after]),true);
  for(const fields of [{repaired:2},{previousFailures:0},{wins:80},{policy:{before:'features'}}])
    assert.equal(phasePlateau([before,{...after,...fields}]),false);
  assert.equal(phasePlateau([after]),false);
});

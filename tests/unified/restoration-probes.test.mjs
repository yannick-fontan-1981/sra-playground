import test from 'node:test';
import assert from 'node:assert/strict';
import {signature,bench} from '../../scripts/unified/interventions.mjs';
import {questions,central,restartAt} from '../../scripts/unified/restoration-probes.mjs';

const frame=x=>'0'.repeat(18)+x+'0'.repeat(45);
const state=(x,d)=>({w:8,h:8,menu:[1,2,3,4],frame:frame(x),d,credit:false});
const initial=[state(0,1),state(1,2),state(2,1),state(3,3),state(4,2),state(3,4)];
const silence={index:3,frame:frame(3),after:'contrast',same:false,credit:false};
test('a prior response and a later refusal must concern the same intervention',()=>{
  const select=(events,r=silence)=>questions({events},[r]);
  assert.deepEqual(select(initial),[{index:3,start:0,target:4,failed:'contrast',candidates:[2]}]);
  assert.deepEqual(select(initial,{...silence,same:true}),[]);
  assert.deepEqual(select(initial,{...silence,credit:true}),[]);
  assert.deepEqual(select(initial,{...silence,frame:frame(5)}),[]);
  const missed=initial.map(t=>({...t}));
  missed[4].d=4;
  assert.deepEqual(select(missed),[]);
});
test('the programme can choose another preparation without changing the list of candidates',()=>{
  const reference=questions({events:initial},[silence]);
  const altered=structuredClone(initial);
  altered[3].d=1;
  altered[4].frame=frame(7);
  assert.deepEqual(questions({events:altered},[silence]),reference);
  altered[1].credit=true;
  assert.deepEqual(questions({events:altered},[silence]),[]);
  altered[1].credit=false;
  altered[1].d='undo';
  assert.deepEqual(questions({events:altered},[silence]),[]);
});
test('a change of frame size and a change restricted to the rim have different status',()=>{
  assert.equal(central(frame(1),'9'+frame(1).slice(1),8),false);
  assert.equal(central(frame(2),frame(1),8),true);
  assert.equal(central(frame(3),'0',8),undefined);
});
// Each image is included in the evidence. Skipping over a mismatch just
// because the final observation looks right would contaminate the trial.
const scene=(x,l=2)=>({frame:[[x]],level:l,levelsCompleted:l-1,state:'NOT_FINISHED',availableActionIds:[1,2]});
function prefix(states){
  const m={code:'synthetic',opening:signature(scene(0,1)),steps:[1,2,3,4].map(i=>({
    level:i===1?1:2,action:1,after:signature(scene(i))}))};
  const paid=[];
  const h={send:async command=>{paid.push(command.type);return states.shift()}};
  return {m,paid,tools:bench(h,m)};
}
test('a verified reset repeats just the current episode up to the experiment',async()=>{
  const {m,paid,tools}=prefix([scene(1),scene(2),scene(3)]);
  const r=await restartAt(m,3,tools);
  assert.equal(r.restoration,'reset');
  assert.deepEqual(paid,['reset','action','action']);
  assert.equal(tools.costs.paid,3);
  assert.equal(tools.costs.repeated,2);
  assert.equal(tools.costs.reset,1);
  assert.equal(tools.costs.attempted,1);
  const corrupted=prefix([scene(1),scene(9),scene(3)]);
  await assert.rejects(restartAt(corrupted.m,3,corrupted.tools),/no longer reproduced/);
});
test('a reset to a different opening requires rebuilding from the very first image',async()=>{
  const {m,paid,tools}=prefix([scene(3),scene(0,1),scene(1),scene(2),scene(3)]);
  const r=await restartAt(m,3,tools);
  assert.equal(r.restoration,'prefix');
  assert.deepEqual(paid,['reset','load','action','action','action']);
  assert.equal(tools.costs.paid,4);
  assert.equal(tools.costs.rebuild,1);
  assert.equal(tools.costs.reset,0);
});

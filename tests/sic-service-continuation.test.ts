import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { TrioPuzzleSession, compileLevel, initialState, stepDetailed, circuitPressed } from '../experiments/sinking-star-ss19/src/core.ts';

const fixture=JSON.parse(await readFile(new URL('./fixtures/sic-service-continuation-public.json',import.meta.url),'utf8'));
const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const same=(a:any,b:any)=>a.x===b.x&&a.y===b.y;
const point=(value:string)=>{const [x,y]=value.split(',').map(Number);return{x,y};};
async function rig(after=17) {
  const checkpoint=fixture.checkpoints['after'+after];assert.ok(checkpoint);
  const world=new TrioPuzzleSession([fixture.fixture.spec],'LAB0'),model=compileLevel(fixture.fixture.spec);
  let physical=initialState(model),revision=after+1;
  for(const row of fixture.commands.slice(0,after)){
    assert.equal(hash(world.observe().frame),row.before);
    if(row.command.method==='reset'){world.reset();physical=initialState(model);}
    else{world.action(row.command.id,row.command.data??undefined);physical=stepDetailed(model,physical,row.command.id,row.command.data??undefined).state;}
    assert.equal(hash(world.observe().frame),row.after);
  }
  const family=createObservedActorComposition(undefined,true);family.restore(structuredClone(checkpoint.memory));
  const scope=checkpoint.current.observation.observation_ref.split(':epoch:')[0];
  const observe=async()=>{
    const board=world.observe(),packet={...checkpoint.current.packet,frame_rows:board.frame,
      frame_hash:await publicFrameHash(board.frame),state:board.state,levels_completed:board.levelsCompleted};
    return{packet,observation:await measureNativeObservation(packet,revision,scope)};
  };
  const propose=async()=>{const current=await observe();return family.propose(current.observation,current.packet.frame_rows,[],96-revision+1);};
  const act=async(command:any,proposal?:any)=>{
    const before=await observe(),prior=physical;
    if(proposal)assert.equal((await family.before(proposal,0,before.packet,before.observation)).admitted,true);
    const id=Number(command.action_ref.slice(6)),detail=stepDetailed(model,physical,id,command.data);
    physical=detail.state;world.action(id,command.data);revision++;
    const after=await observe();
    const outcome=proposal?await family.after(proposal,0,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows):null;
    if(proposal)await family.record(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,proposal,0,[]);
    else await family.observePublicOutcome?.(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,[]);
    const state=family.state(),graph=splitNativeState(state,'service-continuation');
    const fragments=new Map(graph.fragments.map(part=>[part.id,part.value]));
    assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),state);
    return{before,after,outcome,detail,prior,physical};
  };
  const exit=async()=>{
    const selection=await propose();assert.ok(selection?.steps[0]?.passageExit);
    const contract=selection.steps[0].passageExit;
    assert.notEqual(selection.steps[0].select,undefined);
    await act(selection.actions[0],selection);
    const movement=await propose();assert.ok(movement?.steps[0]?.passageExit);
    assert.equal(movement.steps[0].select,undefined);
    const result=await act(movement.actions[0],movement);
    assert.equal(result.outcome?.reason,'occupied_passage_exit_verified');assert.equal(result.outcome?.matched,true);
    assert.ok(result.detail.phases.some(phase=>phase.kind==='walk'&&phase.moves.some(move=>move.actor==='hero'
      &&same(move.from,point(contract.from))&&same(move.to,point(contract.to)))));
    return{...result,contract,movement};
  };
  return{family,world,model,observe,propose,act,exit,physical:()=>physical};
}

test('a newly verified protective exit opens a continuation instead of stopping on its preparatory pose cycle',async()=>{
  const run=await rig(),result=await run.exit();
  assert.equal(run.world.observe().state,'NOT_FINISHED');
  assert.equal(run.family.requestedStopReason?.(result.after.observation),null,
    'The exact received prefix matched its exit and then stopped on the old pose cycle');
  const next=await run.propose();assert.ok(next,'A compatible continuation must remain available');
  assert.equal((await run.family.before(next,0,result.after.packet,result.after.observation)).admitted,true);
});

test('a verified service does not restore a survey reference that immediately re-exposes its consumer',async()=>{
  const run=await rig(35),pending=structuredClone(run.family.state().battery!.pending),rows=structuredClone(run.family.state().battery!.rows);
  const result=await run.exit(),next=await run.propose();assert.ok(next);
  assert.notEqual(next.offer.battery?.phase==='return'&&next.offer.battery.anchor===pending.anchor,true,
    'The received operation 38 restores an exposed old reference instead of continuing after its service');
  assert.notEqual(next.steps[0]?.actor===result.contract.actor&&next.steps[0]?.to===result.contract.from,true);
  for(const [key,value]of Object.entries(rows))assert.deepEqual(run.family.state().battery!.rows[key],value,
    'Suspending a reference must retain all earlier measurements');
  assert.equal((await run.family.before(next,0,result.after.packet,result.after.observation)).admitted,true);
});

test('a selection alone neither discharges the condition nor clears its pose history',async()=>{
  const run=await rig(),prior=structuredClone(run.family.state()),p=await run.propose();assert.ok(p);
  const selected=await run.act(p.actions[0],p);
  assert.equal(selected.outcome?.reason,'passage_exit_controller_verified');
  assert.ok(run.family.state().pendingPassageExit);
  assert.deepEqual(run.family.state().motion?.visits,prior.motion?.visits);
  assert.deepEqual(run.family.state().battery?.pending,prior.battery?.pending);
});

test('a changed continuation premise refuses dispatch and retains the outstanding measurements',async()=>{
  const run=await rig(),selection=await run.propose();assert.ok(selection);
  await run.act(selection.actions[0],selection);
  const p=await run.propose();assert.ok(p);
  const current=await run.observe(),shape=run.family.state().shape!,target=point(p.steps[0].to!);
  const rows=structuredClone(current.packet.frame_rows);
  for(let y=0;y<shape.pitch;y++)for(let x=0;x<shape.pitch;x++)
    rows[shape.phase[1]+target.y!*shape.pitch+y]![shape.phase[0]+target.x!*shape.pitch+x]=shape.backing;
  const packet={...current.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)};
  const observed=await measureNativeObservation(packet,current.observation.revision,'changed-service-premise');
  const memory=structuredClone(run.family.state());
  assert.equal((await run.family.before(p,0,packet,observed)).admitted,false);
  assert.deepEqual(run.family.state().battery,memory.battery);
  assert.deepEqual(run.family.state().motion,memory.motion);
});

test('ordinary repeated motion still requests recovery after a protective service was completed',async()=>{
  const run=await rig();await run.exit();
  const directions=run.family.state().directions;
  const east=directions.find(d=>d.axis[0]===1&&d.axis[1]===0)!,west=directions.find(d=>d.axis[0]===-1&&d.axis[1]===0)!;
  let last=await run.observe();
  for(let i=0;i<6;i++){
    const action_ref=(i%2?west:east).action;
    const result=await run.act({action_ref,data:{}});last=result.after;
  }
  assert.equal(run.world.observe().state,'NOT_FINISHED');
  assert.equal(run.family.requestedStopReason?.(last.observation),'sic_observed_motion_cycle',
    'An achieved service must not make later true cycles immune');
});

test('repeating an already verified exit does not repeatedly restart the motion history',async()=>{
  const run=await rig(),first=await run.exit();
  const east=run.family.state().directions.find(d=>d.axis[0]===1&&d.axis[1]===0)!;
  let last=first.after;
  for(let lap=0;lap<3;lap++){
    // A separately observed return re-creates the same exposed pose. Rebind
    // the same measured exit to its current public observation, without a new
    // requirement or physical effect. Its new timestamp alone is no progress.
    await run.act({action_ref:east.action,data:{}});
    const current=await run.observe();
    const p={...first.movement,binding:{observation_ref:current.observation.observation_ref,level_epoch:current.observation.level_epoch}};
    const repeat=await run.act(p.actions[0],p);last=repeat.after;
    assert.equal(repeat.outcome?.matched,true);
    assert.equal(repeat.outcome?.reason,'occupied_passage_exit_verified');
  }
  assert.equal(run.family.requestedStopReason?.(last.observation),'sic_observed_motion_cycle');
});

test('a subsequent crossing under a held condition remains admissible',async()=>{
  const run=await rig(),result=await run.exit();
  const motor=run.family.state().directions.find(d=>d.axis[0]===1&&d.axis[1]===0)!;
  const command={action_ref:motor.action,data:{}};
  for(let i=0;i<2;i++){
    const current=await run.observe();
    assert.equal(await run.family.publicCommandCondition!(command,current.observation,current.packet.frame_rows),null);
    await run.act(command);
  }
  const consumer=run.physical().heroes.find(hero=>same(hero.at,run.model.goals[1]!));
  assert.ok(consumer,'The previously exposed consumer can cross and reach its goal');
  assert.equal(circuitPressed(run.model,run.physical(),run.model.gates[0]!.circuit),true);
  assert.equal(run.world.observe().state,'NOT_FINISHED');
  assert.notEqual(result.contract.from,result.contract.to);
});

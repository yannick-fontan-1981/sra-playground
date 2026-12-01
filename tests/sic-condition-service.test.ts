import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { emptyGateLaws, observeGateLaws, occupiedGateConditions } from '../src/sic/observed-gate-contract.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { reconstructConditionPrefix } from '../scripts/reconstruct-sic-condition-prefix.mjs';
import { TrioPuzzleSession, compileLevel, initialState, stepDetailed, circuitPressed, gateClosed } from '../experiments/sinking-star-ss19/src/core.ts';

const checkpoint=JSON.parse(await readFile(new URL('./fixtures/sic-condition-public-checkpoint.json',import.meta.url),'utf8'));
const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const at=(cell:string)=>{const [x,y]=cell.split(',').map(Number);return {x:x!,y:y!};};
const same=(a:any,b:any)=>a.x===b.x&&a.y===b.y;
function serializable(value:any) {
  const graph=splitNativeState(value,'condition-service-contract');
  const parts=new Map(graph.fragments.map(part=>[part.id,part.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>parts.get(id)),value);
}

// The evaluator reconstructs an existing public receipt. No map, role name,
// author action or physical state is supplied to the component.
async function rig() {
  const world=new TrioPuzzleSession([checkpoint.fixture.spec],'LAB0'),physicalWorld=compileLevel(checkpoint.fixture.spec);
  let physical=initialState(physicalWorld),previous=physical,revision=checkpoint.commands.length+1;
  for(const row of checkpoint.commands) {
    assert.equal(hash(world.observe().frame),row.before);
    if(row.command.method==='undo'){world.undo();physical=previous;}
    else {previous=physical;physical=stepDetailed(physicalWorld,physical,row.command.id,row.command.data??undefined).state;
      world.action(row.command.id,row.command.data??undefined);}
    assert.equal(hash(world.observe().frame),row.after);
  }
  const family=createObservedActorComposition(undefined,true);family.restore(checkpoint.memory);
  const scope=checkpoint.current.observation.observation_ref.split(':epoch:')[0];
  const observe=async()=>{
    const board=world.observe(),packet={...checkpoint.current.packet,frame_rows:board.frame,
      frame_hash:await publicFrameHash(board.frame),state:board.state,levels_completed:board.levelsCompleted};
    return {packet,observation:await measureNativeObservation(packet,revision,scope)};
  };
  const act=async(command:any,proposal?:any,index=0)=>{
    const before=await observe(),prior=physical;
    if(proposal)assert.equal((await family.before(proposal,index,before.packet,before.observation)).admitted,true);
    const detail=stepDetailed(physicalWorld,physical,Number(command.action_ref.slice(6)),command.data);
    physical=detail.state;world.action(Number(command.action_ref.slice(6)),command.data);revision++;
    const after=await observe();
    const result=proposal?await family.after(proposal,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows):null;
    if(proposal)await family.record(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,proposal,index,[]);
    else await family.observePublicOutcome?.(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,[]);
    serializable(family.state());
    return {before,after,result,detail,physicalBefore:prior,physicalAfter:physical};
  };
  const propose=async()=>{const current=await observe();return family.propose(current.observation,current.packet.frame_rows,[],96-revision+1);};
  return {family,world,physicalWorld,physical:()=>physical,observe,propose,act};
}

test('after exact terminal Undo, selection leads to a physically executed exit and keeps the holder',async()=>{
  const run=await rig();
  assert.deepEqual(run.family.state().arrivalGateLaws,{laws:{},refuted:{}});
  const before=await run.observe();
  const unsafe=await run.family.publicCommandCondition!({action_ref:'ACTION4',data:{}},before.observation,before.packet.frame_rows);
  assert.equal(unsafe?.admitted,false);
  assert.equal(unsafe?.condition.status,'unmeasured','No contrast means no learned polarity');
  const selection=await run.propose();assert.ok(selection);
  assert.equal(selection.offer.kind,'exit_occupied_passage_preserving_condition');
  assert.equal(selection.actions.length,1);
  const contract=selection.steps[0]!.passageExit!;
  assert.equal(contract.condition.status,'unmeasured');
  const consumer=run.physical().heroes.find(hero=>same(hero.at,at(contract.from)))!;
  const holder=run.physical().heroes.find(hero=>same(hero.at,at(contract.condition.control)))!;
  assert.ok(consumer&&holder&&consumer.kind!==holder.kind);
  serializable(selection);
  const clicked=await run.act(selection.actions[0],selection);
  assert.equal(clicked.result?.reason,'passage_exit_controller_verified');
  assert.ok(run.family.state().pendingPassageExit,'The click alone cannot discharge the condition');
  const movement=await run.propose();assert.ok(movement);
  assert.equal(movement.offer.kind,'exit_occupied_passage_preserving_condition');
  assert.equal(movement.steps[0]!.select,undefined,'The service must survive selection instead of restoring the survey reference');
  assert.equal(movement.steps[0]!.to,contract.to);
  serializable(movement);
  const moved=await run.act(movement.actions[0],movement);
  assert.equal(moved.result?.reason,'occupied_passage_exit_verified');
  assert.ok(moved.detail.phases.some(phase=>phase.kind==='walk'&&phase.moves.some(move=>move.actor==='hero'
    &&same(move.from,at(contract.from))&&same(move.to,at(contract.to)))),'A physical hero walk, not just matched:true');
  assert.deepEqual(run.physical().heroes.find(hero=>hero.kind===holder.kind)!.at,holder.at);
  assert.deepEqual(run.physical().heroes.find(hero=>hero.kind===consumer.kind)!.at,at(contract.to));
  assert.equal(run.family.state().pendingPassageExit,undefined);
  assert.deepEqual(run.family.state().arrivalGateLaws,{laws:{},refuted:{}},'Unchanged pressure is not a polarity experiment');
  assert.equal(run.world.observe().state,'NOT_FINISHED');

  // A separate evaluator contrast now releases the former holder. It is safe
  // because the passage is empty, and the passive observer acquires its own
  // actual input/output relation. This is not an autonomous win claim.
  const shape=run.family.state().shape!,control=at(contract.condition.control);
  await run.act({action_ref:'ACTION6',data:{x:shape.phase[0]+control.x*shape.pitch+1,y:shape.phase[1]+control.y*shape.pitch+1}});
  const release=await run.observe();
  assert.equal(await run.family.publicCommandCondition!({action_ref:'ACTION4',data:{}},release.observation,release.packet.frame_rows),null);
  const contrast=await run.act({action_ref:'ACTION4',data:{}});
  assert.equal(run.world.observe().state,'NOT_FINISHED');
  const gateIndex=run.physicalWorld.gates.findIndex(gate=>same(gate.at,at(contract.condition.gate)));
  assert.equal(circuitPressed(run.physicalWorld,run.physical(),run.physicalWorld.gates[gateIndex]!.circuit),false);
  assert.equal(gateClosed(run.physicalWorld,run.physical(),gateIndex),true);
  const learned=run.family.state().arrivalGateLaws!.laws[contract.condition.gate];
  assert.equal(learned?.closedWhenPressed,false);
  assert.deepEqual(learned?.evidence,[contrast.before.observation.observation_ref,contrast.after.observation.observation_ref]);
});

test('the same command under the consumer is distinguished from releasing the holder',async()=>{
  const run=await rig(),first=await run.observe();
  const command={action_ref:'ACTION4',data:{}};
  assert.equal((await run.family.publicCommandCondition!(command,first.observation,first.packet.frame_rows))?.admitted,false);
  const p=await run.propose();assert.ok(p);
  await run.act(p.actions[0],p);
  const selected=await run.observe();
  assert.equal(await run.family.publicCommandCondition!(command,selected.observation,selected.packet.frame_rows),null);
});

test('a contradicted selection does not retain a service and does not erase acquired facts',async()=>{
  const run=await rig(),p=await run.propose();assert.ok(p);
  const before=await run.observe(),roles=structuredClone(run.family.state().roles),guarded=[...run.family.state().guarded];
  const after=await measureNativeObservation(before.packet,before.observation.revision+1,'contradicted-selection');
  const outcome=await run.family.after(p,0,before.observation,after,before.packet.frame_rows,before.packet.frame_rows);
  assert.equal(outcome.matched,false);
  await run.family.record(before.observation,after,p.actions[0]!,before.packet.frame_rows,before.packet.frame_rows,p,0,[]);
  assert.equal(run.family.state().pendingPassageExit,undefined);
  assert.deepEqual(run.family.state().roles,roles);
  for(const fact of guarded)assert.ok(run.family.state().guarded.includes(fact));
});

test('a changed landing stops the pending service before physical dispatch',async()=>{
  const run=await rig(),selection=await run.propose();assert.ok(selection);
  await run.act(selection.actions[0],selection);
  const p=await run.propose();assert.ok(p);
  const before=await run.observe(),shape=run.family.state().shape!,target=at(p.steps[0]!.to!);
  const rows=structuredClone(before.packet.frame_rows);
  for(let y=0;y<shape.pitch;y++)for(let x=0;x<shape.pitch;x++)
    rows[shape.phase[1]+target.y*shape.pitch+y]![shape.phase[0]+target.x*shape.pitch+x]=shape.backing;
  const packet={...before.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows)};
  const observation=await measureNativeObservation(packet,before.observation.revision,'changed-landing');
  assert.equal((await run.family.before(p,0,packet,observation)).admitted,false);
});

test('public acquisition and physical exit survive a changed palette and translated pixel grid',async()=>{
  const pad=3,recolor=(ink:number)=>(ink+5)%16;
  const transformRows=(rows:number[][])=>{
    const width=rows[0]!.length+pad*2;
    return [...Array.from({length:pad},()=>Array<number>(width).fill(recolor(4))),
      ...rows.map(row=>[...Array<number>(pad).fill(recolor(4)),...row.map(recolor),...Array<number>(pad).fill(recolor(4))]),
      ...Array.from({length:pad},()=>Array<number>(width).fill(recolor(4)))];
  };
  const result=await reconstructConditionPrefix({manifest:{cases:[checkpoint.fixture]},receipt:checkpoint.receivedPrefix,
    kernel:{Session:TrioPuzzleSession,digest:checkpoint.kernelSha256},transformRows,
    transformCommand:(command:any)=>command.action_ref==='ACTION6'?{...command,data:{x:command.data.x+pad,y:command.data.y+pad}}:command});
  assert.equal(result.records.filter((row:any)=>row.independentlyProposed).length,17);
  assert.deepEqual(result.memory.arrivalGateLaws,{laws:{},refuted:{}});
  let current=result.current;
  for(let count=0;count<2;count++) {
    const p=await result.family.propose(current.observation,current.packet.frame_rows,[],77-count);
    assert.equal(p?.offer.kind,'exit_occupied_passage_preserving_condition');
    assert.equal((await result.family.before(p,0,current.packet,current.observation)).admitted,true);
    const command=p.actions[0];
    const data=command.action_ref==='ACTION6'?{x:command.data.x-pad,y:command.data.y-pad}:command.data;
    const board=result.world.action(Number(command.action_ref.slice(6)),data);
    const after=await result.observed(board,21+count);
    const outcome=await result.family.after(p,0,current.observation,after.observation,current.packet.frame_rows,after.packet.frame_rows);
    assert.equal(outcome.reason,count?'occupied_passage_exit_verified':'passage_exit_controller_verified');
    await result.family.record(current.observation,after.observation,command,current.packet.frame_rows,after.packet.frame_rows,p,0,[]);
    current=after;
  }
  assert.equal(result.world.observe().state,'NOT_FINISHED');
  assert.equal(result.family.state().pendingPassageExit,undefined);
});

test('a wider actor form and reversed horizontal commands retain an already admissible measured exit',async()=>{
  const world=new TrioPuzzleSession([checkpoint.fixture.spec],'LAB0'),family=createObservedActorComposition(undefined,true);
  const physicalWorld=compileLevel(checkpoint.fixture.spec);let physical=initialState(physicalWorld);
  const actorInks: number[]=checkpoint.memory.shape.inks,oldMask=[1,3,4,5,7],newMask=[2,7,10,11,12,13,14,17,22];
  const scale=[0,0,1,2,2],marker:Record<number,number>={1:2,3:10,4:12,5:14,7:22};
  const render=(rows:readonly (readonly number[])[])=>{
    const result=Array.from({length:104},()=>Array<number>(104).fill(4));
    for(let cy=0;cy<20;cy++)for(let cx=0;cx<20;cx++) {
      const pixels=Array.from({length:9},(_,i)=>rows[2+cy*3+Math.floor(i/3)]![2+cx*3+i%3]!);
      const actor=actorInks.find(ink=>oldMask.filter(index=>pixels[index]===ink).length>=4);
      const tile=Array.from({length:25},(_,i)=>pixels[scale[Math.floor(i/5)]!*3+scale[i%5]!]!);
      if(actor!==undefined) {
        const corners=[pixels[0],pixels[2],pixels[6],pixels[8]],floor=corners.every(ink=>ink===corners[0])?corners[0]!:3;
        tile.fill(floor);
        for(const [i,index] of [0,4,20,24].entries())tile[index]=corners[i]!;
        for(const index of newMask)tile[index]=actor;
        const selected=oldMask.find(index=>pixels[index]!==actor);
        if(selected!==undefined)tile[marker[selected]!]=pixels[selected]!;
      }
      for(let y=0;y<5;y++)for(let x=0;x<5;x++)result[2+cy*5+y]![2+cx*5+x]=tile[y*5+x]!;
    }
    return result;
  };
  const direction=(id:number)=>id===3?4:id===4?3:id;
  let operation=0,retainedExit=false;
  const observe=async()=>{
    const board=world.observe(),rows=render(board.frame),packet={frame_rows:rows,frame_hash:await publicFrameHash(rows),level:1,
      levels_completed:board.levelsCompleted,state:board.state,available_action_refs:board.availableActionIds.map(id=>'ACTION'+id)};
    return {packet,observation:await measureNativeObservation(packet,operation+1,'changed-form-and-commands')};
  };
  const trace:any[]=[];
  while(operation<32&&!retainedExit&&world.observe().state==='NOT_FINISHED') {
    const beforePlan=await observe(),p=await family.propose(beforePlan.observation,beforePlan.packet.frame_rows,[],32-operation);
    assert.ok(p,'The transformed public component must still offer a measured action: '+JSON.stringify(trace));
    for(const [index,command] of p.actions.entries()) {
      const before=await observe(),guard=await family.before(p,index,before.packet,before.observation);
      assert.equal(guard.admitted,true,guard.reason);
      const id=Number(command.action_ref.slice(6));
      const data=id===6?{x:2+Math.floor((command.data.x!-2)/5)*3+1,y:2+Math.floor((command.data.y!-2)/5)*3+1}:command.data;
      const prior=physical,knownWest=family.state().directions.some(dir=>dir.action===command.action_ref&&dir.axis[0]===-1);
      physical=stepDetailed(physicalWorld,physical,direction(id),data).state;
      world.action(direction(id),data);operation++;
      const after=await observe(),outcome=await family.after(p,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
      await family.record(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,p,index,[]);
      trace.push({operation,kind:p.offer.kind,command:command.action_ref,result:outcome.reason});
      const passage=physicalWorld.gates[0]!,consumer=prior.heroes.find(hero=>same(hero.at,passage.at));
      if(knownWest&&consumer&&physical.heroes.some(hero=>hero.kind===consumer.kind&&!same(hero.at,passage.at))
        &&circuitPressed(physicalWorld,prior,passage.circuit)&&circuitPressed(physicalWorld,physical,passage.circuit)) {
        retainedExit=true;
        assert.equal(command.action_ref,'ACTION4','The learned west command changed with the interface');
        assert.equal(family.state().shape!.pitch,5);
        assert.deepEqual(family.state().shape!.mask,newMask);
        assert.ok(family.state().directions.some(dir=>dir.action==='ACTION4'&&dir.axis[0]===-1));
        assert.notEqual(p.offer.kind,'exit_occupied_passage_preserving_condition',
          'A current admissible plan must not be replaced by a gratuitous service');
        assert.ok(prior.heroes.filter(hero=>hero.kind!==consumer.kind).every(hero=>
          physical.heroes.some(peer=>peer.kind===hero.kind&&same(peer.at,hero.at))));
      }
      if(outcome.seal_prefix||retainedExit||operation>=32)break;
    }
  }
  assert.equal(retainedExit,true,JSON.stringify(trace));
  assert.equal(world.observe().state,'NOT_FINISHED');
  assert.deepEqual(family.state().arrivalGateLaws,{laws:{},refuted:{}});
});

test('unmeasured ambiguous control associations do not create an occupied-passage obligation',()=>{
  const view={controls:{a:{accent:6,held:true},b:{accent:6,held:true}},gates:{g:{accent:6,open:undefined}}};
  assert.deepEqual(occupiedGateConditions(view,emptyGateLaws(),new Set(['g'])),[]);
});

test('a measured released-input opening remains releasable and an empty passage has no standing condition',()=>{
  const memory=emptyGateLaws();
  observeGateLaws(memory,{controls:{a:{accent:6,held:true}},gates:{g:{accent:6,open:false}}},
    {controls:{a:{accent:6,held:false}},gates:{g:{accent:6,open:true}}},'held','released');
  const open={controls:{a:{accent:6,held:false}},gates:{g:{accent:6,open:true}}};
  assert.equal(occupiedGateConditions(open,memory,new Set(['g']))[0]?.held,false);
  assert.deepEqual(occupiedGateConditions(open,memory,new Set()),[]);
  observeGateLaws(memory,open,{controls:{a:{accent:6,held:false}},gates:{g:{accent:6,open:false}}},'released','contradiction');
  assert.equal(memory.laws.g,undefined);
  assert.deepEqual(occupiedGateConditions({controls:{a:{accent:6,held:true}},gates:{g:{accent:6,open:undefined}}},memory,new Set(['g'])),[],
    'A refuted law must not silently return as an unmeasured obligation');
});

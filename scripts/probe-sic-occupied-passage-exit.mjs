/** Non-timed component evidence. Candidate commands are chosen from public
 * observations; two received commands then supply a separate physical contrast.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { resolve,dirname } from 'node:path';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation,publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { TrioPuzzleSession,compileLevel,initialState,stepDetailed,circuitPressed,gateClosed } from '../experiments/sinking-star-ss19/src/core.ts';
const hash=value=>createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');
const checkpoint=JSON.parse(await readFile(new URL('../tests/fixtures/sic-condition-public-checkpoint.json',import.meta.url),'utf8'));
const world=new TrioPuzzleSession([checkpoint.fixture.spec],'LAB0'),physicalWorld=compileLevel(checkpoint.fixture.spec);
let physical=initialState(physicalWorld),previous=physical,revision=checkpoint.commands.length+1;
for(const row of checkpoint.commands){
  assert.equal(hash(world.observe().frame),row.before);
  if(row.command.method==='undo'){world.undo();physical=previous;}
  else {previous=physical;physical=stepDetailed(physicalWorld,physical,row.command.id,row.command.data??undefined).state;
    world.action(row.command.id,row.command.data??undefined);}
  assert.equal(hash(world.observe().frame),row.after);
}
const family=createObservedActorComposition(undefined,true);family.restore(checkpoint.memory);
const scope=checkpoint.current.observation.observation_ref.split(':epoch:')[0];
const observe=async()=>{const board=world.observe(),packet={...checkpoint.current.packet,frame_rows:board.frame,
  frame_hash:await publicFrameHash(board.frame),state:board.state,levels_completed:board.levelsCompleted};
  return {packet,observation:await measureNativeObservation(packet,revision,scope)};};
const projection=state=>({heroes:state.heroes,stones:state.stones,supports:state.supports,dead:state.dead,
  controls:physicalWorld.circuits.map(control=>({id:control.id,pressed:circuitPressed(physicalWorld,state,control.id)})),
  gates:physicalWorld.gates.map((gate,index)=>({at:gate.at,closed:gateClosed(physicalWorld,state,index)}))});
const steps=[];
async function execute(command,proposal=null,mode='candidate_component'){
  const before=await observe(),prior=physical;
  const guard=proposal?await family.before(proposal,0,before.packet,before.observation):
    await family.publicCommandCondition(command,before.observation,before.packet.frame_rows);
  assert.notEqual(guard?.admitted,false);
  const detail=stepDetailed(physicalWorld,physical,Number(command.action_ref.slice(6)),command.data);
  physical=detail.state;world.action(Number(command.action_ref.slice(6)),command.data);revision++;
  const after=await observe();
  const outcome=proposal?await family.after(proposal,0,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows):null;
  if(proposal)await family.record(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,proposal,0,[]);
  else await family.observePublicOutcome(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,[]);
  steps.push({operation:revision-1,mode,command,strategy:proposal?.offer.kind??null,guard,outcome,
    beforeHash:hash(before.packet.frame_rows),afterHash:hash(after.packet.frame_rows),publicState:after.packet.state,
    physicalBefore:projection(prior),physicalAfter:projection(physical),
    phases:detail.phases.map(phase=>({kind:phase.kind,moves:phase.moves})),
    gateLaws:structuredClone(family.state().arrivalGateLaws??null)});
}
const first=await observe(),fatal=checkpoint.receivedPrefix.operations.at(-2).command;
const fatalCommand={action_ref:'ACTION'+fatal.id,data:fatal.data??{}};
const priorConstraint=await family.publicCommandCondition(fatalCommand,first.observation,first.packet.frame_rows);
assert.equal(priorConstraint?.condition.status,'unmeasured');
for(let i=0;i<2;i++){
  const current=await observe(),proposal=await family.propose(current.observation,current.packet.frame_rows,[],77-i);
  assert.equal(proposal?.offer.kind,'exit_occupied_passage_preserving_condition');
  await execute(proposal.actions[0],proposal);
}
assert.equal(steps[1].outcome.reason,'occupied_passage_exit_verified');
assert.ok(steps[1].phases.some(phase=>phase.kind==='walk'&&phase.moves.some(move=>move.actor==='hero')));
const restore=checkpoint.receivedPrefix.operations.findLast(row=>row.command.id===6).command;
await execute({action_ref:'ACTION'+restore.id,data:restore.data??{}},null,'received_selection_counterfactual');
await execute(fatalCommand,null,'received_release_counterfactual');
assert.equal(world.observe().state,'NOT_FINISHED');
assert.equal(Object.keys(family.state().arrivalGateLaws.laws).length,1);
const paths=['src/sic/observed-actor-composition.ts','src/sic/observed-gate-contract.ts',
  'src/logos-engine/v6-native-runtime.ts','src/logos-engine/v6-native-types.ts'];
const sourceHashes=Object.fromEntries(await Promise.all(paths.map(async path=>[path,hash(await readFile(new URL('../'+path,import.meta.url)))])));
const result={schema:'sic-occupied-passage-component-proof-v1',
  scope:'Development component proof and evaluator counterfactual; no timed native arena, strict pair or transfer credit',
  receivedEngine:checkpoint.receivedEngine,sourceFinalReceiptHash:checkpoint.sourceFinalReceiptHash,
  reconstructedReceivedOperations:checkpoint.commands.length,worldHash:checkpoint.worldHash,sourceHashes,
  receivedBudget:{operations:96,activeTimeMs:85000},componentOperationCap:4,componentActiveBudget:null,
  firstChangedDecision:{receivedOperation:18,receivedFamily:'sic_test_prepared_effects',receivedCommand:fatalCommand,
    candidateAfterRestoredOperation:19,command:steps[0].command,strategy:steps[0].strategy},
  priorConstraint,steps,finalPublicState:world.observe().state,
  credits:{autonomousSyntheticWins:0,strictPairs:0,completeSignatureChains:0,independentWholeCourseTransfers:0}};
const output=resolve(process.argv[2]??'local-evidence/condition-service-first-decision.json');
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({output,componentCommands:2,evaluatorContrastCommands:2,finalPublicState:result.finalPublicState,
  first:steps[0].strategy,exit:steps[1].outcome.reason,lawAcquiredAfterOperation:steps[3].operation}));

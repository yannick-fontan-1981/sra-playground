/** Four component operations per checkpoint, never a timed native episode. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation,publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { TrioPuzzleSession,compileLevel,initialState,stepDetailed,circuitPressed } from '../experiments/sinking-star-ss19/src/core.ts';
const [output,...extra]=process.argv.slice(2);assert.ok(output&&!extra.length);assert.equal(fs.existsSync(output),false);
const sha=x=>createHash('sha256').update(Buffer.isBuffer(x)||typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const bytes=fs.readFileSync(new URL('../tests/fixtures/sic-service-continuation-public.json',import.meta.url)),fixture=JSON.parse(bytes);
const experiments=[];
for(const after of [17,35]){
  const checkpoint=fixture.checkpoints['after'+after],world=new TrioPuzzleSession([fixture.fixture.spec],'LAB0');
  const model=compileLevel(fixture.fixture.spec);let state=initialState(model),revision=after+1;
  for(const row of fixture.commands.slice(0,after)){
    assert.equal(sha(world.observe().frame),row.before);
    if(row.command.method==='reset'){world.reset();state=initialState(model);}
    else {state=stepDetailed(model,state,row.command.id,row.command.data??undefined).state;world.action(row.command.id,row.command.data??undefined);}
    assert.equal(sha(world.observe().frame),row.after);
  }
  const family=createObservedActorComposition(undefined,true);family.restore(structuredClone(checkpoint.memory));
  const scope=checkpoint.current.observation.observation_ref.split(':epoch:')[0];
  const observe=async()=>{
    const board=world.observe(),packet={...checkpoint.current.packet,frame_rows:board.frame,
      frame_hash:await publicFrameHash(board.frame),state:board.state,levels_completed:board.levelsCompleted};
    return{packet,observation:await measureNativeObservation(packet,revision,scope)};
  };
  const projection=state=>({heroes:state.heroes,stones:state.stones,supports:state.supports,dead:state.dead,
    pressure:model.circuits.filter(c=>circuitPressed(model,state,c.id)).map(c=>c.id)});
  const steps=[];
  while(steps.length<4){
    const start=await observe(),proposal=await family.propose(start.observation,start.packet.frame_rows,[],96-revision+1);
    assert.ok(proposal,'A continuation is available');
    for(const [index,command]of proposal.actions.entries()){
      if(steps.length===4)break;
      const before=await observe(),prior=state;
      const guard=await family.before(proposal,index,before.packet,before.observation);assert.equal(guard.admitted,true);
      const detail=stepDetailed(model,state,Number(command.action_ref.slice(6)),command.data);state=detail.state;
      world.action(Number(command.action_ref.slice(6)),command.data);revision++;
      const next=await observe(),outcome=await family.after(proposal,index,before.observation,next.observation,before.packet.frame_rows,next.packet.frame_rows);
      await family.record(before.observation,next.observation,command,before.packet.frame_rows,next.packet.frame_rows,proposal,index,[]);
      const stop=family.requestedStopReason?.(next.observation)??null;
      steps.push({operation:revision-1,command,strategy:proposal.offer.kind,guard,outcome,requestedStop:stop,
        before:sha(before.packet.frame_rows),after:sha(next.packet.frame_rows),publicState:world.observe().state,
        evaluatorBefore:projection(prior),evaluatorAfter:projection(state),
        phases:detail.phases.map(p=>({kind:p.kind,moves:p.moves})),
        suspendedReferences:family.state().battery?.suspendedReferences??{}});
      assert.equal(world.observe().state,'NOT_FINISHED');
      if(outcome.seal_prefix)break;
    }
  }
  assert.equal(steps[1].outcome.reason,'occupied_passage_exit_verified');
  assert.equal(steps[1].requestedStop,null);
  experiments.push({afterRecordedOperation:after,sourceCheckpoint:'after'+after,componentOperations:4,steps});
}
const sourcePaths=['src/sic/observed-actor-composition.ts','src/sic/element-test-battery.ts'];
const result={schema:'sic-service-continuation-component-probe-v1',createdAt:new Date().toISOString(),
  sourceFixtureSha256:sha(bytes),sourceReceivedEngine:fixture.receivedEngine,
  sourceHashes:Object.fromEntries(sourcePaths.map(path=>[path,sha(fs.readFileSync(new URL('../'+path,import.meta.url)))])),
  experiments,nativeSolverEpisodes:0,scope:'Bounded source-component decisions from reconstructed public checkpoints; no autonomous arena or transfer credit.',
  creditAdded:{autonomousWins:0,strictPairs:0,signatureChains:0,independentTransfers:0}};
fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({output:resolve(output),sha256:sha(fs.readFileSync(output)),experiments:experiments.map(e=>({after:e.afterRecordedOperation,
  steps:e.steps.map(s=>({operation:s.operation,command:s.command,strategy:s.strategy,outcome:s.outcome.reason,stop:s.requestedStop}))}))},null,2));

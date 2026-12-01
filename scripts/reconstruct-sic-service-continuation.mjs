/** Rebuild component memory from an existing public receipt; no new SIC episode. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { TrioPuzzleSession } from '../experiments/sinking-star-ss19/src/core.ts';
const args=new Map();for(let i=2;i<process.argv.length;i+=2)args.set(process.argv[i].slice(2),process.argv[i+1]);
for(const key of ['manifest','receipt','output'])assert.ok(args.get(key),'Missing --'+key);
const output=resolve(args.get('output'));assert.equal(fs.existsSync(output),false);
const sha=x=>createHash('sha256').update(Buffer.isBuffer(x)||typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const read=path=>{const bytes=fs.readFileSync(path);return{path:resolve(path),sha256:sha(bytes),data:JSON.parse(bytes)};};
const manifest=read(args.get('manifest')),receipt=read(args.get('receipt'));
assert.equal(receipt.data.engine,'9047d1f3f9267660bee2f0f99c7ca236d3e75685');
assert.equal(receipt.data.manifestHash,manifest.sha256);
const actor=fs.readFileSync(new URL('../src/sic/observed-actor-composition.ts',import.meta.url));
assert.equal(sha(actor),receipt.data.provenance.manifest.files['src/sic/observed-actor-composition.ts'].sha256);
const fixture=manifest.data.cases.find(c=>c.id===receipt.data.fixture);
assert.equal(sha(fixture.spec),receipt.data.worldHash);
const coreBytes=fs.readFileSync(new URL('../experiments/sinking-star-ss19/src/core.ts',import.meta.url));
assert.equal(sha(coreBytes),fixture.ruleKernel.sha256);
const gitCore=execFileSync('git',['cat-file','blob',fixture.ruleKernel.gitBlob],{cwd:new URL('../',import.meta.url),env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});
assert.ok(coreBytes.equals(gitCore));
const world=new TrioPuzzleSession([fixture.spec],'LAB0'),family=createObservedActorComposition(undefined,true);
const scope=receipt.data.operations[0].authority.ticket.sessionId;
const observe=async(board,revision)=>{
  const packet={frame_rows:board.frame,frame_hash:await publicFrameHash(board.frame),level:board.level,
    levels_completed:board.levelsCompleted,state:board.state,available_action_refs:board.availableActionIds.map(id=>'ACTION'+id)};
  return {packet,observation:await measureNativeObservation(packet,revision,scope)};
};
let board=world.observe(),proposal;
const checkpoints={},records=[];
for(const row of receipt.data.operations.slice(0,38)){
  assert.equal(sha(board.frame),row.before,'Public predecessor '+row.index);
  const before=await observe(board,row.index);let after,outcome=null,guard=null,own=false;
  if(row.command.method==='reset'){
    const reason=receipt.data.events.find(e=>e.atOperation===row.index&&e.event.kind==='level_reset')?.event.cause;
    assert.ok(reason);board=world.reset();after=await observe(board,row.index+1);
    const state=family.stateAfterLevelReset?.(after.observation,after.packet.frame_rows,before.packet.frame_rows,reason);
    if(state)family.restore(state);
    proposal=undefined;
  }else{
    assert.equal(row.command.method,undefined,'This captured prefix contains no Undo');
    const command={action_ref:'ACTION'+row.command.id,data:row.command.data??{}};
    const index=row.authority.ticket.actionIndex;own=row.authority.plan.family===family.id;
    if(index===0)proposal=await family.propose(before.observation,before.packet.frame_rows,[],97-row.index);
    if(own){
      assert.ok(proposal,'Missing proposal '+row.index);
      assert.deepEqual(proposal.actions[index],command,'Selected command '+row.index);
      assert.equal(proposal.offer.kind,row.authority.plan.strategy,'Selected strategy '+row.index);
      guard=await family.before(proposal,index,before.packet,before.observation);assert.equal(guard.admitted,true);
    }
    board=world.action(row.command.id,row.command.data??undefined);after=await observe(board,row.index+1);
    if(own){
      outcome=await family.after(proposal,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
      await family.record(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,proposal,index,board.frames??[]);
    }else await family.observePublicOutcome?.(before.observation,after.observation,command,before.packet.frame_rows,after.packet.frame_rows,board.frames??[]);
  }
  assert.equal(sha(board.frame),row.after,'Public return '+row.index);
  const memory=structuredClone(family.state()),graph=splitNativeState(memory,'service-continuation-reconstruction');
  const fragments=new Map(graph.fragments.map(f=>[f.id,f.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),memory);
  const stop=family.requestedStopReason?.(after.observation)??null;
  records.push({operation:row.index,independentlyProposed:own,command:row.command,
    strategy:row.authority.plan?.strategy,before:row.before,after:row.after,guard,outcome,requestedStop:stop});
  if([17,19,35,37].includes(row.index))checkpoints['after'+row.index]={afterOperation:row.index,memory,current:after};
}
assert.equal(records[18].outcome.matched,true);
assert.equal(records[18].outcome.reason,'occupied_passage_exit_verified');
assert.equal(records[18].requestedStop,'sic_observed_motion_cycle');
assert.equal(records[37].strategy,'restore_reference_for_element_tests');
const report={schema:'sic-service-continuation-public-checkpoints-v1',createdAt:new Date().toISOString(),
  sourceManifest:{path:manifest.path,sha256:manifest.sha256},sourceReceipt:{path:receipt.path,sha256:receipt.sha256},
  receivedEngine:receipt.data.engine,actorSourceSha256:sha(actor),worldHash:receipt.data.worldHash,
  kernel:fixture.ruleKernel,fixture:{spec:fixture.spec,roster:fixture.roster},
  commands:receipt.data.operations.slice(0,38).map(row=>({command:row.command,before:row.before,after:row.after})),
  records,checkpoints,independentlyProposed:records.filter(r=>r.independentlyProposed).length,
  scope:'Component histories reconstructed from public observations and existing received commands. Fixture is evaluator-only.',
  nativeSolverEpisodes:0,creditAdded:0};
fs.mkdirSync(new URL('../local-evidence',import.meta.url),{recursive:true});
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({output,sha256:sha(fs.readFileSync(output)),commands:38,
  independentlyProposed:report.independentlyProposed,firstExit:records[18],reentry:records[37]}));

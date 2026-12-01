/** Reconstruct an existing public prefix, without running an autonomous episode.
 * The evaluator reads a synthetic fixture. The component receives only public
 * observations. Every selected actor command must be independently reproduced.
 * A different family's received command is replayed as a passive public return.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const sha=value=>createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');
export async function reconstructConditionPrefix({manifest,receipt,kernelRoot,through=receipt.operationCount,
  transformRows=rows=>rows,transformCommand=command=>command,kernel}) {
  const {createObservedActorComposition}=await import('../src/sic/observed-actor-composition.ts');
  const fixture=manifest.cases.find(item=>item.id===receipt.fixture);
  assert.ok(fixture,'The frozen public manifest must contain the received synthetic fixture');
  assert.equal(sha(fixture.spec),receipt.worldHash);
  const {Session,digest}=kernel??await(await import(pathToFileURL(resolve(kernelRoot,'scripts/sic-source-rule-kernels.mjs')).href))
    .originalRuleKernel(fixture.kernel);
  assert.equal(digest,fixture.ruleKernel.sha256);
  const world=new Session([fixture.spec],'LAB0'),family=createObservedActorComposition(undefined,true);
  const scope=receipt.operations[0].authority.ticket.sessionId;
  const observed=async(board,revision)=>{
    const pixels=transformRows(board.frame);
    const packet={frame_rows:pixels,frame_hash:await publicFrameHash(pixels),level:board.level,
      levels_completed:board.levelsCompleted,state:board.state,
      available_action_refs:board.availableActionIds.map(id=>'ACTION'+id)};
    return {packet,observation:await measureNativeObservation(packet,revision,scope)};
  };
  const records=[]; let board=world.observe(),proposal,checkpoint,beforeFatal;
  for(const row of receipt.operations.slice(0,through)) {
    assert.equal(sha(board.frame),row.before,'Received public before at '+row.index);
    const before=await observed(board,row.index);
    const prior=structuredClone(family.state());
    let after,own=false,guard=null,outcome=null;
    if(row.command.method==='undo') {
      assert.ok(checkpoint,'An Undo must restore an actual preceding transition');
      board=world.undo();
      after=await observed(board,row.index+1);
      family.restore(family.stateAfterActionUndo?.(checkpoint)??checkpoint);
    } else {
      const expected=transformCommand({action_ref:'ACTION'+row.command.id,data:row.command.data??{}});
      own=row.authority.plan.family===family.id;
      const index=row.authority.ticket.actionIndex;
      if(index===0)proposal=await family.propose(before.observation,before.packet.frame_rows,[],97-row.index);
      if(own) {
        assert.ok(proposal,'Missing actor proposal at '+row.index);
        assert.deepEqual(proposal.actions[index],expected,'Independently proposed command at '+row.index);
        assert.equal(proposal.offer.kind,row.authority.plan.strategy,'Independently proposed strategy at '+row.index);
        guard=await family.before(proposal,index,before.packet,before.observation);
        assert.equal(guard.admitted,true,'Received actor guard at '+row.index+': '+guard.reason);
      }
      checkpoint=structuredClone(family.state());
      board=world.action(row.command.id,row.command.data??undefined);
      after=await observed(board,row.index+1);
      if(own) {
        outcome=await family.after(proposal,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
        await family.record(before.observation,after.observation,expected,before.packet.frame_rows,after.packet.frame_rows,
          proposal,index,board.frames?.map(transformRows)??[]);
      } else await family.observePublicOutcome?.(before.observation,after.observation,expected,before.packet.frame_rows,after.packet.frame_rows,board.frames?.map(transformRows)??[]);
      if(board.state==='GAME_OVER')beforeFatal={...before,checkpoint};
    }
    assert.equal(sha(board.frame),row.after,'Received public after at '+row.index);
    const memory=structuredClone(family.state());
    const graph=splitNativeState(memory,'condition-prefix');
    const fragments=new Map(graph.fragments.map(fragment=>[fragment.id,fragment.value]));
    assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),memory);
    records.push({operation:row.index,owner:row.authority.plan.family,independentlyProposed:own,
      command:row.command,strategy:row.authority.plan.strategy,before:row.before,after:row.after,
      state:board.state,guard,outcome,gateLaws:memory.arrivalGateLaws??null,
      memory,beforePacket:before.packet,afterPacket:after.packet});
  }
  const current=await observed(board,through+1),memory=structuredClone(family.state());
  const nextProposal=await family.propose(current.observation,current.packet.frame_rows,[],96-through);
  return {family,world,fixture,observed,current,beforeFatal,memory,nextProposal,records,kernelDigest:digest};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const args=new Map();for(let i=2;i<process.argv.length;i+=2)args.set(process.argv[i].slice(2),process.argv[i+1]);
  for(const key of ['manifest','receipt','kernel-root','output'])assert.ok(args.get(key),'Missing --'+key);
  const manifestBytes=await readFile(resolve(args.get('manifest'))),receiptBytes=await readFile(resolve(args.get('receipt')));
  const manifest=JSON.parse(manifestBytes),receipt=JSON.parse(receiptBytes);
  let source=await readFile(new URL('../src/sic/observed-actor-composition.ts',import.meta.url));
  if(args.has('actor-reference')) {
    const reference=args.get('actor-reference');assert.match(reference,/^[a-f0-9]{40}$/);
    source=execFileSync('git',['show',reference+':src/sic/observed-actor-composition.ts'],{
      cwd:new URL('../',import.meta.url),env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});
    const target=new URL('../src/sic/observed-actor-composition.ts',import.meta.url).href;
    registerHooks({load(url,context,next){const loaded=next(url,context);return url===target?{...loaded,source:source.toString()}:loaded;}});
  }
  const expected=receipt.provenance.manifest.files['src/sic/observed-actor-composition.ts'].sha256;
  assert.equal(sha(source),expected,'Reconstruction uses the received U actor bytes');
  const result=await reconstructConditionPrefix({manifest,receipt,kernelRoot:args.get('kernel-root'),
    through:Number(args.get('through')??receipt.operationCount)});
  const report={schema:'sic-condition-public-prefix-reconstruction-v1',scope:'Public component reconstruction; no autonomous win, strict pair, or transfer credit',
    receivedEngine:receipt.engine,sourceActorSha256:sha(source),sourceBytesMatchReceipt:true,
    manifestSha256:sha(manifestBytes),receiptSha256:sha(receiptBytes),sourceFinalReceiptHash:receipt.finalReceiptHash,
    worldHash:receipt.worldHash,kernelSha256:result.kernelDigest,fixture:result.fixture,
    operations:result.records.length,independentlyProposed:result.records.filter(row=>row.independentlyProposed).length,
    records:result.records,current:result.current,memory:result.memory,beforeFatal:result.beforeFatal??null,
    nextProposal:result.nextProposal??null,credits:{autonomousWins:0,strictPairs:0,wholeCourseTransfers:0}};
  const output=resolve(args.get('output'));await mkdir(dirname(output),{recursive:true});
  await writeFile(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({output,operations:report.operations,independentlyProposed:report.independentlyProposed,
    nextProposal:report.nextProposal?.offer.kind??null,gateLaws:report.memory.arrivalGateLaws??null,
    memoryRoles:report.memory.roles,memoryGates:report.memory.gates,memoryControls:report.memory.switches,
    memoryAccess:report.memory.accessTrials??null,sourceBytesMatchReceipt:true}));
}

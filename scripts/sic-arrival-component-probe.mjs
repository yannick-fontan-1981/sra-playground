/** Public synthetic component replay; never a native timed campaign receipt.
 * Usage: node scripts/sic-arrival-component-probe.mjs [case] [max=32] [F2-checkout]
 * F2-checkout is needed only for a frozen public F2 case and its standalone kernel.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { DuoPuzzleSession } from '../experiments/sinking-star-ss10/src/core.ts';
import { generateF4Cases } from './sic-f4/generator.mjs';

const id=process.argv[2]??'f4-resource-first-public-refusal', limit=Number(process.argv[3]??32);
assert.ok(Number.isSafeInteger(limit)&&limit>0&&limit<=96);
const sha=value=>createHash('sha256').update(value).digest('hex');
const sourceFiles=['src/sic/observed-actor-composition.ts','src/sic/observed-gate-contract.ts'];
const sourceHashes=Object.fromEntries(await Promise.all(sourceFiles.map(async path=>
  [path,sha(await readFile(new URL('../'+path,import.meta.url)))])));
let fixture, Session=DuoPuzzleSession;
if(id.startsWith('F2-')){
  assert.ok(process.argv[4],'Provide the public F2 checkout; no reserve or official level is read.');
  const root=pathToFileURL(resolve(process.argv[4])+'/');
  const manifest=JSON.parse(await readFile(new URL('docs/diagnostics/sic-f2-maintenance/manifest.json',root),'utf8'));
  fixture=manifest.cases.find(c=>c.id===id);
  assert.ok(fixture,'Unknown frozen public F2 case');
  const {originalRuleKernel}=await import(new URL('scripts/sic-source-rule-kernels.mjs',root).href);
  ({Session}=await originalRuleKernel(fixture.kernel));
}else fixture=generateF4Cases().find(c=>c.id===id);
assert.ok(fixture,'Unknown original synthetic case');
const session=new Session([fixture.spec],'LAB0'), family=createObservedActorComposition(undefined,true);
let operation=0, stopped='component_operation_limit';
const turns=[];
async function observed(){
  const board=session.observe();
  const packet={frame_rows:board.frame,frame_hash:await publicFrameHash(board.frame),level:1,
    levels_completed:board.levelsCompleted,state:board.state,palette:board.palette,
    available_action_refs:board.availableActionIds.map(id=>'ACTION'+id)};
  return {packet,observation:await measureNativeObservation(packet,operation,'arrival-component')};
}
while(operation<limit&&session.observe().state==='NOT_FINISHED'){
  const first=await observed();
  const p=await family.propose(first.observation,first.packet.frame_rows,[],96-operation);
  if(!p){stopped='no_component_proposal';break;}
  let executed=0;
  for(const [index,action] of p.actions.entries()){
    const before=await observed(), admission=await family.before(p,index,before.packet,before.observation);
    if(!admission.admitted){turns.push({operation:operation+1,executed:false,kind:p.offer.kind,admission});break;}
    session.action(Number(action.action_ref.slice(6)),action.data);operation++;executed++;
    const after=await observed();
    const result=await family.after(p,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
    await family.record(before.observation,after.observation,action,before.packet.frame_rows,after.packet.frame_rows,p,index,[]);
    turns.push({operation,executed:true,kind:p.offer.kind,action,step:p.steps[index],result,
      before:before.observation.observation_ref,after:after.observation.observation_ref,publicState:after.packet.state,
      gateLaws:structuredClone(family.state().arrivalGateLaws)});
    if(result.seal_prefix||operation>=limit||session.observe().state!=='NOT_FINISHED')break;
  }
  if(!executed){stopped='component_prefix_rejected';break;}
}
if(session.observe().state!=='NOT_FINISHED')stopped='public_'+session.observe().state.toLowerCase();
console.log(JSON.stringify({schema:'sic-arrival-component-development-v1',id,sourceHashes,
  sourceScope:'Hashes of modified component files; native executable provenance and timed budget are not attested here.',
  evaluatorMapSha256:sha(JSON.stringify(fixture.spec)),componentOperationLimit:limit,operations:operation,
  publicState:session.observe().state,stopped,turns,
  credits:{autonomousSyntheticWins:0,strictPairs:0,fullCourseTransfers:0}},null,2));

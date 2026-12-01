/** Rebuild a received public prefix with chronological actor memory.
 * This is a component reconstruction, never an autonomous episode. SS06 is an
 * authorized historical control; no SS10--SS25 level or private reserve is read.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const root=fileURLToPath(new URL('../',import.meta.url));
const hash=value=>createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');
const args=new Map();for(let i=2;i<process.argv.length;i+=2)args.set(process.argv[i].slice(2),process.argv[i+1]);
for(const name of ['comparison','output'])assert.ok(args.get(name),'Missing --'+name);
const comparisonPath=resolve(args.get('comparison')), comparisonBytes=await readFile(comparisonPath), comparison=JSON.parse(comparisonBytes);
const receiptPath=comparison.provenance.candidate.nativeReceipt.path, receiptBytes=await readFile(receiptPath), receipt=JSON.parse(receiptBytes);
assert.equal(hash(receiptBytes),comparison.provenance.candidate.nativeReceipt.sha256);
assert.equal(comparison.identicalTrajectory,true);
const reference=args.get('actor-reference')??comparison.candidateEngine;
assert.match(reference,/^[a-f0-9]{40}$/);
const actorPath='src/sic/observed-actor-composition.ts';
const source=args.has('working-tree')?await readFile(resolve(root,actorPath))
  :execFileSync('git',['show',reference+':'+actorPath],{cwd:root,env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});
const actorUrl=new URL('../'+actorPath,import.meta.url).href;
const diagnosticExport='\nexport const __productiveReleaseDiagnostic={decode,loadCells,relayPose,pressureHeld,portable,distance,isKnownMedium,matchesSupport,observedRevisionPiston,supportOpensObjective,unplannedMaterialLoss,tileKey};\n';
const loadedModules=new Map();
for(const path of ['src/logos-engine/v6-native-observer.ts','src/logos-engine/v6-native-state-graph.ts'])
  loadedModules.set(path,{path,sha256:hash(await readFile(resolve(root,path))),diagnosticExportOnly:false});
registerHooks({load(url,context,next){
  const loaded=next(url,context),result=url===actorUrl?{...loaded,source:source.toString()+diagnosticExport}:loaded;
  if(url.startsWith(pathToFileURL(root).href)&&result.source!==null&&result.source!==undefined) {
    const bytes=typeof result.source==='string'?result.source:Buffer.from(result.source);
    const path=fileURLToPath(url).slice(root.length);
    loadedModules.set(path,{path,sha256:hash(bytes),diagnosticExportOnly:url===actorUrl});
  }
  return result;
}});
const {createObservedActorComposition,__productiveReleaseDiagnostic:d}=await import(actorUrl);
const sourceFiles={};
for(const path of ['experiments/sinking-star-ss06/src/core.ts','experiments/sinking-star-ss06/src/levels.ts']) {
  const bytes=await readFile(resolve(root,path)),expected=comparison.sharedBackendIdentity.find(item=>item.path===path);
  assert.equal(hash(bytes),expected.sha256,path);sourceFiles[path]=expected;
}
const {DuoPuzzleSession}=await import('../experiments/sinking-star-ss06/src/core.ts');
const {SS06_LEVELS}=await import('../experiments/sinking-star-ss06/src/levels.ts');
const world=new DuoPuzzleSession(SS06_LEVELS),family=createObservedActorComposition(undefined,true);
const scope=receipt.executedTickets[0].planId.slice('sic-plan:'.length).split(':epoch:')[0];
const variant=args.get('variant')??'original';
assert.ok(['original','shifted_palette','wider_form_and_commands'].includes(variant));
let publicRows=rows=>rows,publicCommand=action=>action,kernelCommand=action=>action,publicAction=id=>'ACTION'+id;
if(variant==='shifted_palette') {
  const pad=3,recolor=ink=>(ink+5)%16;
  publicRows=rows=>{
    const width=rows[0].length+pad*2,blank=()=>Array(width).fill(recolor(rows[0][0]));
    return [...Array.from({length:pad},blank),...rows.map(row=>[
      ...Array(pad).fill(recolor(rows[0][0])),...row.map(recolor),...Array(pad).fill(recolor(rows[0][0]))]),
      ...Array.from({length:pad},blank)];
  };
  publicCommand=action=>action.action_ref==='ACTION6'?{...action,data:{x:action.data.x+pad,y:action.data.y+pad}}:action;
  kernelCommand=action=>action.action_ref==='ACTION6'?{...action,data:{x:action.data.x-pad,y:action.data.y-pad}}:action;
} else if(variant==='wider_form_and_commands') {
  // The evaluator changes the presentation and command labels. It derives the
  // old actor mask from the initial public frame; no rule state reaches SIC.
  const initial=world.observe(),packet={frame_rows:initial.frame,frame_hash:await publicFrameHash(initial.frame),
    level:initial.level,levels_completed:initial.levelsCompleted,state:initial.state,
    available_action_refs:initial.availableActionIds.map(id=>'ACTION'+id)};
  const reader=createObservedActorComposition(undefined,true);
  await reader.propose(await measureNativeObservation(packet,1,'presentation-reader'),packet.frame_rows,[],1);
  const shape=reader.state().shape;assert.ok(shape&&shape.pitch===3);
  const scale=[0,0,1,2,2],newMask=[2,7,10,11,12,13,14,17,22],markers={1:2,3:10,4:12,5:14,7:22};
  const [px,py]=shape.phase;
  publicRows=rows=>{
    const width=Math.floor((rows[0].length-px*2)/3),height=Math.floor((rows.length-py*2)/3);
    const result=Array.from({length:height*5+py*2},()=>Array(width*5+px*2).fill(shape.backing));
    for(let y=0;y<height;y++)for(let x=0;x<width;x++) {
      const old=Array.from({length:9},(_,i)=>rows[py+y*3+Math.floor(i/3)][px+x*3+i%3]);
      let pixels=Array.from({length:25},(_,i)=>old[scale[Math.floor(i/5)]*3+scale[i%5]]);
      const actor=shape.inks.find(ink=>shape.mask.filter(index=>old[index]===ink).length>=shape.mask.length-1);
      if(actor!==undefined) {
        const corners=[old[0],old[2],old[6],old[8]],floor=corners.every(ink=>ink===corners[0])?corners[0]:shape.floor;
        pixels.fill(floor);for(const [i,index] of [0,4,20,24].entries())pixels[index]=corners[i];
        for(const index of newMask)pixels[index]=actor;
        const marker=shape.mask.find(index=>old[index]!==actor);if(marker!==undefined)pixels[markers[marker]]=old[marker];
      } else {
        for(const sum of [false,true]) {
          const groups=[new Set(),new Set(),new Set()];
          for(let i=0;i<9;i++)groups[Math.sign(sum?i%3+Math.floor(i/3)-2:i%3-Math.floor(i/3))+1].add(old[i]);
          if(groups.every(group=>group.size===1)&&new Set(groups.map(group=>[...group][0])).size===3
            &&(groups[0].has(shape.floor)||groups[2].has(shape.floor))) {
            pixels=Array.from({length:25},(_,i)=>[...groups[Math.sign(sum?i%5+Math.floor(i/5)-4:i%5-Math.floor(i/5))+1]][0]);
            break;
          }
        }
      }
      for(let i=0;i<25;i++)result[py+y*5+Math.floor(i/5)][px+x*5+i%5]=pixels[i];
    }
    return result;
  };
  const input=id=>id===6?6:id+6,original=id=>id===6?6:id-6;
  publicAction=id=>'ACTION'+input(id);
  publicCommand=action=>({action_ref:publicAction(Number(action.action_ref.slice(6))),data:action.action_ref==='ACTION6'
    ?{x:px+Math.floor((action.data.x-px)/3)*5+2,y:py+Math.floor((action.data.y-py)/3)*5+2}:action.data});
  kernelCommand=action=>({action_ref:'ACTION'+original(Number(action.action_ref.slice(6))),data:action.action_ref==='ACTION6'
    ?{x:px+Math.floor((action.data.x-px)/5)*3+1,y:py+Math.floor((action.data.y-py)/5)*3+1}:action.data});
}
const observed=async(board,revision)=>{
  const pixels=publicRows(board.frame),packet={frame_rows:pixels,frame_hash:await publicFrameHash(pixels),level:board.level,
    levels_completed:board.levelsCompleted,state:board.state,available_action_refs:board.availableActionIds.map(publicAction)};
  return {packet,observation:await measureNativeObservation(packet,revision,scope)};
};
let board=world.observe(),proposal,pending=[],local=0,lastLevel=board.level,checkpoint,firstSupport;
const records=[],through=Number(args.get('through')??75);
for(let index=0;index<through;index++) {
  const command=receipt.replayCommands[index],ticket=receipt.executedTickets[index];
  assert.equal(ticket.resets,0,'This prefix intentionally ends before the first recorded Reset');
  if(board.level!==lastLevel){lastLevel=board.level;local=0;}local++;
  assert.equal(hash(board.frame).slice(0,16),command.from,'Public predecessor '+(index+1));
  const before=await observed(board,index+1),action=publicCommand({action_ref:'ACTION'+command.id,data:command.data??{}});
  const own=ticket.outcome.family===family.id;
  if(ticket.actionIndex===0) {
    assert.equal(pending.length,0,'Earlier prefix acquisitions must have been reconciled');
    proposal=await family.propose(before.observation,before.packet.frame_rows,[],receipt.cap-local+1);
  }
  let guard=null;
  if(own) {
    assert.ok(proposal,'Actor proposal at '+(index+1));
    assert.deepEqual(proposal.actions[ticket.actionIndex],action,'Independently selected command '+(index+1));
    assert.equal(proposal.offer.kind,ticket.actorPlan.strategy,'Independently selected strategy '+(index+1));
    guard=await family.before(proposal,ticket.actionIndex,before.packet,before.observation);
    assert.equal(guard.admitted,true,'Actor guard '+(index+1)+': '+guard.reason);
  }
  const memory=structuredClone(family.state());
  board=world.action(command.id,command.data);
  assert.equal(hash(board.frame).slice(0,16),command.to,'Public return '+(index+1));
  const after=await observed(board,index+2);
  const outcome=own?await family.after(proposal,ticket.actionIndex,before.observation,after.observation,
    before.packet.frame_rows,after.packet.frame_rows):null;
  const expectedReturn=index+1===through&&args.has('final-reason')
    ?{matched:true,seal_prefix:true,reason:args.get('final-reason')}:ticket.outcome;
  if(own)for(const key of ['matched','seal_prefix','reason'])assert.deepEqual(outcome[key],expectedReturn[key],
    'Received native return '+(index+1)+' '+key);
  pending.push({before,after,action,proposal,index:ticket.actionIndex,frames:board.frames?.map(publicRows)??[],own});
  const sealed=ticket.outcome.seal_prefix||receipt.executedTickets[index+1]?.planId!==ticket.planId;
  if(sealed) {
    for(const item of pending) {
      if(item.own)await family.record(item.before.observation,item.after.observation,item.action,
        item.before.packet.frame_rows,item.after.packet.frame_rows,item.proposal,item.index,item.frames);
      else await family.observePublicOutcome?.(item.before.observation,item.after.observation,item.action,
        item.before.packet.frame_rows,item.after.packet.frame_rows,item.frames);
      if(!firstSupport&&family.state().transfer?.support)firstSupport={globalCommand:index+1,
        observation:item.after.observation.observation_ref,law:structuredClone(family.state().transfer.support)};
    }
    pending=[];
  }
  const currentMemory=structuredClone(family.state());
  const graph=splitNativeState(currentMemory,'productive-prefix'),fragments=new Map(graph.fragments.map(item=>[item.id,item.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),currentMemory);
  records.push({globalCommand:index+1,level:ticket.level,levelCommand:local,command:action,
    nativeStrategy:ticket.actorPlan?.strategy??null,independentlyProposed:own,guard,outcome,
    before:hash(before.packet.frame_rows),after:hash(after.packet.frame_rows),sealed,
    supportLaw:currentMemory.transfer?.support??null});
  if(index+1===through)checkpoint={memory,before,after,proposal,index:ticket.actionIndex,
    memoryAfter:currentMemory,receivedOutcome:ticket.outcome};
}
assert.equal(pending.length,0);
const {memory,before,after,proposal:bound,index:stepIndex}=checkpoint,step=bound.steps[stepIndex];
const prior=d.decode(before.packet.frame_rows,memory.shape,memory),current=d.decode(after.packet.frame_rows,memory.shape,memory);
assert.ok(prior&&current);
const unexpected=[...current.tiles.keys()].filter(cell=>d.isKnownMedium(prior.tiles.get(cell),memory,before.observation)
  &&!d.matchesSupport(prior,memory,before.observation,cell)&&d.matchesSupport(current,memory,after.observation,cell));
const obstruction=step.clearLinkedObstruction;
const priorCount=d.relayPose(prior,memory)?.loads.length??d.loadCells(prior).length;
const currentCount=d.relayPose(current,memory)?.loads.length??d.loadCells(current).length;
const sceneSummary=scene=>({actors:scene.actors,active:scene.active,goals:scene.goals,plates:scene.plates,
  loads:d.loadCells(scene),tiles:[...scene.tiles].filter(([cell,tile])=>unexpected.includes(cell)||cell===obstruction||cell===step.from||cell===step.to||tile.mirror||tile.object||tile.preview)});
const diagnosis={step,obstruction:obstruction??null,unexpected,priorCount,currentCount,
  clauses:{tagged:!!obstruction,oneSupport:unexpected.length===1,oneLoadLost:priorCount-currentCount===1,
    adjacent:!!obstruction&&unexpected.length===1&&d.distance(obstruction,unexpected[0])===1,
    portableBefore:!!obstruction&&d.portable(prior.tiles.get(obstruction)),
    gateAfter:!!obstruction&&!!current.tiles.get(obstruction)?.gate,
    heldBefore:d.pressureHeld(prior,step.from),heldAfter:d.pressureHeld(current,step.from)},
  prior:sceneSummary(prior),current:sceneSummary(current),
  revisionPiston:d.observedRevisionPiston(memory,step,prior,current,before.observation,after.observation)??null,
  usefulSupport:unexpected.map(cell=>({cell,opensObjective:d.supportOpensObjective(current,memory,unexpected,cell)})),
  unplannedMaterialLoss:d.unplannedMaterialLoss(memory,step,prior,current,before.observation,after.observation)};
const next=await observed(board,through+1),nextProposal=await family.propose(next.observation,next.packet.frame_rows,[],receipt.cap-local);
const continuation=[];let currentObservation=next,currentProposal=nextProposal;
const componentActions=Number(args.get('component-actions')??0);
assert.ok(Number.isInteger(componentActions)&&componentActions>=0&&componentActions<=4,'At most four component actions after the received prefix');
while(continuation.length<componentActions&&board.level===lastLevel&&board.state==='NOT_FINISHED'&&currentProposal) {
  const gathered=[];
  for(const [index,action] of currentProposal.actions.entries()) {
    if(continuation.length>=componentActions)break;
    const before=currentObservation,guard=await family.before(currentProposal,index,before.packet,before.observation);
    assert.equal(guard.admitted,true,'The component continuation must be admissible');
    const prior=board,physicalCommand=kernelCommand(action);board=world.action(Number(physicalCommand.action_ref.slice(6)),physicalCommand.data);
    const after=await observed(board,through+continuation.length+2);
    const outcome=await family.after(currentProposal,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
    gathered.push({before,after,action,index,frames:board.frames?.map(publicRows)??[]});
    continuation.push({operationAfterPrefix:continuation.length+1,kind:currentProposal.offer.kind,action,guard,outcome,
      before:hash(prior.frame),after:hash(board.frame),beforeLevel:prior.level,afterLevel:board.level,
      beforeLevelsCompleted:prior.levelsCompleted,afterLevelsCompleted:board.levelsCompleted,state:board.state});
    currentObservation=after;
    if(outcome.seal_prefix)break;
  }
  for(const item of gathered)await family.record(item.before.observation,item.after.observation,item.action,
    item.before.packet.frame_rows,item.after.packet.frame_rows,currentProposal,item.index,item.frames);
  if(board.level!==lastLevel||board.state!=='NOT_FINISHED')break;
  currentProposal=await family.propose(currentObservation.observation,currentObservation.packet.frame_rows,[],receipt.cap-local-continuation.length);
}
const report={schema:'sic-productive-release-public-reconstruction-v1',createdAt:new Date().toISOString(),variant,
  sourceComparison:{path:comparisonPath,sha256:hash(comparisonBytes)},sourceReceipt:{path:receiptPath,sha256:hash(receiptBytes)},
  actorSource:{reference:args.has('working-tree')?null:reference,path:actorPath,sha256:hash(source),workingTree:args.has('working-tree'),diagnosticExportOnly:true,
    executedInstrumentedSha256:hash(source.toString()+diagnosticExport)},sourceFiles,
  loadedComponentModules:[...loadedModules.values()].sort((a,b)=>a.path.localeCompare(b.path)),
  commandCount:records.length,independentlyProposed:records.filter(row=>row.independentlyProposed).length,
  publicInputsAndReturnsVerified:true,nativeOutcomesVerified:true,prefixAcquisitionsDeferred:true,
  firstSupport,records,checkpoint,diagnosis,nextProposal:nextProposal??null,componentContinuation:continuation,
  credits:{autonomousWins:0,strictPairs:0,signatureChains:0,wholeCourseTransfers:0}};
const output=resolve(args.get('output'));await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({output,sha256:hash(await readFile(output)),commands:records.length,
  independentlyProposed:report.independentlyProposed,firstSupport,clauses:diagnosis.clauses,
  materialBodies:checkpoint.memory.transfer?.materialBodies??null,
  acquiredConversion:checkpoint.memoryAfter.linkedConversion??null,
  unplannedMaterialLoss:diagnosis.unplannedMaterialLoss,nextKind:nextProposal?.offer.kind??null,
  nextActions:nextProposal?.actions??null,componentContinuation:continuation},null,2));

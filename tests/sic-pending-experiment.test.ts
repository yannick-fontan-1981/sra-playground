import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { experimentHabitat, type Point } from './fixtures/sic-pending-experiment-habitat.ts';

const received=JSON.parse(await readFile(new URL('./fixtures/sic-pending-experiment-public.json',import.meta.url),'utf8'));
const {createObservedActorComposition}=await import(process.env.SIC_PENDING_EXPERIMENT_COMPONENT
  ??new URL('../src/sic/observed-actor-composition.ts',import.meta.url).href);
const standard:readonly [string,Point][]=[['ACTION1',[0,-1]],['ACTION2',[0,1]],['ACTION3',[-1,0]],['ACTION4',[1,0]]];
const permuted:readonly [string,Point][]=[['ACTION3',[0,-1]],['ACTION1',[0,1]],['ACTION5',[-1,0]],['ACTION2',[1,0]]];
const variants=[{pitch:3,inks:[6,14],commands:standard,offset:[0,0] as Point},
  {pitch:5,inks:[11,9],commands:permuted,offset:[1,0] as Point}];

function proposal(offer:any,steps=offer.steps) {
  return {status:'proposed',kind:'sic_observed_actor_composition',offer,steps,actions:steps.map((step:any)=>step.action)};
}
function nativeRoundTrip(value:any) {
  const graph=splitNativeState(value,'pending-experiment-contract');
  const fragments=new Map(graph.fragments.map(fragment=>[fragment.id,fragment.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),value);
}
function paintTile(rows:number[][],shape:any,cell:string,paint:(ink:number,index:number)=>number) {
  const [cx,cy]=cell.split(',').map(Number),{pitch,phase}=shape;
  for(let y=0;y<pitch;y++)for(let x=0;x<pitch;x++){
    const py=phase[1]+cy*pitch+y,px=phase[0]+cx*pitch+x;
    rows[py][px]=paint(rows[py][px],y*pitch+x);
  }
}
function glyph(rows:readonly(readonly number[])[],shape:any,cell:string) {
  const [cx,cy]=cell.split(',').map(Number),pixels=[];
  for(let y=0;y<shape.pitch;y++)for(let x=0;x<shape.pitch;x++)
    pixels.push(rows[shape.phase[1]+cy*shape.pitch+y][shape.phase[0]+cx*shape.pitch+x]);
  return pixels.join(',');
}
async function observation(before:any,rows:number[][],revision:number,changes={}) {
  const packet={...before.packet,frame_rows:rows,frame_hash:await publicFrameHash(rows),...changes};
  return {packet,observation:await measureNativeObservation(packet,revision,'pending-experiment-contract')};
}
async function accept(context:any,p:any,index:number,before:any,after:any) {
  const outcome=await context.family.after(p,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
  await context.family.record(before.observation,after.observation,p.actions[index],before.packet.frame_rows,after.packet.frame_rows,p,index,[]);
  return outcome;
}
async function prepared(variant=variants[0],secondary:'withdrawal'|'activation'='withdrawal',options={}) {
  const game=experimentHabitat(variant.pitch,variant.inks,variant.commands,secondary,{offset:variant.offset,...options});
  const family=createObservedActorComposition(undefined,true),entry=await game.observed();
  await family.propose(entry.observation,entry.packet.frame_rows,[],96);
  assert.ok(family.state().shape,'the public frame must first establish the actor interface');
  const cell=(x:number,y:number)=>[x+variant.offset[0],y+variant.offset[1]].join(',');
  const motor=(dx:number,dy:number)=>variant.commands.find(([,axis])=>axis[0]===dx&&axis[1]===dy)![0];
  let position=[2+variant.offset[0],3+variant.offset[1]];
  // Public calibration returns establish the command directions; no role or
  // direction is inserted into the family memory by this fixture.
  for(const axis of [[1,0],[-1,0],[0,-1],[0,1]] as const){
    const before=await game.observed(),to=[position[0]+axis[0],position[1]+axis[1]];
    const step={action:{action_ref:motor(...axis),data:{}},actor:variant.inks[0],from:position.join(','),to:to.join(',')};
    const p=proposal({ink:variant.inks[0],steps:[step],kind:'calibrate_actor_action',score:0});
    assert.equal((await family.before(p,0,before.packet,before.observation)).admitted,true);
    game.perform(step.action);
    const after=await game.observed();
    assert.equal((await accept({family},p,0,before,after)).matched,true);
    position=to;
  }
  const before=await game.observed(),shape=family.state().shape!;
  assert.equal(family.state().directions.length,4,'directions must be acquired from the calibration pixels');
  const peer=cell(2,7),stance=cell(3,7),target=cell(4,7),[x,y]=peer.split(',').map(Number);
  const selection={action:{action_ref:'ACTION6',data:{x:shape.phase[0]+x*shape.pitch+(shape.pitch-1)/2,
    y:shape.phase[1]+y*shape.pitch+(shape.pitch-1)/2}},from:position.join(','),actor:variant.inks[0],select:variant.inks[1]};
  const approach={action:{action_ref:motor(1,0),data:{}},from:peer,to:stance,actor:variant.inks[1],tile:glyph(before.packet.frame_rows,shape,stance)};
  const contact={action:{action_ref:motor(-1,0),data:{}},from:stance,actor:variant.inks[1],contact:target,tile:glyph(before.packet.frame_rows,shape,target)};
  const offer={ink:variant.inks[1],steps:[selection,approach,contact],kind:'test_displacement_on_withdrawal',score:1,
    target,test:JSON.stringify([variant.inks[1],stance,motor(-1,0),'withdraw',contact.tile])};
  return {family,game,before,p:proposal(offer,[selection]),variant,shape,peer,stance,target};
}
async function select(context:any) {
  const {family,game,p,before}=context;
  assert.equal((await family.before(p,0,before.packet,before.observation)).admitted,true);
  game.perform(p.actions[0]);
  const after=await game.observed();
  assert.equal((await accept(context,p,0,before,after)).matched,true);
  return after;
}

test('the exact public checkpoints reject wasted selections and retain the causal gate guard',async()=>{
  assert.equal(received.matchedOperations,91);
  for(const capture of received.captures){
    const family=createObservedActorComposition(undefined,true);
    family.restore(capture.prior);
    const next=await family.propose(capture.before.observation,capture.before.packet.frame_rows,[],97-capture.row.index);
    assert.ok(next,'another admissible public experiment must remain available');
    const selected=capture.proposal.steps[0].select;
    assert.ok(!(next.steps[0].select===selected&&['test_displacement_on_withdrawal','test_gate_response_after_repeated_route'].includes(next.offer.kind)),
      'selection must not prepare a departure already rejected by the unchanged gate guard');
    family.restore(capture.current);
    const cause=capture.diagnostic.matching.find((item:any)=>item.offer.kind==='test_displacement_on_withdrawal').offer;
    const guard=await family.before(proposal(cause),0,capture.after.packet,capture.after.observation);
    assert.deepEqual(guard,{admitted:false,reason:'observed_gate_would_close_on_occupant'});
    assert.equal(family.state().roles[selected].pull,undefined,'selection alone acquires no pulling role');
  }
});

for(const variant of variants)test('confirmed selection and interrupted approach preserve the causal experiment at pitch '+variant.pitch,async()=>{
  const context=await prepared(variant),after=await select(context),{family,p,game}=context;
  assert.ok(family.state().pendingExperiment);
  nativeRoundTrip(family.state().pendingExperiment);
  nativeRoundTrip(family.state());
  assert.equal(family.state().guarded.includes(p.offer.test),false,'selection is not an experiment return');
  const approach=await family.propose(after.observation,after.packet.frame_rows,[],90);
  assert.equal(approach.offer.kind,p.offer.kind);
  nativeRoundTrip(approach);
  assert.equal(approach.steps[0].to,context.stance);
  assert.equal(approach.steps.at(-1).contact,context.target);
  assert.equal((await family.before(approach,0,after.packet,after.observation)).admitted,true);
  game.perform(approach.actions[0]);
  const atContact=await game.observed();
  assert.equal((await accept(context,approach,0,after,atContact)).matched,true);
  assert.equal(family.state().guarded.includes(p.offer.test),false,'approach is not an experiment return');
  assert.equal(family.state().pendingExperiment?.at,atContact.observation.observation_ref);
  nativeRoundTrip(family.state());
  const contact=await family.propose(atContact.observation,atContact.packet.frame_rows,[],89);
  assert.equal(contact.steps[0].contact,context.target);
  nativeRoundTrip(contact);
  assert.equal((await family.before(contact,0,atContact.packet,atContact.observation)).admitted,true);
  game.perform(contact.actions[0]);
  const returned=await game.observed();
  await accept(context,contact,0,atContact,returned);
  assert.equal(family.state().pendingExperiment,undefined);
  assert.equal(family.state().guarded.includes(p.offer.test),true);
  assert.equal(family.state().roles[variant.inks[1]].pull,returned.observation.observation_ref,'only the actual displacement return acquires pulling');
  nativeRoundTrip(family.state());
});

test('a gate experiment retains its public release action and learns no gate law from selection',async()=>{
  const context=await prepared(variants[0],'activation',{pressure:[2,7],pressureGate:{cell:[6,7]}});
  const {family,game,shape}=context;
  await select(context);
  const manual=async(step:any)=>{
    const before=await game.observed(),p=proposal({ink:step.select??step.actor,steps:[step],kind:'calibrate_actor_action',score:0});
    assert.equal((await family.before(p,0,before.packet,before.observation)).admitted,true);
    game.perform(step.action);
    const after=await game.observed();
    await accept(context,p,0,before,after);
    await family.propose(after.observation,after.packet.frame_rows,[],80);
    return {before,after};
  };
  await manual({action:{action_ref:'ACTION4',data:{}},actor:14,from:'2,7',to:'3,7'});
  const pressing=await manual({action:{action_ref:'ACTION3',data:{}},actor:14,from:'3,7',to:'2,7'});
  const switched=await manual({action:{action_ref:'ACTION6',data:{x:shape.phase[0]+2*shape.pitch+1,
    y:shape.phase[1]+3*shape.pitch+1}},actor:14,from:'2,7',select:6});
  const current=switched.after;
  const state=structuredClone(family.state());
  // Supply an arbitration-revision request backed by the observed pressure
  // contrast. The gate and its control were recognized from pixels above.
  state.revisionCause={signature:current.observation.frame_hash,
    evidence:[pressing.before.observation.observation_ref,pressing.after.observation.observation_ref]};
  family.restore(state);
  const planned=await family.propose(current.observation,current.packet.frame_rows,[],78);
  assert.equal(planned.offer.kind,'test_gate_response_after_repeated_route');
  assert.ok(planned.steps[0].select!==undefined);
  assert.ok(planned.offer.steps[1]?.revisionGate,'the original offer must name its causal action before selecting');
  const gate=planned.offer.steps[1].revisionGate,priorLaws=structuredClone(family.state().revisionGateLaws??{});
  game.perform(planned.actions[0]);
  const selected=await game.observed();
  await accept(context,planned,0,current,selected);
  assert.ok(family.state().pendingExperiment);
  nativeRoundTrip(family.state().pendingExperiment);
  assert.deepEqual(family.state().revisionGateLaws??{},priorLaws);
  assert.equal(family.state().revisionGateTrials?.includes(gate.key)??false,false);
  const release=await family.propose(selected.observation,selected.packet.frame_rows,[],77);
  assert.equal(release.offer.kind,planned.offer.kind);
  assert.equal(release.steps[0].revisionGate.key,gate.key);
  assert.equal((await family.before(release,0,selected.packet,selected.observation)).admitted,true);
  nativeRoundTrip(release);
  game.perform(release.actions[0]);
  const returned=await game.observed();
  await accept(context,release,0,selected,returned);
  assert.equal(family.state().pendingExperiment,undefined);
  assert.equal(family.state().revisionGateTrials.includes(gate.key),true);
  assert.equal(family.state().revisionGateLaws[gate.gate].closedWhenPressed,false);
});

for(const ambiguous of [false,true])test((ambiguous?'ambiguous':'contradictory')+' selection does not retain or credit an experiment',async()=>{
  const context=await prepared(),{family,p,before,shape,peer}=context;
  const prior=structuredClone(family.state()),rows=structuredClone(before.packet.frame_rows);
  if(ambiguous)paintTile(rows,shape,peer,(ink,index)=>index===shape.pitch*shape.pitch-Math.ceil(shape.pitch/2)?7:ink);
  const after=await observation(before,rows,before.observation.revision+1);
  const returned=await accept(context,p,0,before,after);
  assert.equal(returned.matched,false);
  assert.equal(family.state().pendingExperiment,undefined);
  assert.equal(family.state().guarded.includes(p.offer.test),false);
  assert.deepEqual(family.state().directions,prior.directions,'unrelated measured directions remain acquired');
});

test('contradicted approach discards its preparation and preserves unrelated acquired effects',async()=>{
  const context=await prepared(),after=await select(context),{family,p}=context;
  const approach=await family.propose(after.observation,after.packet.frame_rows,[],90);
  const roles=structuredClone(family.state().roles);
  const unchanged=await observation(after,structuredClone(after.packet.frame_rows),after.observation.revision+1);
  assert.equal((await accept(context,approach,0,after,unchanged)).matched,false);
  assert.equal(family.state().pendingExperiment,undefined);
  assert.equal(family.state().guarded.includes(p.offer.test),false);
  for(const [ink,role] of Object.entries(roles))assert.deepEqual(family.state().roles[ink],role);
});

test('changed opportunity, objective, interface, level or budget cancels only the pending experiment',async()=>{
  for(const change of ['object','objective','command','level','time','actions','abort']){
    const context=await prepared(),after=await select(context),{family}=context;
    const directions=structuredClone(family.state().directions);
    let current=after,remaining=90,execution:any=undefined;
    if(change==='object'){
      const rows=structuredClone(after.packet.frame_rows);
      paintTile(rows,context.shape,context.target,()=>context.shape.floor);
      current=await observation(after,rows,after.observation.revision+1);
    }else if(change==='objective'){
      const state=structuredClone(family.state());
      state.goals.push('1,1');
      family.restore(state);
    }else if(change==='command'){
      current=await observation(after,after.packet.frame_rows,after.observation.revision+1,
        {available_action_refs:after.packet.available_action_refs.filter((action:string)=>action!==context.p.offer.steps.at(-1).action.action_ref)});
    }else if(change==='level'){
      current=await observation(after,after.packet.frame_rows,after.observation.revision+1,{level:2,levels_completed:1});
    }else if(change==='time')execution={yieldControl:async()=>{},now:()=>100,deadlineMs:100};
    else if(change==='actions')remaining=1;
    else execution={yieldControl:async()=>{},signal:AbortSignal.abort()};
    const next=await family.propose(current.observation,current.packet.frame_rows,[],remaining,execution);
    assert.equal(family.state().pendingExperiment,undefined,change);
    assert.equal(next?.offer.continuingExperiment,undefined,change);
    if(change!=='level')assert.deepEqual(family.state().directions,directions,change+' must not erase other acquired effects');
  }
});

test('a new gate contradiction blocks a retained experiment before its causal command',async()=>{
  const capture=received.captures[0],family=createObservedActorComposition(undefined,true);
  // Contract fault injection: retain the received intent while keeping the full
  // acquired gate law. This is not an actor-selection or arena success.
  family.restore(capture.prior);
  await family.record(capture.before.observation,capture.after.observation,capture.proposal.actions[0],
    capture.before.packet.frame_rows,capture.after.packet.frame_rows,capture.proposal,0,[]);
  assert.ok(family.state().pendingExperiment,'a confirmed click can carry an intention before revalidation');
  const next=await family.propose(capture.after.observation,capture.after.packet.frame_rows,[],14);
  assert.equal(family.state().pendingExperiment,undefined);
  assert.equal(next?.offer.continuingExperiment,undefined);
  assert.equal(family.state().guarded.includes(capture.proposal.offer.test),false,'the rejected causal command was never tried');
});

test('the native state graph still rejects an explicit undefined field',()=>{
  assert.throws(()=>nativeRoundTrip({pendingExperiment:{offer:undefined}}));
  nativeRoundTrip({pendingExperiment:null});
});

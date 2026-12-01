import assert from 'node:assert/strict';
import test from 'node:test';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { splitNativeState,hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { experimentHabitat,type Point } from './fixtures/sic-pending-experiment-habitat.ts';
import { observedLoadTransition,type LoadEffectWitness } from '../src/sic/observed-load-transition.ts';

const variants=[{pitch:3,inks:[6,14],commands:[['ACTION1',[0,-1]],['ACTION2',[0,1]],['ACTION3',[-1,0]],['ACTION4',[1,0]]]},
  {pitch:5,inks:[11,9],commands:[['ACTION3',[0,-1]],['ACTION1',[0,1]],['ACTION5',[-1,0]],['ACTION2',[1,0]]]}] as const;
const proposal=(offer:any,steps=offer.steps)=>({offer,steps,actions:steps.map((step:any)=>step.action),kind:'sic_observed_actor_composition',status:'proposed'});
const jsonRoundTrip=(value:any)=>{
  const graph=splitNativeState(value,'load-composition-public-contract');
  const fragments=new Map(graph.fragments.map(fragment=>[fragment.id,fragment.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),value);
};
async function habitat(variant=variants[0],secondary:'withdrawal'|'activation'='withdrawal',inherited?:unknown) {
  const commands=variant.commands as readonly (readonly [string,readonly [number,number]])[];
  const game=experimentHabitat(variant.pitch,variant.inks,commands as readonly [string,Point][],secondary);
  const family=createObservedActorComposition(undefined,true),entry=await game.observed();
  await family.propose(entry.observation,entry.packet.frame_rows,[],96);
  if(inherited)family.restore(inherited);
  const motor=(dx:number,dy:number)=>commands.find(([,axis])=>axis[0]===dx&&axis[1]===dy)![0];
  const act=async(p:any,index=0)=>{
    const before=await game.observed();
    assert.equal((await family.before(p,index,before.packet,before.observation)).admitted,true);
    game.perform(p.actions[index]);const after=await game.observed();
    const result=await family.after(p,index,before.observation,after.observation,before.packet.frame_rows,after.packet.frame_rows);
    await family.record(before.observation,after.observation,p.actions[index],before.packet.frame_rows,after.packet.frame_rows,p,index,[]);
    jsonRoundTrip(family.state());
    return {before,after,result};
  };
  let position=[2,3];
  for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]] as const){
    const to=[position[0]!+dx,position[1]!+dy];
    await act(proposal({ink:variant.inks[0],kind:'calibrate_actor_action',score:0,
      steps:[{actor:variant.inks[0],action:{action_ref:motor(dx,dy),data:{}},from:position.join(','),to:to.join(',')}]}));
    position=to;
  }
  for(const step of [{from:'2,3',to:'3,3'},{from:'3,3',contact:'4,3'}]){
    await act(proposal({ink:variant.inks[0],kind:'test_reachable_object_contact',score:0,test:'public-push-'+step.from,target:'4,3',
      steps:[{actor:variant.inks[0],action:{action_ref:motor(1,0),data:{}},...step}]}));
  }
  const address=(cell:string)=>{
    const shape=family.state().shape!,[x,y]=cell.split(',').map(Number);
    return {action_ref:'ACTION6',data:{x:shape.phase[0]+x!*shape.pitch+(shape.pitch-1)/2,y:shape.phase[1]+y!*shape.pitch+(shape.pitch-1)/2}};
  };
  return {variant,game,family,motor,act,address};
}
async function withdraw(context:Awaited<ReturnType<typeof habitat>>){
  const {family,variant,motor,act,address}=context;
  const steps=[{actor:variant.inks[0],from:'4,3',select:variant.inks[1],action:address('2,7')},
    {actor:variant.inks[1],from:'2,7',to:'3,7',action:{action_ref:motor(1,0),data:{}}},
    {actor:variant.inks[1],from:'3,7',contact:'4,7',action:{action_ref:motor(-1,0),data:{}}}];
  for(const step of steps)await act(proposal({ink:variant.inks[1],kind:'test_displacement_on_withdrawal',score:0,target:'4,7',test:'public-withdrawal',steps:[step]}));
  return structuredClone(family.state());
}

for(const variant of variants)test('public returns acquire actor-specific cargo effects at pitch '+variant.pitch,async()=>{
  const context=await habitat(variant),before=structuredClone(context.family.state().observedLoadEffects);
  assert.ok(before?.some(effect=>effect.motion==='push'));
  assert.ok(!before?.some(effect=>effect.motion==='pull'));
  const state=await withdraw(context),effects=state.observedLoadEffects!;
  const push=effects.find(effect=>effect.motion==='push')!,pull=effects.find(effect=>effect.motion==='pull')!;
  assert.ok(push&&pull);assert.notEqual(push.actorContext,pull.actorContext);
  assert.equal(push.loadContext,pull.loadContext,'two compatible cargo instances use the same observed body');
  assert.equal(JSON.parse(push.actorContext)[2],String(variant.inks[0]));
  assert.equal(JSON.parse(pull.actorContext)[2],String(variant.inks[1]));
  assert.ok(push.evidence.length>=2&&pull.evidence.length>=2);
  assert.equal(context.family.state().directions.length,4);
});

test('a contradictory cargo return keeps other actors and command knowledge',async()=>{
  const positive=await withdraw(await habitat()),negative=await withdraw(await habitat(variants[0],'activation',positive));
  const effects=negative.observedLoadEffects!;
  const pull=effects.find(effect=>effect.motion==='pull')!,stays=effects.find(effect=>effect.motion==='no_pull'&&effect.actorContext===pull.actorContext)!;
  assert.ok(stays,'the contrary public return is recorded for the matching actor and load');
  assert.ok(effects.some(effect=>effect.motion==='push'&&effect.actorContext!==pull.actorContext));
  assert.equal(negative.directions.length,4);
  const pose={actors:[{id:'same-actor',cell:'0,0',context:pull.actorContext}],loads:[{id:'same-cargo',cell:'0,-1',context:pull.loadContext}]};
  const result=observedLoadTransition({effects:effects as LoadEffectWitness[],traversable:()=>true,
    guard:()=>({admitted:true,reason:'clear-visible-ground',evidence:['public-ground']})},pose,'same-actor',
    {command:'mapped-direction',axis:[0,1],evidence:['acquired-motor']});
  assert.equal(result?.kind,'inquiry','contradictory returns cannot become an assumed pull');
});

test('a preparation continues through movement and a second actor selection without premature credit',async()=>{
  const context=await habitat(),{variant,family,game,motor,act,address}=context;
  const loads=['4,7','5,3'],steps=[
    {actor:variant.inks[0],from:'4,3',to:'3,3',action:{action_ref:motor(-1,0),data:{}},
      loads:{from:loads,to:loads},roster:[{ink:variant.inks[0],cell:'4,3'},{ink:variant.inks[1],cell:'2,7'}]},
    {actor:variant.inks[0],from:'3,3',select:variant.inks[1],action:address('2,7')},
    {actor:variant.inks[1],from:'2,7',to:'3,7',action:{action_ref:motor(1,0),data:{}},
      loads:{from:loads,to:loads},roster:[{ink:variant.inks[0],cell:'3,3'},{ink:variant.inks[1],cell:'2,7'}]},
    {actor:variant.inks[1],from:'3,7',contact:'4,7',action:{action_ref:motor(-1,0),data:{}}}];
  const offer={ink:variant.inks[0],steps,kind:'prepare_admissible_load_effect',score:0,test:'joint-public-cargo-experiment',target:'4,7',loadExperiment:true};
  await act(proposal(offer,[steps[0]]));
  assert.ok(family.state().pendingExperiment);
  assert.equal(family.state().pendingExperiment!.offer.steps[0]!.select,variant.inks[1]);
  assert.equal(family.state().guarded.includes(offer.test),false);
  let observation=await game.observed(),p=await family.propose(observation.observation,observation.packet.frame_rows,[],80);
  assert.ok(p);assert.equal(p.actions.length,1,'future point command is rebound to the current image');
  assert.equal(p.steps[0]!.select,variant.inks[1]);await act(p);
  assert.ok(family.state().pendingExperiment);assert.equal(family.state().guarded.includes(offer.test),false);
  observation=await game.observed();p=await family.propose(observation.observation,observation.packet.frame_rows,[],79);
  assert.ok(p);assert.equal(p.offer.test,offer.test);await act(p,0);
  assert.ok(family.state().pendingExperiment);assert.equal(family.state().guarded.includes(offer.test),false);
  await act(p,1);
  assert.equal(family.state().pendingExperiment,undefined);
  assert.ok(family.state().guarded.includes(offer.test));
  assert.ok(family.state().observedLoadEffects?.some(effect=>effect.motion==='pull'));
});

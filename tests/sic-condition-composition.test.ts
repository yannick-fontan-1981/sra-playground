import assert from 'node:assert/strict';
import test from 'node:test';
import {compatibleConditions, conditionOutput, discriminatingConditionProbe} from '../src/sic/condition-composition.ts';
import {findRelayPlan, relayGateClosed, type RelayModel, type RelayState} from '../src/sic/observed-relay-plan.ts';
import {buildLevel,extendedModes,playCertificate} from '../scripts/sic-compositional-level-grid.mjs';
import {loadRosterPhysics,playRosterWorld} from '../scripts/sic-roster-worlds.mjs';

const core=await loadRosterPhysics();
const assignments=[0,1,2,3];
const cell=(p:{x:number;y:number})=>p.x+64*p.y;
const choose=(state:any,kind:string)=>{
  const actor=state.heroes.find((hero:any)=>hero.kind===kind);
  const {x,y}=core.cellToPixel(actor.at);
  return {x:x+1,y:y+1};
};
const layout={id:'coupled-door',title:'Coupled door',rows:['#########','#Wg######','#Mg######','#T....g##','#########'],
  circuits:[{id:'c',color:10,buttons:[{x:2,y:1},{x:2,y:2}]}],
  gates:[{at:{x:3,y:3},direction:'E',closedWhen:'released',circuit:'c'}]};
const world=core.compileLevel(layout);
const step=(state:any,kind:string,id:number)=>{
  const selected=core.stepDetailed(world,state,6,choose(state,kind)).state;
  return core.stepDetailed(world,selected,id).state;
};

test('individual physical controls cannot stand in for a learned joint premise',async()=>{
  const sample=(inputs:number)=>{
    let s=core.initialState(world);
    if(inputs&1)s=step(s,'warrior',4);
    if(inputs&2)s=step(s,'merchant',4);
    return {inputs,output:!core.gateClosed(world,s,0),reference:'return-'+inputs};
  };
  const observed=[sample(0),sample(1),sample(3)];
  const rivals=compatibleConditions(2,observed);
  assert.ok(rivals.length>1);
  assert.deepEqual(discriminatingConditionProbe(rivals,assignments),{inputs:2,separatesAtLeast:1});
  observed.push(sample(2));
  const laws=compatibleConditions(2,observed);
  assert.deepEqual(laws,[{mask:3,mode:'all',polarity:true}]);
  const partial=step(step(core.initialState(world),'warrior',4),'thief',4);
  const pose=(s:any):RelayState=>({actors:s.heroes.map((h:any)=>cell(h.at)),reflectors:[],loads:[],supports:[]});
  const gate={cell:cell(world.gates[0].at),closedWhenPressed:false};
  assert.equal(relayGateClosed({...gate,control:cell(world.buttons[0])},pose(partial),null),false);
  assert.equal(step(partial,'thief',4).failed,true);
  const model:RelayModel={floor:new Set(world.terrain.flatMap((value:string,index:number)=>
      value==='.'?[index%20+64*Math.floor(index/20)]:[])),water:new Set(),plate:null,
    gates:[{...gate,condition:{cells:world.buttons.map(cell),mode:'all',evidence:observed.map(row=>row.reference)}}],
    goals:world.goals.map(cell),arms:[],controls:partial.heroes.map(()=>[{action:'ACTION4',axis:1}]),
    capacity:partial.heroes.map(()=>0),trigger:''};
  assert.equal(relayGateClosed(model.gates[0],pose(partial),null),true);
  const plan=await findRelayPlan(model,pose(partial),{maxNodes:200,yieldControl:async()=>{}});
  assert.ok(plan?.length);
  let real=partial;
  for(const item of plan){
    const kind=real.heroes[item.actor].kind;
    real=step(real,kind,4);
    assert.equal(real.failed,false);
    assert.deepEqual(pose(real),item.after);
  }
  assert.equal(real.complete,true);
});

test('contradiction closes the hypothesis set and a disjunction can use reversed polarity',()=>{
  const observed=assignments.map(inputs=>({inputs,output:inputs===0,reference:'frame-'+inputs}));
  const laws=compatibleConditions(2,observed);
  assert.deepEqual(laws,[{mode:'any',mask:3,polarity:false}]);
  assert.equal(conditionOutput(laws[0],3),false);
  assert.deepEqual(compatibleConditions(2,[...observed,{inputs:0,output:false,reference:'contradiction'}]),[]);
  assert.equal(discriminatingConditionProbe(laws,[2]),undefined);
});

test('the planner can park both controllers on intermediate cells before resuming their own goals',async()=>{
  const cells=[65,66,67,68,193,194,195,196,321,322,323,324,325,326];
  const model:RelayModel={floor:new Set(cells),water:new Set(),plate:null,
    gates:[{cell:323,closedWhenPressed:false,condition:{cells:[66,194],mode:'all',evidence:['isolated-a','isolated-b']}}],
    goals:[68,196,326],arms:[],controls:Array.from({length:3},()=>[{action:'ACTION4',axis:1}]),
    capacity:[0,0,0],trigger:''};
  const start={actors:[65,193,321],reflectors:[],loads:[],supports:[]};
  const plan=await findRelayPlan(model,start,{maxNodes:500,yieldControl:async()=>{}});
  assert.ok(plan?.length);
  const crossing=plan.find(step=>step.actor===2&&step.after.actors[2]===323);
  assert.ok(crossing);
  assert.deepEqual(crossing.before.actors.slice(0,2),[66,194]);
  assert.deepEqual(plan.at(-1)?.after.actors,[68,196,326]);
});

test('a moved mirror creates the support used by the conductor under preset controls',()=>{
  const scenario=buildLevel(3,[3,3,7,7],73,'ray',extendedModes,12);
  const game=playRosterWorld(core,scenario.spec);
  const witness=playCertificate(core,scenario);
  assert.deepEqual(witness.actions.slice(0,3).map((item:{id:number})=>item.id),[2,4,5]);
  let end;
  for(const action of witness.actions)end=game.step(action.id,action.data);
  assert.equal(end.levelsCompleted,1);
});

test('sharing the terminal gallery admits a competing assignment with the same initial control laws',()=>{
  const [separate,shared]=[false,true].map(gallery=>buildLevel(3,[3,3,7,7],0,'ray',extendedModes,15,gallery));
  const cross=(scenario:typeof shared)=>{
    const model=core.compileLevel(scenario.spec);
    let frame=core.initialState(model);
    for(const id of [2,4,5,3,1])frame=core.stepDetailed(model,frame,id).state;
    for(let x=1;x<15;x++)frame=core.stepDetailed(model,frame,4).state;
    for(let y=16;y>2;y--)frame=core.stepDetailed(model,frame,1).state;
    for(let x=15;x<19;x++)frame=core.stepDetailed(model,frame,4).state;
    assert.equal(frame.failed,false);
    assert.deepEqual(frame.heroes[frame.active].at,{x:19,y:2});
    return [model,frame] as const;
  };
  const [blocked,atDoor]=cross(separate);
  assert.equal(core.stepDetailed(blocked,atDoor,2).state.failed,true);
  const [gallery,entered]=cross(shared);
  let walked=entered;
  for(let i=0;i<3;i++)walked=core.stepDetailed(gallery,walked,2).state;
  assert.equal(walked.failed,false);
  assert.deepEqual(walked.heroes[walked.active].at,{x:19,y:5});
  assert.ok(playCertificate(core,shared).actions.length);
});

test('a native release can kill an occupied platform and undo restores its exact public frame',()=>{
  const spec={...layout,gates:[],platforms:[{at:{x:3,y:3},circuit:'c',activeWhen:'pressed'}],
    rows:['#########','#Wg######','#Mg######','#T.~..g##','#########']};
  const model=core.compileLevel(spec);
  const game=new core.QuartetPuzzleSession([spec],'LAB0');
  const state=core.initialState(model);
  const select=(kind:string)=>{
    const now=kind==='thief'?state:{...state,heroes:state.heroes.map((hero:any)=>
      hero.kind===kind?{...hero,at:{...hero.at,x:hero.at.x+1}}:hero)};
    game.action(6,choose(now,kind));
  };
  game.action(4);
  game.action(6,choose(state,'merchant'));
  game.action(4);
  select('thief');
  game.action(4);
  game.action(4);
  select('warrior');
  const prior=game.observe();
  const failed=game.action(3);
  assert.equal(failed.state,'GAME_OVER');
  const restored=game.undo();
  assert.deepEqual(restored.frame,prior.frame);
  assert.equal(restored.state,prior.state);
});

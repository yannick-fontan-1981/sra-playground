import {test} from 'node:test';
import assert from 'node:assert/strict';
import {interactionRoute, obligations, Team} from '../src/gsa/team.ts';
import {relayAxes} from '../src/sic/observed-relay-plan.ts';

// A line of travel with two independent side tracks. Reflect and translate
// the whole scene, permute the active actor and change the gate pigment.
function scene(origin, axis, accent) {
  const side=Math.abs(axis)===1?64:1;
  const targets=[origin+side+axis,origin-side+axis];
  const xy=p=>[p%64,p>>6].join();
  const gate=origin+3*axis;
  const floor=new Set([...Array.from({length:8},(_,i)=>origin+(i-2)*axis),
    origin+side,origin-side,...targets]);
  const state={actors:[origin-axis,origin],loads:[origin-side,origin+side],reflectors:[],supports:[]};
  const model={floor,water:new Set(),arms:[],capacity:[2,2],plate:targets[0],trigger:'ACTION5',
    controls:state.actors.map(()=>relayAxes.map((axis,i)=>({axis,action:'ACTION'+(i+1)}))),
    goals:[origin+4*axis,origin+5*axis],gates:[{cell:gate,closedWhenPressed:false}],
    jointMotion:[undefined,{pieceReach:1,peerReach:0}],allowIntermediatePeerPush:true};
  const plates=targets.map(xy),tiles=new Map(plates.map(p=>[p,{plateAccent:accent}]));
  tiles.set(xy(gate),{gate:{accent,open:false}});
  const field={scene:{tiles,plates}};
  const {required,gates}=obligations(model,field);
  return {model:{...model,gates},state,required,field};
}

test('same-mark obligations preserve both loads while a second actor pushes the first to a goal',()=>{
  for (const [at,axis,ink] of [[655,-1,9],[520,64,0],[780,1,4],[1020,-64,11]]) {
    const {model,state,required}=scene(at,axis,ink);
    assert.equal(required.length,2);
    const open=model.gates[0].opensWhen;
    assert(!open({...state,loads:[required[1]]}));
    const plan=interactionRoute(model,state,0,8,new Set(),required);
    assert(plan?.length);
    assert.equal(plan[0].actor,1);
    assert(plan.every(t=>open(t.after)&&required.every(p=>t.after.loads.includes(p))));
    assert(model.goals.every(p=>plan.at(-1).after.actors.includes(p)));
    const price=plan.reduce((n,t,i)=>n+1+Number(t.actor!==(plan[i-1]?.actor??0)),0);
    assert.equal(price,8);
    assert.equal(interactionRoute(model,state,0,price-1,new Set(),required),undefined);
  }
});

test('a second color, a missing load or an inaccessible finish cannot justify this route',()=>{
  const {model,state,required,field}=scene(520,1,8);
  field.scene.tiles.get(field.scene.plates[0]).plateAccent=2;
  assert.deepEqual(obligations(model,field).required,[]);
  assert.equal(interactionRoute(model,{...state,loads:state.loads.slice(1)},0,20,new Set(),required),undefined);
  model.floor.delete(model.goals[0]);
  assert.equal(interactionRoute(model,state,0,20,new Set(),required),undefined);
});

test('a confirmed actor can plan past three steps but a stale board or level change cancels the suffix',()=>{
  const actors=[{cell:'1,3',ink:2},{cell:'6,3',ink:7}];
  const tiles=new Map(Array.from({length:6},(_,i)=>[(i+1)+',3',{passable:true}]));
  const field={shape:{pitch:3,phase:[0,0]},scene:{actors,active:actors[0],tiles,plates:[],goals:['5,3','6,3']}};
  const b={o:{observation_ref:'fresh',available_action_refs:[1,2,3,4,5,6].map(n=>'ACTION'+n)},left:4};
  const team=new Team();
  assert(team.resume(b,field,new Map([['ACTION3',[1,0]]])));
  assert.equal(team.continueRoute({...b,left:3}),undefined);
  assert.equal(team.continueRoute({...b,o:{...b.o,observation_ref:'old'}}),undefined);
  const p=team.continueRoute(b);
  assert.equal(p.command.action_ref,'ACTION3');
  assert.equal(p.induction.intent.measured,true);
  assert.equal(p.induction.intent.horizon,4);
  assert.equal(p.induction.intent.win,false);
  assert.equal(p.induction.intent.route.length,4);
  team.boundary();
  assert.equal(team.continueRoute(b),undefined);
});

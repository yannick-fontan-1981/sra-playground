import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration,Reasoner} from '../../src/gsa/factors/agent.mjs';
import {reviewModels} from '../../src/gsa/factors/widen.mjs';
import {buildMotion,meets} from '../../src/gsa/factors/participant-motion.mjs';
import {composeMotion} from '../../src/gsa/factors/participant-plans.mjs';
import {outcomeFrom,sceneBinding} from '../../src/gsa/factors/participant-outcomes.mjs';
import {repairMotion} from '../../src/gsa/factors/participant-revision.mjs';
import {compileField} from '../../src/gsa/factors/role-field.mjs';
import {VariableControls} from '../../src/gsa/factors/variable-controls.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const menu=[1,2,3,4,6];
function display(counters,ground=0){
  const g=Array.from({length:12},()=>Array(24).fill(ground));
  for(const [x,y,c] of counters)g[y*3+1][x*3+1]=c;
  return scan(g);
}
const body=t=>({t,rate:3,sign:[1,1],observation:{floor:new Map([[0,3]]),moves:3}});
function example(arrival=false){
  const scene=display([[0,1,1],[4,1,arrival?2:1]]),terms=scene.objects;
  return {terms,route:[4],bodies:(arrival?terms.slice(0,1):terms).map(body),
    ...arrival?{relation:'contact'}:{outcome:'common'}};
}
function corridor(places,groups,extra={}){
  const points=Array.from({length:8},(_,i)=>[i,0]);
  const field={points,groups,places,actions:[3,4],linked:[],selectable:groups.map((_,i)=>i),
    linksTo:points.map(([i])=>[-1,-1,i-1,i===7?-1:i+1]),...extra};
  return {field,state:{places,mode:0},signs:places.map(()=>[1,1]),forbidden:new Set(),
    goals:[{assignments:[[0,[6]]]}]};
}
const domain=ctx=>compileField(ctx.field,ctx.signs,ctx.goals,ctx);
const input=d=>({input:d});
const expected=places=>s=>String(s.places)===String(places);

test('planning in receiver coordinates is independent of advice on moving to the right',()=>{
  const base=configuration('factoredexpanded');
  assert.deepEqual(configuration('factoredrolesetswithoutrolebindingpreflight'),base);
  function dispatch(inputProjection){
    const agent=Object.assign(Object.create(Reasoner.prototype),{pending:{c:{d:4},plan:{inputProjection}},meanings:{advise:intent=>({intent,key:3})},
      choose:()=>({action:{action_ref:'ACTION4'},modeling:{question:{}}})});
    const b={o:{available_action_refs:menu.map(d=>'ACTION'+d)}};
    return agent.translate(b).action.action_ref;
  }
  assert.equal(dispatch({control:4}),'ACTION4');
  assert.equal(dispatch(),'ACTION3');
});
test('even duplicate proposals are charged against the generation budget',()=>{
  const result=reviewModels({seeds:[{}],alternatives:()=>Array.from({length:207},(_,i)=>({
    key:'axis'+i,values:Array(12).fill(1)})),identify:()=>0,history:[],initial:()=>0,
    generate:97,depth:3});
  assert.equal(result.stats.generated,97);assert(result.stats.cut);assert.equal(result.stats.tried,0);
});
test('W208 M · meeting extends to a different multiplicity on a replaced substrate',()=>{
  const prior=outcomeFrom(example(),true);
  const s=display([[0,1,1],[2,1,1],[4,1,1],[7,3,3]],8);
  assert(!sceneBinding(s,menu,prior));
  const ctx=sceneBinding(s,menu,prior,true);
  assert.equal(ctx.field.substrate,8);
  assert(domain(ctx).accepts({places:[5,5,5,7]}));
  assert(!domain(ctx).accepts({places:[5,5,6,7]}));
  prior.signs[1][0]=-1;
  assert(!sceneBinding(s,menu,prior,true));
});
test('W208 P · contact can teach arrival with a stationary goal instead of a meeting',()=>{
  const plan=example(true);
  const solver=new VariableControls(undefined,false,false,true);
  solver.observe(plan,null,true);solver.reset();
  const scene=display([[0,2,1],[5,2,2],[7,0,7]]);
  const p=solver.offer(scene,menu,8,[]);
  assert.deepEqual(p.route,[4,4,4,4,4]);assert.equal(p.participantPlan.criterion,'arrival');
  assert.equal(solver.context.field.groups.length,2);
  assert.equal(p.inputProjection.control,4);
  assert(!outcomeFrom({...plan,bodies:plan.terms.map(body)},true));
  assert(!outcomeFrom({...plan,route:[3,4]},true));
});
test('W209 M · the order of three receivers cannot decide a simultaneous contest',()=>{
  for(const group of [[0,1,2],[2,0,1],[1,2,0]]){
    const d=buildMotion({count:4,actions:[1],groups:[group],steps:group.map(()=>({1:[3,3,3,-1]})),
      goals:[{common:[group]}]});
    assert(!d.shift({places:[0,1,2],mode:0},input(1)));
  }
});
test('W209 P · a new orientation is local to one argument and one axis',()=>{
  const ctx=corridor([1,4,7],[[0,1],[2]]);
  const r=repairMotion(ctx,4,expected([2,3,7]));
  assert.deepEqual(r.signs,[[1,1],[-1,1],[1,1]]);
  assert.deepEqual(ctx.signs[1],[1,1]);
  assert.equal(compileField(ctx.field,r.signs,ctx.goals,r).shift(r.state,input(4)),undefined);
});
test('W210 M · receivers overlap, selection rights may be directed and location is preserved',()=>{
  const ctx=corridor([1,3,6],[[0,1],[1,2],[2]]);
  const d=buildMotion({...domain(ctx),selectable:[0,1,2],switches:[[1],[2],[0]]});
  assert(!d.shift(ctx.state,{select:2}));
  const s=d.shift(ctx.state,{select:1});
  assert.equal(s.places,ctx.state.places);
  assert.deepEqual(d.shift(s,input(4)).places,[1,4,7]);assert(!d.shift(s,{select:0}));
});
test('W210 P · replay includes switching and excludes a hypothesis that rewrites another group',()=>{
  const ctx=corridor([1,4,6],[[0,1],[1,2]]);
  ctx.history=[{from:{mode:1,places:[1,3,5]},op:input(4),to:{mode:1,places:[1,4,6]}},
    {from:{mode:1,places:[1,4,6]},op:{select:0},to:ctx.state}];
  assert(!repairMotion(ctx,4,expected([2,3,6])));
  const candidate=repairMotion(ctx,4,expected([0,5,6]));
  assert.equal(candidate.revision.replayed,2);
});
test('W211 M · a designated endpoint no longer becomes a movable obstacle',()=>{
  const s=display([[0,1,1],[5,1,7],[6,1,2],[7,2,2]]);
  const ctx=sceneBinding(s,menu,outcomeFrom(example(true),true),true);
  assert.equal(ctx.state.places.length,2);
  assert.equal(ctx.goals[0].assignments[0][1].length,2);
  assert(domain(ctx).accepts({places:[ctx.field.site([22,7]),ctx.state.places[1]]}));
});
test('W211 P · a parked obstruction blocks the short path, so preserve it and use a bypass',()=>{
  const s=display([[0,1,1],[3,1,7],[6,1,2]]);
  const ctx=sceneBinding(s,menu,outcomeFrom(example(true),true),true);
  const d=domain(ctx);
  const r=composeMotion(d,ctx.state,{remaining:8});
  assert.equal(r.steps.length,8);assert.equal(r.method,'established');
  assert(r.steps.every(({state})=>state.places[1]===ctx.state.places[1]));
  assert(d.accepts(r.steps.at(-1).state));
  assert(!composeMotion(d,ctx.state,{remaining:6}).steps);
});
test('W212 M · entry, release and retention can depend on disjoint holders',()=>{
  const ctx=corridor([1,4,5],[[0],[1],[2]],{linked:[{sources:[4,5],targets:[{site:2},{site:3,when:false}]}]});
  ctx.laws=[{op:'all',participants:[1,2]}];
  const d=domain(ctx);
  assert(d.permits([1,4,5],2));assert(!d.permits([1,4,5],3));
  assert(!d.permits([4,1,5],2));assert(d.permits([4,1,5],3));
});
test('W212 P · infer an inverted condition from passage, then test its opposite',()=>{
  const ctx=corridor([1,6],[[0],[1]],{linked:[{sources:[5],targets:[{site:2}]}]});
  assert(!domain(ctx).shift(ctx.state,input(4)));
  const result=repairMotion(ctx,4,expected([2,6]));
  assert.equal(result.laws[0].targets[0].when,false);
  const candidate=domain({...ctx,...result});
  assert(candidate.permits([1,6],2));assert(!candidate.permits([1,5],2));
});
test('W213 M · a reversible model distinguishes a local refusal from a global reversal',()=>{
  const ctx=corridor([2],[[0]]);
  const fixed=repairMotion(ctx,4,expected([2]));
  assert.deepEqual(fixed.revision.assignments,{r0:'refused'});
  const revised=domain({...ctx,...fixed});
  assert(!revised.shift(ctx.state,input(4)));assert(revised.shift(ctx.state,input(3)));
  assert(revised.shift({places:[1],mode:0},input(4)));
  assert(domain(ctx).shift(ctx.state,input(4)));
});
test('W213 P · changing the whole frame must remain compatible with earlier displacements',()=>{
  const ctx=corridor([2,5],[[0,1]]);
  assert(repairMotion(ctx,4,expected([1,4])));
  ctx.history=[{from:{mode:0,places:[1,4]},op:input(4),to:ctx.state}];
  assert(!repairMotion(ctx,4,expected([1,4])));
  assert(repairMotion(ctx,4,expected([2,5])));
});
test('W214 M · assignment, final control and a negative obligation bind together',()=>{
  const goal={mode:0,assignments:[[0,[3,4]]],conditions:[{op:'some',sources:[1,2],expected:false}]};
  assert(meets({places:[3,6],mode:0},goal));
  assert(!meets({places:[3,6],mode:1},goal));assert(!meets({places:[3,2],mode:0},goal));
});
test('W214 P · a verified plan changes control to release an access condition, then returns',()=>{
  const ctx=corridor([0,7],[[0],[1]],{linked:[{sources:[7],targets:[{site:2,when:false}]}]});
  ctx.goals=[{mode:0,assignments:[[0,[3]]],conditions:[{sources:[7],op:'some',expected:false}]}];
  const d=domain(ctx);
  const r=composeMotion(d,ctx.state,{remaining:6});
  assert.equal(r.method,'joint');assert.equal(r.steps.length,6);
  assert(!composeMotion(d,ctx.state,{remaining:5}).steps);
  const end=r.steps.reduce((s,{op})=>d.shift(s,op),ctx.state);
  assert.deepEqual(end,r.steps.at(-1).state);
  assert(d.accepts(end));
});

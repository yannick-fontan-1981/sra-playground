import test from 'node:test';
import assert from 'node:assert/strict';
import {buildMotion,meets,satisfied} from '../../src/gsa/factors/participant-motion.mjs';
import {composeMotion} from '../../src/gsa/factors/participant-plans.mjs';
import {controls,regularField,compileField} from '../../src/gsa/factors/role-field.mjs';
import {VariableControls} from '../../src/gsa/factors/variable-controls.mjs';
import {configure,closed,wins} from '../../src/gsa/factors/processes.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';

test('policy comparison keeps the same available knowledge and earlier decisions',()=>{
  const base=configuration('factoredrivalgoals');
  for(const variant of ['staticcontrols','variablecontrols']){
    const arm='factored'+variant;
    assert.deepEqual(configuration(arm),{...base,variableControls:true,staticControls:variant==='staticcontrols'});
    assert.deepEqual(configuration(arm+'withoutadaptivegroups'),base);
    assert(supportedPolicy('counted-'+arm));
  }
});

test('counted effects can depend on different sets, including negative intervals',()=>{
  const p=[1,1,2,4,5],sources=[1,2,3];
  assert(satisfied(p,{sources,op:{allowed:[2,3]}}));
  assert(!satisfied(p,{sources,participants:[0,1],op:{min:2}}));
  assert(satisfied(p,{sources,participants:[0,1],op:{min:2,negated:true}}));
  assert(meets({places:p,mode:1},{mode:1,common:[[0,1]],distinct:[[1,2,3]],conditions:[
    {sources,op:'some'},{sources,op:'all',expected:false}],assignments:[[2,[2,3]]]}));
  assert(!meets({places:p,mode:2},{mode:1}));
  assert(!meets({places:p},{distinct:[[0,1]]}));
});
test('different predicates coexist, without changing the ordinary process objective',()=>{
  const s={agents:[2,4],crates:[5],mirrors:[],threats:[],turn:1};
  const conditions=[[2,4],[2,5]].map(plates=>({plates,linked:[{open:true}]}));
  const g={sites:[2,4],conditions};
  for(const c of conditions)c.linked[0].condition=c;
  configure(g,s,{op:'all',conditions:[{}, {op:{min:1,max:1},participants:['crates']}]});
  const next={...s,agents:[2,3]};
  assert(closed(next,conditions[0].linked[0]));
  assert(!closed(next,conditions[1].linked[0]));
  assert(wins(g,s));assert(!wins(g,next));
  g.outcomes=[{participants:['agents','crates'],conditions:[{sources:[2,3,5],op:'all'}]}];
  assert(!wins(g,s));assert(wins(g,next));
});

function check(problem,start,result){
  let s=start;
  for(const {state,op} of result.steps){
    s=problem.shift(s,op);
    assert.deepEqual(s,state);
  }
  assert(problem.accepts(s));
}
const line=(n,flip=false)=>Object.fromEntries([1,2].map(d=>[d,
  Array.from({length:n},(_,i)=>i+((d===1)!==flip?1:-1))]));
function sampleDomain(extra={}){
  return buildMotion({count:7,actions:[1,2],groups:[[0,1],[2]],selectable:[0,1],
    steps:[line(7),line(7,true),{1:[6,2,3,4,5,6,-1],2:[-1,0,1,2,3,4,5]}],
    goals:[{common:[[0,1]]}],merge:[[0,1]],...extra});
}
test('the other receiver can change conditions while holding its position',()=>{
  const domain=sampleDomain({rules:[{sources:[6],participants:[2],op:'some',targets:[{site:3}]}]});
  const start={mode:0,places:[1,5,0]};
  const r=composeMotion(domain,start,{remaining:16});
  assert.equal(r.method,'joint');check(domain,start,r);
  assert.equal(composeMotion(domain,start,{remaining:16,directOnly:true}).steps,undefined);
  assert.equal(composeMotion(domain,start,{remaining:r.steps.length-1}).steps,undefined);
});
test('preparation, recomputation from the resulting state and a hard budget',()=>{
  const start={mode:0,places:[1,5,3]};
  const base={...line(7),1:[0,2,3,6,5,6,-1]};
  const domain=sampleDomain({steps:[line(7),line(7,true),base]});
  const result=composeMotion(domain,start,{remaining:15});
  assert.equal(result.method,'prepared');check(domain,start,result);
  assert.equal(composeMotion(domain,start,{remaining:1}).steps,undefined);
  const cut=composeMotion(domain,start,{remaining:15,limit:1});
  assert(cut.meter.cut);assert.equal(cut.steps,undefined);
  const easy={mode:0,places:[1,5,6]};
  const direct=composeMotion(domain,easy,{remaining:2});
  assert.equal(direct.method,'established');assert.equal(direct.steps.length,2);
  check(domain,easy,direct);
});

test('admissible relaxation does not remove viable joint transitions',()=>{
  let solved=0;
  for(let k=0;k<7;k++)for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){
    if(k===a||k===b)continue;
    const start={mode:0,places:[a,b,k]};
    const domain=sampleDomain({rules:[{sources:[6],op:'some',targets:[{site:3}]}]});
    const full=composeMotion(domain,start,{remaining:10,relations:1});
    const reduced=composeMotion(domain,start,{remaining:10});
    assert.equal(reduced.steps?.length,full.steps?.length);
    if(reduced.steps){check(domain,start,reduced);solved++}
  }
  assert(solved>0);
});
test('a texture is an uncertain interaction, never a free way to immobilise a role',()=>{
  const grid=Array.from({length:15},()=>Array(24).fill(0));
  function box(x,y,size,ink){
    for(let v=y;v<y+size;v++)for(let u=x;u<x+size;u++)grid[v][u]=ink;
  }
  box(3,6,3,1);box(15,6,3,1);box(7,7,1,2);box(4,4,1,3);
  grid[3][3]=4;
  const s=scan(grid),terms=s.objects.filter(t=>t.color===1);
  const f=regularField(s,terms,3,0,[1,2,3,4,6]);
  assert.equal(f.groups.length,2);
  const goals=[{common:[f.groups[0]]}];
  const domain=compileField(f,[[1,1],[1,1],[1,1]],goals,{merge:[f.groups[0]]});
  const state={mode:0,places:f.places};
  assert.equal(domain.shift(state,{input:1}),undefined);
  assert(domain.shift(state,{input:2}));
  assert.equal(domain.shift(state,{input:4}).places[0],state.places[0]);
});
test('a border material is weak evidence of remote control',()=>{
  const near=Array.from({length:7},(_,i)=>[-1,-1,i-1,i===6?-1:i+1]);
  const cells=near.map((_,id)=>({id,solid:true,pass:![1,4,5].includes(id),colour:7}));
  assert.deepEqual(controls(cells,near),[]);
});
test('only a realized, anticipated relation can be transmitted between scenes',()=>{
  const grid=Array.from({length:12},()=>Array(18).fill(0));
  grid[4][4]=1;grid[4][8]=1;
  const s=scan(grid),terms=s.objects;
  const plan={terms,outcome:'common',bodies:terms.map(t=>({t,rate:1,sign:[1,1],
    observation:{floor:new Map([[0,3]]),moves:3}}))};
  const f=new VariableControls();
  f.observe({...plan,route:[2,3]},null,true);
  f.observe({...plan,route:[3]},s,false);
  assert.equal(f.stats.learned,0);
  f.observe({...plan,route:[3]},null,true);
  assert.equal(f.stats.learned,1);
  f.reset();assert(f.prior);assert(!f.context);
  assert(!JSON.stringify(f.prior).includes('[4,4]'));
});

test('independent nomination of groups, online correction and choice of measurement',()=>{
  const full=configuration('factoredvariablecontrols');
  assert.deepEqual(configuration('factoredrebindonly'),{...full,fixedResponses:true});
  assert.deepEqual(configuration('factoredrevisiononly'),{...full,fixedRoles:true});
  const other=configuration('factoredselfauditwithoutreadhistory');
  assert.deepEqual(configuration('factoredadaptive'),{...other,variableControls:true});
  assert.deepEqual(configuration('factoredadaptivewithoutadaptivegroups'),other);
  assert(supportedPolicy('counted-factoredadaptive'));
});

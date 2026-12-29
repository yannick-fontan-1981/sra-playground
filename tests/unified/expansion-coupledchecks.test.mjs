import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {comparePrefixes,orderedEffects} from '../../src/gsa/factors/superposition.mjs';
import {contrastRoles} from '../../src/gsa/factors/contests.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {trellises} from '../../src/gsa/factors/trellis.mjs';
import {Attendance} from '../../src/gsa/factors/constellations.mjs';

const live=configuration('factoredcoupledchecks');
const prior=configuration('factoredtabletrials');
const newPair=options=>new Inferences([],options);
const source={values:[0,0],measures:[0]};
const control=(d,delta,rest={})=>({command:{d},delta,...rest});
const a=control(1,[1,0]),b=control(2,[0,1],{requires:[[0,[1]]]});
const goal={result:new Set(['1,1']),relation:'sum',inspected:4};
const model={table:[[[0],[1]],[[0],[1]]],controls:[a,b],target:[2],read:()=>source};
function next(options){
  const t=newPair(options).contributions;
  t.tested=true;t.model=model;t.goals=[goal];
  return t.propose({},[1,2],3);
}
test('the paired contrasts are a single reversible experiment over both receivers',()=>{
  assert.deepEqual(configuration('factoredcoupledcheckswithoutcoupledchecks'),prior);
  assert(live.coupledChecks&&live.roundLaws&&live.vectorLaws);
  const p=newPair(live);
  assert(p.contributions.coupledChecks&&p.occupation.options.coupledChecks);
});
test('the live projection tests both orders and retains the feasible prefix',()=>{
  const before=next(prior),after=next(live);
  assert(!before.proof.order);
  assert.deepEqual(after.command,before.command);
  assert.equal(after.command.d,1);
  assert.deepEqual(after.proof.order,{direct:{possible:true,cost:2},reverse:{
    possible:false,cost:0,stopped:0,reason:'precondition'},same:false,prefer:false});
  assert.deepEqual(source.values,[0,0]);
});
test('a state-specific denial, depleted budget or changed permissions preclude interchange',()=>{
  const x=control(1,[1,0],{close:[5]}),y=control(2,[0,1],{restore:[5]});
  function testOrder(first,second,remaining,refused=new Set()){
    const [sim]=orderedEffects(model,source,[[first,second]]);
    const path=[first,second].map((command,i)=>({command,edge:{state:sim.path[i]}}));
    return comparePrefixes(model,source,path,new Map(),refused,remaining);
  }
  const changed=testOrder(x,y,2);
  assert(changed.contrast.reverse.possible);
  assert(!changed.contrast.same);
  const out=testOrder(x,y,1);
  assert.equal(out.contrast.direct.reason,'budget');assert(!out.path);
  const rejected=testOrder(x,y,2,new Set([',0,1/1']));
  assert.equal(rejected.contrast.reverse.reason,'refused');
  assert(rejected.path);
});
test('a neutral support is retained while the condition for success changes',()=>{
  const board=Object.freeze([1,2,0,1,-1]),paths=[[0,1,2]],stacks=[[0,1,2],[3],[4]];
  const r=contrastRoles(board,paths,stacks,2);
  assert.equal(r.ready,false);assert.equal(r.changed,1);
  assert.deepEqual(r.witness,{at:[1,3],ready:true});
  const restricted=contrastRoles(board,paths,stacks,2,{can:b=>b[1]!==1});
  assert(restricted.blocked);assert(!restricted.changed);
  assert.equal(contrastRoles(board,paths,stacks,1),undefined);
  const limited=contrastRoles(board,paths,stacks,2,{limit:1});
  assert(limited.cut&&limited.checked===1&&!limited.changed);
  assert.deepEqual(board,[1,2,0,1,-1]);
});
function draw(sites){
  const rows=Array.from({length:19},()=>Array(23).fill(4));
  for(let y=0;y<15;y++)for(let x=0;x<19;x++){
    const k=Math.floor(x/4)+5*Math.floor(y/4);
    rows[y+1][x+1]=x%4===3?1:y%4===3?2:sites[k]??4;
  }
  return scan(rows);
}
test('the occupation receiver checks a public terminal event against a role exchange',()=>{
  const rule={op:'occupy',n:4,reply:1,forms:[[[0,0],[1,0],[2,0]]]};
  const original=draw({15:9,19:7}),after=draw({15:9,16:9,18:7,19:7});
  const attendance=new Attendance(),g=trellises(original)[0];
  attendance.see(original,g.items[16].p,after,false,1);
  const t=newPair(live).occupation,p=t.offer(after,[6],rule,attendance.pending);
  assert(p.terminal);assert(p.proof.roles.changed);
  assert.equal(p.proof.roles.ready,true);
  assert(!newPair(prior).occupation.offer(after,[6],rule,attendance.pending).proof.roles);
  const receipt=t.observe(p,undefined,true,[]);
  assert.deepEqual(receipt.roleComparison,{predicted:true,alternate:false,completed:true,consistent:true});
  const u=newPair(live).occupation;
  assert(!u.observe({...p,proof:{...p.proof,open:2}},undefined,false,[]).roleComparison);
});
test('one switch can be paid by the cheaper action only with the same final controls',()=>{
  const x=control(1,[1,0],{select:2,switchCost:5}),y=control(2,[0,1],{select:2,switchCost:2});
  const [sim]=orderedEffects(model,source,[[x,y]]);
  const path=[x,y].map((command,i)=>({command,edge:{state:sim.path[i]}}));
  const r=comparePrefixes(model,source,path,new Map(),new Set(),8);
  assert(r.contrast.same&&r.contrast.prefer);
  assert.equal(r.contrast.direct.cost,6);
  assert.equal(r.contrast.reverse.cost,3);
  assert.equal(r.path[0].command,y);
  assert.equal(r.path[1].command,x);
  assert.deepEqual(r.path[1].edge.state,path[1].edge.state);
  assert.equal(path[0].command,x);
});

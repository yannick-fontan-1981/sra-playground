import test from 'node:test';
import assert from 'node:assert/strict';
import {at,unit,positionLookup,scan} from '../../src/gsa/factors/scene.mjs';
import {background,interpretation} from '../../src/gsa/factors/motion-residual.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {one} from '../../scripts/unified/test-receiver-routes.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {stateOfComparison} from '../../scripts/unified/check-receiver-conditions.mjs';

function board(shift,patterns=true){
  const cells=Array.from({length:49},(_,i)=>{
    const x=i%7,y=i/7|0;
    return {p:at([x,y],shift),code:patterns?String(x+7*y):'flat'};
  });
  return {cells,at:positionLookup(cells)};
}
test('global translation needs independent background evidence and can coexist with a fixed screen position',()=>{
  const m=board([0,0]),next=board(unit[3]);
  const prior=m.at([3,3]),later=next.at([3,3]);
  assert.equal(interpretation(m,prior,next,later,4).kind,'scroll');
  assert.equal(interpretation(m,prior,m,prior,4).kind,'unchanged');
  assert.equal(interpretation(m,prior,m,m.at([4,3]),4).kind,'step');
  assert.equal(interpretation(m,prior,next,undefined,4).kind,'absent');
  assert.equal(background(board([0,0],false),board(unit[3],false),unit[3]).consistent,false);
});
test('no match, disagreement, agreement and ambiguous comparison are distinct',()=>{
  const target={p:[4,4]},display={p:[3,3]},site={};
  const m={hit:p=>p===target.p?site:undefined};
  const a={target,display,alike:true},b={target,display,alike:false};
  const get=list=>stateOfComparison(list,m,site);
  assert.equal(get([]),'none');assert.equal(get([a]),'alike');
  assert.equal(get([b]),'apart');assert.equal(get([a,b]),'mixed');
  assert.equal(get([{...a,display:target}]),'none');
});
function location(){
  const frame=Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>x===7&&y===7?6:0));
  const m=emblems(tiles(scan(frame),3,[0,0])),actor=m.at([2,2]);
  const grid={stride:3,phase:[0,0],initial:m.cells.indexOf(actor),tag:actor.fragments.find(t=>t.tone===6).tag};
  return {frame,grid};
}
test('physical trials stop before any unpredicted suffix and distinguish credit from arrival',async()=>{
  const {frame,grid}=location();
  let calls=0;
  const state={frame,state:'NOT_FINISHED',availableActionIds:[4],levelsCompleted:0};
  const tool={prefix:async()=>state,call:async()=>{calls++;return state}};
  const trial={path:[{action:4,position:13},{action:4,position:14}]};
  assert.equal((await one(tool,trial,grid,0,0)).stop,'budget');
  assert.equal(calls,0);
  assert.equal((await one(tool,trial,grid,0,5)).stop,'stationary');
  assert.equal(calls,1);
  tool.call=async()=>({...state,levelsCompleted:1});
  const outcome=await one(tool,trial,grid,0,5);
  assert.equal(outcome.stop,'credit');assert.equal(outcome.steps,1);assert.equal(outcome.right,0);
});
test('route costs and comparison labels agree with the archived double replay',()=>{
  const a=read(evidence+'U402e-execution.json'),b=read(evidence+'U402f-conditions.json');
  const {total}=a;
  assert.equal(total.paid,total.prefixes+total.steps*2);
  assert.equal(total.trials,total.arrivals+total.credits+total.lost+total.unknown+
    total.stationary+total.different+total.budget+total.unavailable);
  assert.equal(b.record,digest(a));
  assert.equal(b.steps.arrived+b.steps.wrong,total.arrivals);
  assert.equal(b.steps.offered,total.trials);
  for(const q of a.cases){
    const ref=b.cases.find(t=>t.idx===q.idx);
    assert.deepEqual(q.outcomes.map(x=>x.path),ref.outcomes.map(x=>x.path));
  }
});
test('all physical preconditions are linked to the same routes and observations were paid',()=>{
  const routes=read(evidence+'U402e-execution.json'),result=read(evidence+'U402g-preconditions.json');
  assert.equal(result.source,digest(routes));
  assert.equal(result.paid*2,routes.total.paid);
  assert.equal(result.paid,result.records.reduce((sum,x)=>sum+x.costs.paid,0));
  const groups=Object.values(result.groups);
  assert.equal(groups.reduce((n,r)=>n+r.records,0),routes.total.trials);
  assert.equal(groups.reduce((n,r)=>n+r.arrived,0),routes.total.arrivals);
  for(const r of groups){
    assert.ok(r.final<=r.records);
    for(const k of ['small','broad']) assert.equal(Object.values(r[k]).reduce((n,x)=>n+x,0),r.final);
  }
});
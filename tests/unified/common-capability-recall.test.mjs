import assert from 'node:assert/strict';
import test from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {capabilities} from '../../src/gsa/knowledge/common/capability-recall.mjs';
import {distinctExpense} from '../../src/gsa/knowledge/common/motion-bounds.mjs';

const meter=(n=300000)=>measure({...initialEffort(),edges:n});
const push={from:[1,0],to:[2,0],translation:true,permute:false,axial:true};
const pull={...push,from:[-1,0],to:[0,0]};
const laws=[{},pull,push];
function scene(tones=[2,5]){
  const live=tones.map(()=>laws.slice());
  return {m:{g:{tones},live},report:{laws:structuredClone(live)}};
}
function see(memory,x,actor=0,rule=2,ambiguous=false){
  const from={agents:[1,5],turn:actor,crates:[2],threats:[],mirrors:[],bridges:[]};
  const actual=structuredClone(from);
  actual.agents[actor]++;
  actual.crates=[3];
  const projections=ambiguous?[{state:actual,models:[0,1,2]}]:
    [{state:from,models:[0,1,2].filter(k=>k!==rule)},{state:actual,models:[rule]}];
  const ticket={list:laws,projections,op:4},view={from,ways:projections};
  x.m.live[actor]=[laws[rule]];
  x.report={laws:structuredClone(x.m.live)};
  const receipt={actual,prior:3,left:1,status:'confirmed'};
  memory.after(x,{ticket,view},receipt,meter());
  return receipt;
}
function apply(memory,tones,cost=meter()){
  const x=scene(tones);
  memory.before(x,cost);
  return x;
}
test('only a discriminating public observation before credit can guide a later episode',()=>{
  for(const direct of [false,true]){
    const m=capabilities({direct});
    m.credit();
    assert(!apply(m).focus);
    assert(!see(m,scene(),0,2,true).discovery);
    m.credit();
    assert(!apply(m).focus);
    assert(see(m,scene()).discovery);
    assert(!apply(m).focus);
    m.boundary({host:'undo'});m.credit();
    assert(!apply(m).focus);
    see(m,scene());
    m.credit();m.boundary();
    const x=apply(m,[5,2]);
    assert.deepEqual(x.report.laws,[laws,[push]]);
    assert.deepEqual(x.m.live,[laws,laws]);
    assert.equal(x.focus.length,1);
    assert(!apply(m,[2,2]).focus);
    assert(!apply(m,[2,3]).focus);
    assert(!apply(m,[2,5],meter(0)).focus);
    assert(!apply(capabilities()).focus);
  }
});
test('a participant can change roles without invalidating a neighbour',()=>{
  const m=capabilities(),x=scene();
  see(m,x);see(m,x,1,1);m.credit();
  const y=apply(m);
  assert.deepEqual(y.report.laws,[[push],[pull]]);
  const out=see(m,y,0,1);
  assert.equal(out.release.actor,0);
  assert.equal(out.discovery.actor,0);
  assert.deepEqual(y.focus.map(t=>t.actor),[1]);
  assert.deepEqual(apply(m).report.laws,[laws,[pull]]);
  m.credit();
  assert.deepEqual(apply(m).report.laws,[[pull],[pull]]);
});
test('paid withdrawal, inversion, repetition and erasure of a prior are distinct',()=>{
  for(const flags of [{forget:true},{withoutUse:true},{twice:true},{rotate:true}]){
    const m=capabilities(flags);
    see(m,scene());m.credit();
    const current=apply(m);
    if(flags.withoutUse){
      assert(!current.focus[0].applied);
      assert.deepEqual(current.report.laws,[laws,laws]);
    }else if(flags.rotate)assert.deepEqual(current.report.laws,[laws,[push]]);
    else assert(!current.focus);
    see(m,scene());m.credit();
    if(flags.twice)assert.equal(apply(m).focus[0].support,2);
    if(flags.forget)assert(!apply(m).focus);
  }
});
function price(rows,used=new Set(),at=0){
  if(at===rows.length)return 0;
  let best=Infinity;
  for(const [i,r]of rows[at].entries()){
    if(used.has(i))continue;
    best=Math.min(best,Math.max(r,price(rows,new Set([...used,i]),at+1)));
  }
  return best;
}
test('one actor cannot cover two goals, but the next actor may use the same lasting support',()=>{
  assert.deepEqual(distinctExpense([[3,1],[3,1]]),{distance:3,selected:[0,1],cheaper:[1]});
  assert.equal(distinctExpense([[1,1],[1,1]]).distance,1);
  assert.equal(distinctExpense([[Infinity,1],[Infinity,1]]).distance,Infinity);
  assert.equal(distinctExpense([[3,0,2],[0,4,0]]).distance,0);
  assert.throws(()=>distinctExpense([[2],[1]]));
});
test('the lower bound agrees with direct assignments including disconnected origins',()=>{
  for(let mask=0;mask<3**9;mask++){
    let code=mask;
    const rows=Array.from({length:3},()=>Array.from({length:3},()=>{
      const t=[0,1,Infinity][code%3];code=Math.floor(code/3);return t;
    }));
    const result=distinctExpense(rows);
    assert.equal(result.distance,price(rows));
    assert(result.cheaper.length<result.selected.length);
  }
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateMasks,advance,mechanisms,coverPlan,runModel,solveResponse}
  from '../../src/gsa/factors/response-masks.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {MaskStudy,startField} from '../../src/gsa/factors/mask-study.mjs';
const pts=Array.from({length:9},(_,i)=>[i%3,Math.floor(i/3)]);
const plus=pts.map(([x,y])=>pts.flatMap(([u,v],i)=>Math.abs(x-u)+Math.abs(y-v)<2?[i]:[]));
const empty=pts.map(()=>0),all=pts.map(()=>1);
const example=(before,i)=>({variable:i,changed:plus[i],before,after:advance(before,plus[i],'toggle')});
test('supports account for every hit and absence and reject contradictions',()=>{
  const e=example(empty,0);
  const masks=candidateMasks(pts,[e]);
  assert(masks.some(t=>JSON.stringify(t.masks)===JSON.stringify(plus)));
  assert.equal(new Set(masks.map(t=>JSON.stringify(t.masks))).size,masks.length);
  assert.deepEqual(candidateMasks(pts,[e,{...e,changed:[1]}]),[]);
});
test('a blocking assignment is not a plan, and idempotent coverage may overlap',()=>{
  assert.equal(coverPlan(plus,empty,[1,0,0,0,0,0,0,0,0],1,8),undefined);
  assert.equal(coverPlan(plus,empty,all,1,1),undefined);
  const path=coverPlan(plus,empty,all,1,6);
  assert.deepEqual(runModel({masks:plus,op:1},empty,path),all);
});
test('reversal of an earlier effect eliminates one-way assignments before planning',()=>{
  const a=example(empty,0),b=example(a.after,4),m=mechanisms(pts,[a,b]);
  assert(m.length>0&&m.every(t=>t.op==='toggle'));
  const goals=[{values:all,evidence:1}];
  const {best}=solveResponse(m,b.after,goals,9);
  assert(best);
  assert.deepEqual(runModel(best.model,b.after,best.path),all);
  assert.equal(solveResponse(m,b.after,goals,0).best,undefined);
});
function render(bits,ink=[4,7],zoom=2){
  const span=zoom+1,rows=Array.from({length:3*span+1},()=>Array(3*span+1).fill(0));
  for(const [j,[x,y]] of pts.entries())for(let u=0;u<zoom;u++)for(let v=0;v<zoom;v++)
    rows[1+span*y+v][1+span*x+u]=ink[bits[j]];
  return scan(rows);
}
test('a complete simulation is rechecked after each visible action at a new scale and palette',()=>{
  for(const [ink,zoom]of [[[1,2],2],[[8,3],4]]){
    let values=advance(empty,plus[0],1);
    const s=render(empty,ink,zoom),n=render(values,ink,zoom),c={d:6,p:[1,1]};
    assert(startField(s,n,c));
    const f=new MaskStudy();f.observe(s,n,c,false);
    for(let left=8;left;left--){
      const here=render(values,ink,zoom),trial=f.propose(here,[6],left);
      assert(trial);
      const [x,y]=trial.command.p.map(x=>Math.floor(x/(zoom+1)));
      values=advance(values,plus[x+3*y],1);
      const future=render(values,ink,zoom);
      assert(f.effect(future,trial));
      const ok=values.every(v=>v===1);
      f.observe(here,ok?undefined:future,trial.command,ok,trial);
      if(ok)break;
    }
    assert.equal(f.counts.credit,1);
    assert(f.counts.matched>0);
  }
});
test('a single moving mark does not establish a toggling field',()=>{
  const a=render([1,...empty.slice(1)]),b=render([0,1,...empty.slice(2)]);
  assert.equal(startField(a,b,{d:6,p:[1,1]}),undefined);
});

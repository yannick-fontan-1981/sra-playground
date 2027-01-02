import assert from 'node:assert/strict';
import {test} from 'node:test';
import {witnessWindow,reviewWindow} from '../../src/gsa/knowledge/experiments/witness-window.mjs';
import {contradictions} from '../../scripts/unified/readiness/scope-audit.mjs';
const meter={spend:()=>true};
const a=[1,1,3,3],b=[5,1,7,3];
function picture(on=[],box=null,background=1,ink=3){
  const rows=Array.from({length:6},()=>Array(10).fill(background));
  if(box)for(let y=box[1];y<=box[3];y++)for(let x=box[0];x<=box[2];x++)
    if(x!==box[0]+1||y!==box[1]+1)rows[y][x]=9;
  for(const i of on)rows[5][i]=ink;
  return {w:10,h:6,rows};
}
function firstTwo(c=1,d=3){
  const r=picture([],null,c,d),s=picture([4],a,c,d),t=picture([4,0],b,c,d);
  const first=witnessWindow(null,r,s,a,meter);
  const second=witnessWindow(first.memory,s,t,b,meter);
  return {r,s,t,first,second};
}
test('Joint reversal of persistent changes warrants at most one new opportunity',()=>{
  for(const [bg,ink] of [[1,3],[3,1],[0,11]]){
    const {r,t,second}=firstTwo(bg,ink);
    assert.equal(second.count,2);
    const model={window:second.memory};
    const v=reviewWindow(model,t,r,null,meter,{});
    assert(v.renew&&v.reopen);assert.equal(v.size,2);
    assert(!reviewWindow(model,t,r,null,meter,{alwaysReopen:true}).reopen);
    assert(!reviewWindow(model,r,r,null,meter,{}).reopen);
  }
});
test('Absent witness alone, partial return or changed history gives no entitlement',()=>{
  const {r,s,t,first,second}=firstTwo();
  for(const args of [[null,s,r],[first.memory,s,r],[second.memory,t,s],
    [second.memory,t,picture([4,0])],[second.memory,s,r]])
    assert(!witnessWindow(...args,null,meter).renew);
  assert(!witnessWindow(second.memory,t,{...r,w:11},null,meter).renew);
});
test('A new local witness always dominates the background',()=>{
  const {t,second}=firstTwo();
  assert(!witnessWindow(second.memory,t,picture([],a),a,meter).renew);
  const y=witnessWindow(undefined,picture(),picture([],a),a,meter);
  assert.equal(y.count,0);
});
test('Withholding authority charges the same evidence, cuts stay undecided',()=>{
  const {r,t,second}=firstTwo();
  const inspect=noWindowAuthority=>{
    const calls=[];
    const v=reviewWindow({window:second.memory},t,r,null,{spend(...v){calls.push(v);return true}},
      {noWindowAuthority});
    return {v,calls};
  };
  const x=inspect(false),y=inspect(true);
  assert.deepEqual(x.calls,y.calls);assert(x.v.renew&&y.v.renew&&x.v.reopen&&!y.v.reopen);
  assert(!witnessWindow(second.memory,t,r,null,{spend:()=>false}).renew);
});
test('Error lower bound concerns identical evidence, independent of order',()=>{
  const records=[{x:1,inside:true},{x:1,inside:false},{x:2,inside:true},{x:1,inside:false}];
  for(const rows of [records,records.slice().reverse()]){
    const answer=contradictions(rows,q=>q.x);
    assert.equal(answer.errors,1);assert.equal(answer.distinct,2);assert.equal(answer.repeated,1);
  }
});

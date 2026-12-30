import assert from 'node:assert/strict';
import {test} from 'node:test';
import {UseOfEdits,sweep,project} from '../../src/gsa/factors/use-of-edits.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {record,readSignals} from '../../scripts/unified/locate-uses.mjs';
function view(x,y=4){
  const v=Array.from({length:9},()=>Array(10).fill(0));
  v[4][x]=1;
  if(y!==x&&y>0)v[4][y]=2;
  return v;
}
const right={d:4},change={d:5};
test('record a possible use after a separate preparation with no access to the next response',()=>{
  const a=scan(view(1)),b=scan(view(2)),c=scan(view(2,3)),d=scan(view(3,-1));
  const reader=new UseOfEdits();
  reader.observe(a,right,b,0,[]);
  reader.observe(b,change,c,1,[]);
  const p=reader.propose(c,right);
  assert(p.some(t=>t.sources.includes(1)&&t.kind==='known'));
  const f=reader.observe(c,right,d,2,p);
  assert(f.get(1).has('passed'));assert(f.get(1).has('verified'));
  assert(f.get(1).has('direction'));
  assert(f.get(1).has('expected'));
});
test('a projection of the next action and its confirmation are separate claims',()=>{
  const seq=after=>[view(1),view(2),view(2,3),after].map((view,i)=>({view,action:[4,5,4,4][i],credit:i===3}));
  const a=record(seq(view(2,3))),b=record(seq(view(3,-1)));
  assert.equal(a[2].prior,b[2].prior);
  assert.equal(readSignals(a).get(1).expected,1);
  assert.equal(readSignals(a).get(1).verified,undefined);
  assert.equal(readSignals(b).get(1).verified,1);
});
test('no geometric identity is presumed across a public reset or a missing scene',()=>{
  const reader=new UseOfEdits(),a=scan(view(1)),b=scan(view(2)),c=scan(view(3));
  reader.observe(a,right,b,0,[]);
  reader.observe(b,change,c,1,[]);
  assert(reader.origins.size);
  reader.observe(c,{d:'undo'},b,2,[]);
  assert.equal(reader.origins.size,0);assert.equal(reader.history.size,0);
  assert.deepEqual(reader.propose(c,right),[]);
});
test('sweep excludes the old footprint and distinguishes an observed direction from an inferred rotation',()=>{
  const s=scan(view(4));
  assert.deepEqual([...sweep(s,s.label([4,4]),[3,0])],[45,46,47]);
  const q={used:new Map([[4,[2,0]]]),length:2};
  assert.deepEqual(project(q,4),{v:[2,0],kind:'known'});
  assert.deepEqual(project(q,2),{v:[0,2],kind:'derived'});
  assert.equal(project(q,5),undefined);
});

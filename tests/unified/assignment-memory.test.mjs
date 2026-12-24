import assert from 'node:assert/strict';
import test from 'node:test';
import { Assignments } from '../../src/gsa/assignment-memory.mjs';
import { assignment } from '../../src/gsa/world-trials.mjs';
import { session } from '../../src/gsa/live.mjs';

function runAt(names,bits,bank,source='sample'){
  const left=names.slice(0,2),right=names.slice(2);
  const allowed=left.flatMap((a,i)=>right.flatMap((b,j)=>bits&(1<<(2*i+j))?[[a,b]]:[]));
  const engine=session(true,bank,source);
  const result=assignment(engine,left,right,allowed);
  return {result,...engine.receipt()};
}
test('all 2 by 2 incidence relations keep Q02 semantics and rebind current names',()=>{
  const bank=new Assignments('relational');
  const names=['A','B','C','D'],rename=['z','a','x','a1'];
  for(let mask=0;mask<16;mask++){
    const a=runAt(names,mask,bank,'original');
    assert.deepEqual(a.calls,['Q02']);
    const b=runAt(rename,mask,bank,'other');
    assert.deepEqual(b.calls,[]);
    assert.equal(b.matches[0].from,'original');
    assert(b.matches[0].renamed);
    assert.deepEqual(b.result,runAt(rename,mask).result);
    if(b.result.pairs)b.result.pairs[0].reverse();
    assert.deepEqual(runAt(names,mask,bank).result,a.result);
  }
});
test('preserve shared names, malformed calls, budget and capacity boundaries',()=>{
  const bank=new Assignments('relational',1);
  const n=['A','B','C','D'];
  runAt(n,9,bank);
  const alias=runAt(['a','b','b','c'],9,bank);
  assert.deepEqual(alias.calls,['Q02']);
  assert.deepEqual(runAt(n,9,bank).calls,['Q02']);
  assert.throws(()=>assignment(session(true,bank),['a'],['c'],[['a','d']]));
  assert.throws(()=>assignment(session(true,bank),['a'],['c'],[['a','c'],['a','c']]));
  const many='abcdef'.split('');
  assert.equal(assignment(session(true,bank),many,many,[]).status,'budget');
  assert.equal(assignment(session(true,bank),many,[],[]).status,'unbalanced');
});
test('literal reuse never shares a renamed mapping',()=>{
  const bank=new Assignments('literal');
  const n=['a','b','c','d'];
  assert.deepEqual(runAt(n,6,bank).calls,['Q02']);
  assert.deepEqual(runAt(n,6,bank).calls,[]);
  assert.deepEqual(runAt(n.slice().reverse(),6,bank).calls,['Q02']);
  assert.throws(()=>new Assignments('undefined'));
});

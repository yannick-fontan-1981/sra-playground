import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {cases,cooperation,output} from '../../scripts/unified/transmission/benefit.mjs';

test('no exclusive win follows from an interaction alone',()=>{
  const a=cooperation([2,6,1,6]);
  const b=cooperation([1,1,1,2]);
  assert.equal(a.score,b.score);
  assert(a.rows.every(t=>!t.exclusive));
  assert(b.rows[1].exclusive);
  assert.deepEqual(a.rows.find(t=>t.interaction).flags,[1,1,0,1]);
  assert.throws(()=>cooperation([2,-1,0,1]));
});
test('one immutable link per route, independent command and budget comparisons',()=>{
  const result=cases();
  assert.equal(digest(result),digest(read(output)));
  assert.equal(new Set(result.links.map(t=>t.id)).size,10);
  assert.equal(result.links.filter(t=>t.newEvidence).length,4);
  assert.equal(result.replays,4731);
  const d=result.links.flatMap(t=>t.checks??[]);
  assert.deepEqual(d.filter(t=>!t.equalFunds).map(t=>t.alternative),['weak','initial']);
  for(const t of d){
    assert.equal(t.a.prefix,t.b.prefix);
    assert.notDeepEqual(t.a.command,t.b.command);
    assert.equal(t.a.won-t.b.won,t.delta);
  }
});
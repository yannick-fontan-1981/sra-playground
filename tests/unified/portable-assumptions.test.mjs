import {test} from 'node:test';
import assert from 'node:assert/strict';
import {editFacts,inventory,speculate,retain} from '../../src/gsa/factors/portable-assumptions.mjs';
import {goals} from '../../scripts/unified/recover-assumptions.mjs';
const first={values:[1,2,3],law:{sets:[[1,2],[2,3]]}};
test('describe a role change without literal names and under renaming',()=>{
  const encode=k=>editFacts({values:[k,k+1,k+2],law:{sets:[[k,k+1],[k+1,k+2]]}},
    {term:'values',edit:'remove',model:{values:[k,k+2]}});
  assert.deepEqual(encode(1),encode(89124));
  assert(encode(1).includes('argument/removedShared/all'));
  assert(!encode(1).join().match(/[0-9]/));
});
test('the interpreter budget applies before reading effects, then select distinct ones',()=>{
  const all=inventory('intersection',first);
  const samples=speculate('intersection',first,all,4);
  assert.equal(samples.entries.length,4);
  assert.deepEqual(speculate('intersection',first,all,0).entries,[]);
  const before=JSON.stringify(samples);
  const options=retain(samples,2);
  assert(options.length<=2&&options.length>=1);
  assert.equal(new Set(options.map(k=>JSON.stringify(k.values))).size,options.length);
  assert(options.every(t=>t.detail));
  assert.equal(JSON.stringify(samples),before);
  assert.throws(()=>retain(samples,0));
});
test('a useful probe can be indifferent to the proposed objective',()=>{
  const q=goals('probe',[0],[[1],[2],[3]]);
  assert(!q.sensitive&&!q.follows);assert(q.reordered);
  const z=goals('regress',[0],[[1],[2],[3]]);
  assert(z.sensitive&&z.follows);assert(!z.reordered);
  assert.equal(z.obey,z.total);assert.equal(z.total,12);
  assert.deepEqual(goals('probe',[0],[]),{n:0,sets:[]});
});

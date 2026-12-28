import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {curricula} from '../../scripts/unified/widening-sources.mjs';
const items=read('docs/unified/distillation/widening.json');
test('only admitted, reviewed, traceable source pairs, keeping both original parts',()=>{
  const all=curricula(items.toReversed());
  assert.equal(all.length,207);
  assert.equal(new Set(all.flatMap(t=>t.source.refs.map(r=>r.ref))).size,414);
  assert.equal(new Set(all.map(t=>t.source.code)).size,60);
  for(const t of all){
    assert(t.source.associations.length);
    assert.notEqual(t.model,t.source.model);
    assert.notEqual(t.principle,t.source.principle);
    assert(t.source.refs.every(r=>r.files.length));
  }
});
test('a lost, duplicated or swapped source cannot give coverage',()=>{
  assert.throws(()=>curricula(items.slice(1)));
  assert.throws(()=>curricula([...items.slice(1),items[1]]));
  assert.throws(()=>curricula([{...items[0],proof:items[1].proof},...items.slice(1)]));
});

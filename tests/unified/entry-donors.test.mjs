import assert from 'node:assert/strict';
import test from 'node:test';
import {study} from '../../scripts/unified/entry-donors.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

test('entry refits remove whole demonstrations and hold the negative background fixed',()=>{
  const code='SS02',x=study(code,31);
  assert(!x.donors.includes(code));
  assert.equal(x.donors.length,27);
  assert.equal(x.exposed.length,7);
  assert.equal(x.subsets.length,128);
  assert.equal(new Set(x.subsets.map(t=>digest(t.keep))).size,x.subsets.length);
  const origin=read(evidence+'U116-entries.json.gz').folds.find(f=>f.test.includes(code));
  assert.deepEqual(x.refits.all.model,origin.models.entry);
  assert(x.withdrawal.every(t=>t.accepted));
  assert(x.subsets.every(t=>t.accepted===(t.keep.length>=2)));
  assert.equal(x.minimal.length,21);
  for(const [k,f]of Object.entries(x.refits)){
    assert.deepEqual([...f.keep,...f.drop].sort(),x.exposed);
    const matched=x.subsets.find(t=>digest(t.keep)===digest(f.keep));
    assert.equal(matched.tree,digest(f.model),k);
  }
});

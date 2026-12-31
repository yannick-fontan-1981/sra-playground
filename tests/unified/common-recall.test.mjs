import {test} from 'node:test';
import assert from 'node:assert/strict';
import {file,validate} from '../../scripts/unified/handover-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('the credit witness and the displacement law intervene on different decisions',()=>{
  const t=read(file);
  const [r]=validate(t);
  assert.deepEqual(t.stats,[r]);
  const {rows:x,contrasts:d}=r;
  assert.equal(x.cold.hash,x.forget.hash);
  assert.equal(x.cold.hash,x.both.hash);
  assert.equal(x.onlylandmarks.hash,x.omitlaws.hash);
  assert.equal(x.onlylaws.hash,x.omitlandmarks.hash);
  assert.equal(x.bothfacts.hash,x.level.hash);
  assert.equal(d['cold/onlylandmarks'].within,7);
  assert.equal(d['onlylaws/bothfacts'].within,2);
  assert.deepEqual(r.joint,{interaction:0,unique:0});
});
test('every warm return must be paired with its actual action',()=>{
  const t=read(file);
  t.results[0].matrix.level.notes[0].request={type:'reset'};
  assert.throws(()=>validate(t));
});

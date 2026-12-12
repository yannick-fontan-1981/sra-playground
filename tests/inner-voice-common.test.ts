import test from 'node:test';
import assert from 'node:assert/strict';
import { review, repeat, consumes } from '../src/sic/inner-voice-common.ts';
import { review as original, repeat as redundancy } from '../docs/diagnostics/inner-voice/iv03/common.mjs';

test('observer preserves IV-03 across unknown, untested, partial and already handled cases', () => {
  for (const premise of [true, null, false]) for (const tested of [true, null, false])
    for (const witness of [true, null, false]) for (const handled of [true, false]) {
      const c = { premises: { premise }, claims: [{id:'x',needs:[],tested:true,witness:true},
        {id:'y',needs:['premise'],tested,witness}], goal:'y',boundary:true,handled };
      assert.deepEqual(review(c), original(c));
      const r = { repeated: tested, comparable: premise, terminal: handled ? null : 'b', tried: ['a'], gain: witness };
      assert.deepEqual(repeat(r), redundancy(r));
    }
});
test('citation, read and earlier confirmed version are each necessary', () => {
  const read = {session:'s', scope:'s1', subject:'x', property:'p', version:'v1',before:'b',after:'a'};
  const fact = {...read,order:4,verdict:'confirmed' as const};
  assert.ok(consumes(fact,read,'s',5,['a']));
  for (const k of Object.keys(read)) assert.ok(!consumes(fact,{...read,[k]:'other'},'s',5,['a']));
  assert.ok(!consumes(fact,read,'s',4,['a']));
  assert.ok(!consumes(fact,read,'t',5,['a']));
  assert.ok(!consumes(fact,read,'s',5,[]));
  assert.ok(!consumes({...fact,verdict:'unknown'},read,'s',5,['a']));
});

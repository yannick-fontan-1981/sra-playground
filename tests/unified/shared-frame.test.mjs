import assert from 'node:assert/strict';
import test from 'node:test';
import { readBasis, coordinates } from '../../src/gsa/visual-axes.mjs';
import { aligned } from '../../src/gsa/shared-frame.mjs';
import { measureNativeObservation, publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';

const blank = () => Array.from({ length: 64 }, () => Array(64).fill(0));
function marks(rows, y, colors, step = 5, width = 3) {
  for (const [i, c] of colors.entries()) rows[y].fill(c, 6 + i * step, 6 + i * step + width);
}
function transform(rows, flags) {
  const horizontal = rows.map((line) => flags & 1 ? line.slice().reverse() : line.slice());
  const vertical = flags & 2 ? horizontal.reverse() : horizontal;
  return flags & 4 ? vertical[0].map((_, i) => vertical.map((r) => r[i])) : vertical;
}

test('A longer, denser strip wins only if it also dominates edge distance and height', () => {
  const rows = blank();
  marks(rows, 2, [1,2,2,2]);
  const prior = readBasis(rows);
  marks(rows, 62, [3,3,3,3,3,3]);
  assert.equal(readBasis(rows).reverseY, true);
  assert.equal(readBasis(rows, undefined, true).reverseY, false);
  assert.equal(readBasis(rows, prior, true).reverseY, true);
  marks(rows, 1, [1,2,2,2]);
  assert.equal(readBasis(rows, undefined, true).reverseY, true);
  const tied = blank();
  for (const y of [1, 62]) marks(tied, y, [1,2,2,2,2,2]);
  assert.equal(readBasis(tied, undefined, true), undefined);
});

async function state(rows, revision = 1, credit = 0) {
  const o = await measureNativeObservation({
    frame_rows: rows, frame_hash: await publicFrameHash(rows),
    level: 1 + credit, levels_completed: credit, state: 'NOT_FINISHED',
    available_action_refs: ['ACTION1','ACTION4','ACTION6'],
  }, revision, 'isolated');
  return { rows, o, inputs: [], left: 20 };
}

test('Public click, forecast, menu, and terminal observation stay in one basis for all eight views', async () => {
  const origin = blank();
  marks(origin, 62, [9,2,2,2,2,2]);
  origin[11][23] = 7;
  for (let i=0; i<8; i++) {
    const before = await state(transform(origin,i));
    const copy = structuredClone(before.rows);
    const axes = coordinates(readBasis(before.rows),64,64);
    const local = axes.board(before);
    const where = axes.point([23,11]);
    const next = transform(origin, i);
    next[where[1]][where[0]] = 8;
    const agent = aligned({
      boundary() {},
      async decide(b) {
        assert.deepEqual(b.rows,origin);
        assert.deepEqual(b.o.available_action_refs,local.o.available_action_refs);
        assert.equal(b.o.frame_hash,await publicFrameHash(origin));
        return {
          action:{ action_ref:'ACTION6',data:{x:23,y:11} }, source:b.o.observation_ref,
          induction:{revision:{forecast:[[23,11],1,2,3,4,5]}},
        };
      },
      async feedback(b) {
        assert.equal(b.rows[11][23],8);
        assert.equal(b.o.levels_completed,1);
        assert.deepEqual(b.inputs,[]);
        return 'credit';
      },
    },{populated:true});
    agent.boundary();
    const v=await agent.decide(before);
    assert.equal(v.source,before.o.observation_ref);
    assert.deepEqual(v.action.data,{x:where[0],y:where[1]});
    assert.deepEqual(v.induction.revision.forecast,[[23,11],1,2,3,4,5].map(axes.external));
    assert.throws(()=>agent.boundary(),/before feedback/);
    await assert.rejects(()=>agent.decide(before),/feedback/);
    assert.equal(await agent.feedback(await state(next,2,1)),'credit');
    await assert.rejects(()=>agent.feedback(before),/No frame/);
    agent.boundary();
    assert.deepEqual(before.rows,copy);
  }
});

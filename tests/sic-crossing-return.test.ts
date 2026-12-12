import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { createSicVerifyCrossingRows } from '../src/sic/crossing-rows.ts';
import { composeCrossingReturn, readCrossingReturn, type CrossingReturn } from '../src/sic/crossing-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { isReasoningClause } from '../src/sic/reasoning-english.ts';

const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC',
  '#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#895D3B','#4FCC30','#A356D6'];
const beforeRef = 'room:epoch:2:revision:7:frame:abc', afterRef = 'room:epoch:2:revision:8:frame:def';
const sample: CrossingReturn = { schema: 'sic.crossing-return.v1', beforeRef, afterRef, axis: 1, kind: 'advanced',
  cell: [2, 1], ink: 10, target: 14, peerInk: 14, changed: true, prior: 0, visible: 14, matches: 6, total: 6 };
function render(data: unknown) {
  const facts = readCrossingReturn(data, beforeRef, afterRef);
  assert.ok(facts);
  splitNativeState(facts, 'crossing-return');
  const clause = composeCrossingReturn(facts);
  assert.ok(isReasoningClause(clause));
  const text = resolutionSentence(clause, palette);
  assert.ok(text);
  return text;
}

test('a control changes the displayed center without proving a stroke', () => {
  const select = { ...sample, kind: 'selection', control: [20, 3], prior: 14, visible: 0, matches: 5 };
  assert.equal(render(select), 'The control of the column at pixel (21, 4) showed cyan. The center at row 2, column 3 changed from green to white. Check whether the next direction advances the cyan column.');
  const { control, ...plain } = select;
  const still = render({ ...plain, changed: false, prior: 0 });
  assert.match(still, /square at row 2, column 3 did not change.*next direction/);
  assert.doesNotMatch(still, /reached|completed/);
  assert.match(render({ ...plain, kind: 'unchanged', changed: false, prior: 0 }),
    /did not reach row 2, column 3.*remains unconfirmed/);
});

test('only a contrasting crossing identifies the supplier, and an intermediate ink is not final', () => {
  assert.match(render(sample), /green from the row.*6 centers matched the reference, but the level remained open/);
  assert.match(render({ ...sample, axis: 0, ink: 12, target: 12, visible: 12 }), /orange from the row/);
  assert.match(render({ ...sample, axis: 0, ink: 12 }), /green from the column/);
  assert.doesNotMatch(render({ ...sample, ink: 14 }), /from the (row|column)/);
  const { peerInk, ...plain } = sample;
  assert.match(render({ ...plain, matches: 5, visible: 10 }),
    /cyan column reached row 2, column 3.*requires green from the row/);
});

test('contradictions, stale, incomplete and unbound measurements never support a crossing', () => {
  for (const patch of [{ schema: '' }, { prior: -1 }, { beforeRef: afterRef }, { afterRef: 'foreign' }, { cell: undefined },
    { peerInk: 12 }, { matches: 7 }, { changed: false }, { visible: 12 }, { completion: null },
    { completion: { level: 2, frameIndex: -1 } }, { matches: 5, completion: { level: 2, frameIndex: 0 } }]) {
    assert.equal(readCrossingReturn({ ...sample, ...patch }, beforeRef, afterRef), undefined);
  }
  assert.equal(readCrossingReturn(undefined, beforeRef, afterRef), undefined);
});

test('a native boundary needs a complete frame before the scene changes, independently of the official result', async () => {
  const family = createSicVerifyCrossingRows();
  const reference = { origin: [13, 1], scale: [1, 1], values: [[10, 14, 10], [14, 10, 14]], palette: [10, 14] };
  const layout = { reference, origin: [1, 3], size: [3, 3], pitch: [4, 4], shape: [3, 2] };
  const rows = Array.from({ length: 12 }, () => Array(18).fill(5));
  reference.values.forEach((line, y) => line.forEach((v, x) => {
    rows[1 + y]![13 + x] = rows[4 + 4 * y]![2 + 4 * x] = v;
  }));
  const first = structuredClone(rows);
  first[8]![10] = 0;
  const proposal = { local: { layout }, choice: { controller: { axis: 1, color: 10 }, cell: [2, 1], crossing: true,
    interaction: { peer: { color: 14 } } }, needId: 'copy', actions: [{}] };
  const before = { level_epoch: 2, levels_completed: 1, state: 'NOT_FINISHED', observation_ref: beforeRef };
  const check = (won: boolean, frames: number[][][]) => family.after(proposal as never, 0, before as never,
    { ...before, levels_completed: won ? 2 : 1, state: won ? 'WIN' : before.state, observation_ref: afterRef } as never,
    first, rows, frames);
  const open = await check(false, [rows]);
  assert.equal(open.reason, 'prefix_advanced');
  assert.match(render(open.resolutionObservation), /level remained open/);
  const measured = await check(true, [first, rows]);
  assert.equal(measured.reason, 'official_boundary');
  assert.match(render(measured.resolutionObservation), /6 centers matched the reference in frame 2. SIC completed level 2/);
  for (const frames of [[], [first], [rows.map(row => row.map(() => 8)), rows]]) {
    const absent = await check(true, frames);
    assert.equal(absent.reason, 'official_boundary');
    assert.equal(absent.resolutionObservation, undefined);
  }
});

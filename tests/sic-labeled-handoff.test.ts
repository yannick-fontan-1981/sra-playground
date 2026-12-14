import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { measureLabeledSequence } from '../src/logos-engine/v6-labeled-sequence-observation.ts';
import { createSicLabeledSequence } from '../src/sic/labeled-sequence.ts';

const { packets } = JSON.parse(
  gunzipSync(
    readFileSync(new URL('./fixtures/v6-labeled-sequence-original-public.json.gz', import.meta.url)),
  ).toString(),
);
const config = JSON.parse(
  readFileSync(
    new URL(
      '../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/morphology_policy/strategy.drm',
      import.meta.url,
    ),
    'utf8',
  ),
).declarations[0].configuration.window_constraints.labeled_sequence_composition.labeled_sequence_question;
const reader = () => createSicLabeledSequence(config, () => 0);
const getRows = (i: number): number[][] => structuredClone(packets[i].packet.frame_rows);
const origin = measureLabeledSequence(getRows(0))!;
const observe = async (frame_rows: number[][], step: number) =>
  measureNativeObservation(
    {
      frame_rows,
      frame_hash: await publicFrameHash(frame_rows),
      level: 1,
      levels_completed: 0,
      state: 'NOT_FINISHED',
      available_action_refs: ['ACTION6'],
    },
    step,
    'label-handoff',
  );
function resize(i: number, axis: number, colors: number[]) {
  const rows = getRows(i);
  const background = rows[0]![0]!;
  const map = new Map<number, number>();
  for (const [index, b] of origin.buttons.entries()) {
    const [l, t, r, d] = b.bbox;
    map.set(b.label, colors[index]!);
    for (let y = t; y <= d; y++)
      for (let x = l; x <= r; x++) if (axis === 0 ? x > r - 2 : y > d - 2) rows[y]![x] = background;
  }
  return rows.map((row) => row.map((c) => map.get(c) ?? c));
}
for (const [axis, colors] of [
  [0, [6, 7]],
  [1, [13, 14]],
] as const) {
  test(
    'A measured foreign submission carries control geometry across the new mark, axis ' + axis,
    async () => {
      const first = resize(0, axis, [...colors]),
        second = resize(1, axis, [...colors]);
      const b = await observe(first, 1),
        a = await observe(second, 2);
      assert.equal(measureLabeledSequence(second), null);
      const family = reader();
      const initial = await family.propose(b, first, [], 8);
      assert.ok(initial);
      const controls = measureLabeledSequence(first)!.buttons;
      assert.notDeepEqual(controls[0].point, origin.buttons[0].point);
      assert.equal(family.state().receipt, undefined);
      await family.observePublicOutcome!(b, a, initial.actions[0]!, first, second);
      const saved = family.state();
      assert.equal(saved.state, null);
      assert.ok(saved.receipt);
      const next = reader();
      next.restore(saved);
      assert.equal(await next.propose({ ...a, observation_ref: 'unrelated' }, second, [], 7), null);
      const proposal = await next.propose(a, second, [], 7);
      assert.ok(proposal);
      const [x, y] = controls[1].point;
      assert.deepEqual(proposal.actions, [{ action_ref: 'ACTION6', data: { x, y } }]);
      assert.deepEqual(proposal.bundle_template.evidence, [a.observation_ref, b.observation_ref]);
      assert.notDeepEqual(proposal.actions, initial.actions);
    },
  );
}
test('A different click, a conflicting mark, a stale source or a level change cannot transmit a role', async () => {
  const first = getRows(0),
    second = getRows(1);
  const before = await observe(first, 1),
    after = await observe(second, 2);
  const f = reader(),
    initial = await f.propose(before, first, [], 8);
  assert.ok(initial);
  const command = initial.actions[0]!;
  const [x, y] = origin.buttons[1].point;
  const conflict = second.map((row) => row.slice());
  for (const [j, row] of conflict.entries())
    for (const [i, v] of row.entries())
      if (v === origin.buttons[0].label && first[j]![i] !== v) row[i] = origin.buttons[1].label;
  for (const [b, a, c, rows] of [
    [before, after, { action_ref: 'ACTION6', data: { x, y } }, second],
    [before, await observe(conflict, 2), command, conflict],
    [{ ...before, observation_ref: 'alien' }, after, command, second],
    [before, { ...after, level_epoch: before.level_epoch + 1 }, command, second],
  ] as const) {
    await f.propose(before, first, [], 8);
    await f.observePublicOutcome!(b, a, c, first, rows);
    assert.equal(f.state().receipt, undefined);
    assert.equal(await f.propose(after, second, [], 7), null);
  }
});

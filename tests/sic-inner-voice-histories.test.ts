import test from 'node:test';
import assert from 'node:assert/strict';
import { compatiblePhases, compareHistories, periodicHistories } from '../src/sic/inner-voice-histories.ts';
import { observedTrack } from '../src/sic/inner-voice-windows.ts';
import { updateMarkerTrack } from '../src/sic/observed-marker-field.ts';
import { clockArrival } from '../src/sic/shared-arrival-timing.ts';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';

test('one action may agree across preparations while the next test would distinguish them', () => {
  const histories = [
    { id: 0, at: 'same', go: 0, wait: 2 },
    { id: 1, at: 'same', go: 0, wait: 3 },
  ];
  assert.equal(compareHistories(histories, (q) => q.go).value, 0);
  assert.equal(compareHistories(histories, (q) => q.wait).status, 'different');
  assert.equal(compareHistories(histories, (q) => (q.id === 1 ? null : q.wait)).status, 'unknown');
  assert.equal(compareHistories([], () => true).status, 'unknown');
  assert.equal(compareHistories(histories, () => false).value, false);
  const path = ['b', 'a', 'a', 'b', 'c'],
    known = compatiblePhases(path, ['b', 'a']);
  assert.deepEqual(known, [1]);
  const visible = compatiblePhases(path, ['a']);
  assert.deepEqual(visible, [1, 2]);
  assert.equal(compareHistories(visible, (k) => path[(k + 1) % 5]).status, 'different');
  assert.deepEqual(compatiblePhases(path, ['c', 'a']), []);
  assert.deepEqual(compatiblePhases(path, [null, 'a']), [1, 2]);
});

test('a partial clock is used for exactly the dates all surviving histories support', () => {
  const rows = [true, false, true, null, null, null, true, false, true];
  const candidates = periodicHistories(rows, 6);
  const [a, b] = candidates;
  assert.deepEqual(candidates, [
    [true, false],
    [true, false, true],
  ]);
  for (const t of [9, 10, 11]) assert.equal(clockArrival(candidates, t), null);
  assert.equal(clockArrival(candidates, 12), 12);
  assert.deepEqual(periodicHistories([...rows, false], 6), [a]);
  assert.deepEqual(periodicHistories([...rows, true], 6), [b]);
  assert.deepEqual(periodicHistories([...rows, true, true], 6), []);
  assert.equal(clockArrival([], 9), null);
  assert.equal(clockArrival([[false], [true]], 12), null);
});

test('an earlier incompatible position vetoes a short suffix but may support a longer period', () => {
  assert.equal(observedTrack([...'xyabab'], 'source', 12), undefined);
  const track = observedTrack([...'xyababxyabab'], 'source', 12);
  assert.equal(track?.period, 6);
  assert.equal(track?.question.id, 'C12');
  let state: ReturnType<typeof updateMarkerTrack> | null = null;
  const path: NativePoint[] = [
    [0, 1],
    [0, 2],
    [0, 1],
    [0, 2],
    [0, 4],
    [0, 5],
  ];
  for (let i = 0; i < 12; i++) {
    state = updateMarkerTrack(state, path[i % path.length]!, String(i));
    if (i === 3) assert.equal(state.cycle?.positions.length, 2);
    if (i === 4) {
      assert.equal(state.cycle, null);
      assert.equal(state.history.length, 1);
      assert.deepEqual(state.earlier, path.slice(0, 4));
    }
  }
  assert.equal(state?.cycle?.positions.length, 6);
  const hidden = updateMarkerTrack(state, path[0]!, 'occlusion', true);
  assert.equal(hidden.cycle?.positions.length, 6);
  assert.deepEqual(hidden.history, []);
  assert.equal(hidden.earlier, undefined);
  const mismatch = updateMarkerTrack(hidden, [4, 7], 'new');
  assert.equal(mismatch.cycle, null);
  assert.deepEqual(mismatch.history, [[4, 7]]);
});

test('measured witnesses agree with exhaustive enumeration of binary rhythms with missing observations', () => {
  const candidates: boolean[][] = [];
  for (let length = 2; length <= 5; length++) {
    for (let bits = 1; bits < 2 ** length - 1; bits++) {
      const row = Array.from({ length }, (_, i) => !!(bits & (1 << i)));
      if (!row.some((_, shift) => shift > 0 && row.every((v, k) => v === row[(shift + k) % length])))
        candidates.push(row);
    }
  }
  for (let bits = 0; bits < 3 ** 10; bits++) {
    const s = Array.from(
      { length: 10 },
      (_, i) => [null, false, true][Math.floor(bits / 3 ** i) % 3]! as boolean | null,
    );
    const expected = candidates.filter(
      (row) =>
        s.every((v, i) => v === null || v === row[i % row.length]) &&
        row.every((_, j) => s.filter((x, i) => x !== null && i % row.length === j).length >= 2),
    );
    assert.deepEqual(periodicHistories(s, 5), expected);
  }
});

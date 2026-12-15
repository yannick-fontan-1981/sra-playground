import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldTransforms } from '../src/sic/repair-coherences.ts';
import { createSicLearnCorrespondence } from '../src/sic/learn-correspondence.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';

test('either half can supply an entity without observing the other half', () => {
  const xs = [2, 4, 6],
    ys = [1, 3, 5];
  for (const [axis, left, right] of [
    ['horizontal', '2,3', '6,3'],
    ['vertical', '4,1', '4,5'],
    ['diagonal', '2,5', '6,1'],
    ['antidiagonal', '2,1', '6,5'],
  ] as const) {
    const ask = (key: string, x = xs, ref = 'source') =>
      fieldTransforms(ref, { xs: x, ys, values: new Map([[key, 7]]), size: [1, 1] }, [axis, 'half_turn']);
    for (const key of [left, right]) {
      const r = ask(key);
      assert.deepEqual(r.transforms, [axis, 'half_turn']);
      assert.deepEqual(
        r.opened[0]?.question.evidence.map((e) => e.terms),
        [
          ['axe', axis],
          ['horsAxe', key, axis],
        ],
      );
      assert.equal(r.opened[0]?.question.status, 'possible');
    }
    assert.deepEqual(ask('4,3').transforms, ['half_turn']);
    assert.deepEqual(ask(left, [2, 4, 9]).transforms, ['half_turn']);
    assert.deepEqual(ask(left, xs, '').transforms, ['half_turn']);
  }
});

for (const [rotate, w, h, offset, ink] of [
  [false, 3, 2, 2, 2],
  [true, 2, 4, 5, 6],
] as const) {
  async function propose(partial: boolean) {
    const frame = Array.from({ length: 48 }, () => Array<number>(48).fill(0));
    const point = (i: number, j: number) =>
      [offset + (rotate ? j : i) * 6, offset + (rotate ? i : j) * 7] as const;
    const values = [
      [0, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ];
    for (let j = 0; j < (partial ? 6 : 4); j++)
      for (let i = 0; i < 6; i++) {
        const [x, y] = point(i, j);
        const hidden = partial
          ? (i === 0 && (j === 0 || j === 5)) || (i === 5 && j === 0)
          : i === 5 && j === 1;
        for (let a = 0; a < w; a++)
          for (let b = 0; b < h; b++)
            frame[y + b]![x + a] = hidden
              ? 12
              : ink + values[partial ? Math.min(j, 5 - j) : j]![Math.min(i, 5 - i)]!;
      }
    const obs = await measureNativeObservation(
      {
        frame_rows: frame,
        frame_packet: [frame],
        frame_hash: 'pattern' + rotate,
        level: 1,
        levels_completed: 0,
        state: 'NOT_FINISHED',
        step_index: 0,
        available_action_refs: ['ACTION6'],
      },
      1,
      'transfer',
    );
    const reader = createSicLearnCorrespondence();
    const p = await reader.propose(obs, frame, [], 8);
    assert.ok(p);
    return { p, point, obs };
  }
  test('Only one of three visible relations describes this missing corner ' + rotate, async () => {
    const { p, point, obs } = await propose(true);
    assert.deepEqual(p.candidate.point, point(0, 0));
    assert.deepEqual(p.candidate.source, point(5, 5));
    assert.deepEqual(p.candidate.hypotheses, ['half_turn']);
    assert.deepEqual(p.candidate.agreement, {
      history: obs.observation_ref,
      predicted: String(ink),
      supports: 1,
      missing: ['horizontal', 'vertical'],
    });
  });
  test(
    'native correspondence projects an unknown cell from a single surviving reflection ' + rotate,
    async () => {
      const { p, point, obs } = await propose(false);
      const [x, y] = point(5, 1);
      assert.deepEqual(p.candidate.hypotheses, [rotate ? 'vertical' : 'horizontal']);
      assert.deepEqual(p.candidate.source, point(0, 1));
      assert.equal(p.candidate.expected, ink + 1);
      assert.deepEqual(p.actions[0]?.data, { x: x + Math.floor(w / 2), y: y + Math.floor(h / 2) });
      assert.ok(p.route_refs.includes(obs.observation_ref));
    },
  );
}

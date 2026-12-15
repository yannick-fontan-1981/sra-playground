import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { attributeMark, reflectedOutline } from '../src/sic/inner-voice-ownership.ts';
import { markerDisplacement } from '../src/sic/observed-click-regions.ts';
import { geometricComponents, measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import {
  createSicVerifyLinkedMotion,
  measureLinkedMarkerLayout,
  readLinkedMarkerScene,
} from '../src/sic/linked-midpoint.ts';
import { observeLink } from '../src/sic/observed-linked-target.ts';
import type { NativePoint, NativeRows } from '../src/logos-engine/v6-native-types.ts';

const trial = { before: 't', after: 'u', initial: { site: 'origin', sign: 'star' } };
const ownership = (left: string | false | null, right: string | false | null) =>
  attributeMark({
    ...trial,
    inspected: [
      { site: 'origin', sign: left },
      { site: 'destination', sign: right },
    ],
  });

test('P03 requires the old and new sites. An unreadable site differs from a measured absence', () => {
  assert.deepEqual(ownership('star', false), { status: 'fixed', site: 'origin' });
  assert.deepEqual(ownership('cross', 'star'), { status: 'relocated', site: 'destination' });
  assert.equal(ownership(null, 'star')?.status, 'unknown');
  assert.equal(ownership('star', 'star')?.status, 'ambiguous');
  assert.equal(ownership('cross', false)?.status, 'contradicted');
  assert.equal(attributeMark({ ...trial, inspected: [{ site: 'destination', sign: 'star' }] }), undefined);
  assert.equal(
    attributeMark({
      ...trial,
      inspected: [
        { site: 'origin', sign: 'star' },
        { site: 'origin', sign: 'star' },
      ],
    }),
    undefined,
  );
  assert.equal(
    attributeMark({
      ...trial,
      after: 't',
      inspected: [
        { site: 'origin', sign: 'star' },
        { site: 'new', sign: false },
      ],
    }),
    undefined,
  );
});

test('C03 only predicts partners off a measured axis; losing one partner invalidates the outline', () => {
  const points: NativePoint[] = [
    [1, 0],
    [3, 0],
    [1, 4],
    [3, 4],
    [2, 0],
    [2, 4],
  ];
  assert.equal(reflectedOutline('frame', [2, 2], points)?.length, 10);
  assert.equal(reflectedOutline('frame', [2, 2], points.slice(1)), undefined);
  assert.equal(
    reflectedOutline(
      'frame',
      [2, 2],
      [
        [2, 1],
        [2, 3],
      ],
    ),
    undefined,
  );
  assert.equal(reflectedOutline('frame', [2, 2], [...points, points[0]!]), undefined);
});

test('two new marks on the same ray, a stale mark and a truncated observation cannot establish a step', () => {
  const transpose = (row: number[]) => row.map((x) => [x]);
  for (const rotate of [false, true]) {
    const lines = (row: number[]) => (rotate ? transpose(row) : [row]);
    const check = (to: number[]) =>
      markerDisplacement(lines([5, 2, 2, 5, 2]), lines(to), [0, 0], rotate ? [0, 1] : [1, 0], 4);
    assert.deepEqual(check([2, 2, 5, 5, 2]), rotate ? [0, 2] : [2, 0]);
    assert.equal(check([2, 5, 5, 5, 2]), null);
    assert.equal(check([5, 2, 5, 5, 2]), null);
    assert.equal(check([2, 2, 5]), null);
  }
});

type Sample = {
  sequence: number;
  first: NativeRows;
  second: NativeRows;
  frames: NativeRows[];
  facts: {
    target: NativePoint;
    prediction: NativePoint;
    intent: 'select' | 'measure';
    coupling: string | null;
  };
};
const cases: Sample[] = JSON.parse(
  gunzipSync(readFileSync(new URL('./fixtures/sic-linked-proof-5c4e6597.json.gz', import.meta.url))).toString(
    'utf8',
  ),
).cases;
const origin = cases[0]!.first;
const layout = measureLinkedMarkerLayout(geometricComponents(origin), origin)!;
for (const sample of cases)
  for (const contradict of [false, true])
    test(
      'linked ' +
        sample.facts.intent +
        ' shares one verdict between acquisition and guard, displaced peer ' +
        contradict,
      async () => {
        const { first, frames, facts } = sample;
        const next = sample.second.map((r) => [...r]);
        const scene = readLinkedMarkerScene(geometricComponents(first), layout)!;
        const passive = readLinkedMarkerScene(geometricComponents(next), layout)!.passive;
        if (contradict) {
          const [l, t, r, b] = passive.box;
          for (let y = t; y <= b; y++)
            for (let x = l; x <= r; x++) {
              next[y]![x + 7] = next[y]![x]!;
              next[y]![x] = layout.ground;
            }
          const changed = readLinkedMarkerScene(geometricComponents(next), layout)!;
          assert.ok(changed);
          assert.notDeepEqual(changed.passive.point, passive.point);
          assert.deepEqual(changed.active.point, facts.target);
          assert.deepEqual(changed.actor.point, facts.prediction);
        }
        const observe = (frame_rows: NativeRows, i: number) =>
          measureNativeObservation(
            {
              frame_rows,
              frame_hash: String(i),
              level: 1,
              levels_completed: 0,
              available_action_refs: ['ACTION6'],
              state: 'NOT_FINISHED',
            },
            i,
          );
        const before = await observe(first, 1),
          after = await observe(next, 2);
        const family = createSicVerifyLinkedMotion(),
          action = { action_ref: 'ACTION6', data: { x: facts.target[0], y: facts.target[1] } };
        const proposal = {
          status: 'proposed' as const,
          kind: family.id,
          actions: [action],
          scene,
          intent: facts.intent,
          target: facts.target,
          prediction: facts.prediction,
          needId: 'test',
          local: {
            epoch: before.level_epoch,
            layout,
            coupling: facts.coupling,
            switches: [],
            tried: [],
            count: 0,
          },
        };
        const a = await family.after(proposal, 0, before, after, first, next);
        const update = await family.record(before, after, action, first, next, proposal, 0, frames);
        const memory = family.state().memory as { coupling: string | null; switches: string[] };
        assert.equal(a.matched, !contradict);
        assert.equal(!!update.resolutionObservation, !contradict);
        if (facts.intent === 'measure') {
          assert.equal(memory.coupling, contradict ? null : after.observation_ref);
          assert.equal(
            !!observeLink(undefined, first, next, action, after.observation_ref, before.observation_ref),
            !contradict,
          );
        } else {
          assert.deepEqual(memory.switches, contradict ? [] : [after.observation_ref]);
          assert.equal(memory.coupling, facts.coupling);
        }
      },
    );

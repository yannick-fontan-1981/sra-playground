import assert from 'node:assert/strict';
import test from 'node:test';
import { commonWindow, simultaneous, observedTrack } from '../src/sic/inner-voice-windows.ts';
import { scheduledRoute } from '../src/sic/inner-voice-scheduled-route.ts';
import { markerArrival } from '../src/sic/marker-arrival.ts';
import { retainRendezvous, type RendezvousField } from '../src/sic/marker-rendezvous.ts';
import { timedOperation } from '../src/sic/observed-timing.ts';

const command = { action_ref: 'ACTION2', data: {} };
test('C12 requires a repeated measured transition and an entire track for prediction', () => {
  for (const h of [
    ['a', 'a', 'a', 'a'],
    ['a', 'b', 'a'],
    ['a', 'b', '', 'b'],
    ['a', 'b', 'a', 'c'],
  ])
    assert.equal(observedTrack(h, 'seen', 12), undefined);
  const path = ['a', 'a', 'c', 'a', 'a', 'c'];
  const track = observedTrack(path, 'seen', 3);
  assert.equal(track?.period, 3);
  assert.equal(track?.question.id, 'C12');
  assert.equal(track?.question.evidence.length, 2);
  assert.equal(observedTrack(path, '', 3), undefined);
  assert.equal(observedTrack(path, 'seen', 2), undefined);
  assert.equal(timedOperation('reader', 'now', [command], track?.question, true).phasePlan?.origin, 'seen');
  assert.equal(
    timedOperation('reader', 'now', [command], track?.question, false).phasePlan?.steps[0]?.phase,
    'intervention',
  );
  assert.deepEqual(timedOperation('reader', 'now', [command, command], track?.question, true), {});
  assert.deepEqual(timedOperation('reader', 'now', [command], undefined, true), {});
});
test('P22 distinguishes a short opening, missing evidence and incompatible dates', () => {
  const span = { start: 0, end: 11 };
  assert.equal(
    commonWindow([
      { ...span, phases: [true, false] },
      { ...span, phases: [false, true] },
    ]).status,
    'disjoint',
  );
  assert.equal(commonWindow([{ ...span, phases: [true, false] }], 2).status, 'short');
  assert.equal(commonWindow([{ ...span, phases: [true, null] }], 2).status, 'unknown');
  assert.equal(commonWindow([{ ...span, phases: [] }]).status, 'unknown');
  assert.equal(commonWindow([{ start: 4, end: 3 }]).status, 'unknown');
  assert.equal(commonWindow([], 1).status, 'unknown');
  assert.equal(simultaneous([null, 3]).status, 'unknown');
  assert.equal(simultaneous([4, 3]).status, 'disjoint');
  assert.deepEqual(simultaneous([4, 4]), { status: 'ready', at: 4, through: 4 });
  assert.deepEqual(commonWindow([{ ...span, phases: [true, false, false, true] }], 2), {
    status: 'ready',
    at: 3,
    through: 4,
  });
  assert.deepEqual(commonWindow([{ ...span, phases: [true, null, true, true] }], 2), {
    status: 'ready',
    at: 2,
    through: 3,
  });
  assert.equal(commonWindow([{ ...span, end: 0, phases: [true] }], 2).status, 'short');
});
test('P22 first complete slot agrees with enumeration over pairs of periodic masks', () => {
  let cases = 0;
  for (let n = 1; n <= 6; n++)
    for (let m = 1; m <= 4; m++)
      for (let a = 0; a < 1 << n; a++)
        for (let b = 0; b < 1 << m; b++)
          for (let hold = 1; hold <= 3; hold++) {
            const start = (a + b) % 7,
              end = start + n * m + hold;
            const expand = (k: number, len: number) =>
              Array.from({ length: len }, (_, i) => !!(k & (1 << i)));
            const when = commonWindow(
              [
                { start, end, phases: expand(a, n) },
                { start, end, phases: expand(b, m) },
              ],
              hold,
            );
            const valid = (t: number) => !!((a >> t % n) & 1) && !!((b >> t % m) & 1);
            let earliest: number | undefined;
            for (let i = start; i + hold - 1 <= end; i++) {
              if (Array.from({ length: hold }, (_, j) => i + j).every(valid)) {
                earliest = i;
                break;
              }
            }
            assert.equal(when.status === 'ready' ? when.at : undefined, earliest);
            cases++;
          }
  assert.equal(cases, 11340);
});
test('P21 requires preservation of non-temporal state, a periodic clock and enough actions', () => {
  const search = (consume: boolean, remaining: number, period = 5) =>
    scheduledRoute({
      start: { site: 'x', available: true },
      remaining,
      period,
      now: 0,
      identity: (s) => s.site + Number(s.available),
      accepts: (s, t) => s.site === 'x' && s.available && t % period === 3,
      advance: (s) => [
        {
          to: { site: s.site === 'x' ? 'y' : 'x', available: s.available && !consume },
          duration: s.site === 'x' ? 2 : 1,
          action: s.site,
        },
      ],
    });
  assert.deepEqual(search(false, 2)?.delay, { start: 0, end: 2, elapsed: 3, before: 0, after: 3 });
  assert.equal(search(false, 1), undefined);
  assert.equal(search(true, 2), undefined);
  assert.equal(search(false, 2, 0), undefined);
  assert.equal(search(false, 2, 3), undefined);
});
test('P21 and P22 only use a stationary command if provided, reserving both presses', () => {
  const input = {
    at: [0, 0] as [number, number],
    sites: new Set(['0,0', '1,0']),
    cycle: {
      positions: [
        [0, 0],
        [1, 0],
        [1, 0],
        [0, 0],
      ] as [number, number][],
      phase: 0,
    },
    remaining: 5,
  };
  const moves = [{ command, x: 0, y: 0 }];
  assert.equal(markerArrival({ ...input, moves: [] }), undefined);
  const plan = markerArrival({ ...input, moves });
  assert.equal(plan?.depth, 3);
  assert.equal(plan?.first?.landing, null);
  assert.equal(plan?.delay?.elapsed, 3);
  assert.equal(markerArrival({ ...input, moves, remaining: 4 }), undefined);
  assert.equal(markerArrival({ ...input, moves, fixed: input.sites }), undefined);
  assert.equal(markerArrival({ ...input, moves, blocked: () => true }), undefined);
});
test('a highlighted contact cannot provide a missing sample, contrary motion restarts measurement', () => {
  const start: RendezvousField = {
    epoch: 1,
    at: [1, 2],
    count: 2,
    stopped: false,
    scene: {
      sites: [],
      pitch: 1,
      actorColor: 1,
      groundColor: 3,
      markerColor: 4,
      tag: 5,
      size: 3,
      fixed: [],
      counter: [],
      preparation: [],
    },
    initialCounter: [],
    initialPreparation: [],
    counter: [],
    prepared: null,
    fixedTested: [],
    history: [
      [1, 1],
      [1, 2],
      [1, 1],
    ],
    evidence: [],
    movements: [],
    cycle: null,
  };
  const retain = (s: RendezvousField, inferred?: true) =>
    retainRendezvous(
      s,
      { command, at: [1, 2], landing: null, target: [1, 2], kind: 'observe' },
      { kind: 'waited', observed: { at: [1, 2], counter: [], moving: [1, 2], inferred, prepared: 0 } },
      'o',
    );
  assert.equal(retain(start, true).cycle, null);
  const observed = retain(start);
  assert.ok(observed.cycle?.cadence);
  assert.equal(retain(observed).cycle, null);
  assert.deepEqual(retain(observed).history, [[1, 2]]);
});

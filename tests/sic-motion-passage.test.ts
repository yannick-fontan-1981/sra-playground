import test from 'node:test';
import assert from 'node:assert/strict';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { groupFor } from '../src/sic/pressure-hypotheses.ts';
import { measuredDirections, nearerBank } from '../src/sic/inner-voice-passage.ts';
import {
  passageMotion,
  checkMotion,
  recordMotion,
  admitMotion,
  type MotionStudy,
} from '../src/sic/motion-study.ts';

test('binds each axis to the measurement, refusing a contradictory or ambiguous interface', () => {
  const controls = [
    { axis: 64, action: 'go' },
    { axis: 1, action: 'turn' },
  ];
  const available = ['turn', 'go'],
    proofs = ['trial1', 'trial2'];
  const got = measuredDirections('later', available, controls, available, proofs)!;
  assert.deepEqual(got, [
    { axis: 1, action: 'turn', evidence: 'trial1' },
    { axis: 64, action: 'go', evidence: 'trial2' },
  ]);
  for (const list of [
    [controls[1]!, controls[1]!],
    [...controls, { axis: -1, action: 'turn' }],
  ])
    assert.equal(measuredDirections('later', available, list, available, proofs), undefined);
  assert.equal(measuredDirections('later', available, controls, available, ['trial', 'trial']), undefined);
  assert.equal(
    measuredDirections('later', available, controls, available, proofs, [
      { axis: 1, action: 'go', evidence: 'other' },
    ]),
    undefined,
  );
  assert.equal(measuredDirections('later', ['go'], controls, available, proofs), undefined);
});
test('a bank that leaves the same gap to the goal is not progress', () => {
  const bank = nearerBank(new Set([1, 3, 5, 65]), new Set([2, 4]), [5], [1])!;
  assert.equal(bank.depth, 2);
  const actor = (a: number) => ({ actors: [a], loads: [], reflectors: [], supports: [] });
  assert.ok(!bank.accept(actor(65)));
  assert.ok(!bank.accept(actor(2)));
  assert.ok(bank.accept(actor(3)));
  assert.equal(nearerBank(new Set([1, 2, 3]), new Set([4]), [3], [1]), undefined);
});
for (const turn of [false, true])
  test('hands over occupied contact to a load while two actors cross, scale ' + (turn ? 5 : 3), async () => {
    const p = turn ? 5 : 3,
      mid = (p * p - 1) / 2,
      mask = [mid, mid - p, mid - 1, mid + 1, mid + p];
    const [floor, backing, rim, accent, marker, ink, peer, solid, core] = turn
      ? ([8, 5, 7, 9, 11, 1, 2, 3, 4] as const)
      : ([2, 9, 14, 0, 4, 6, 8, 7, 3] as const);
    const cell = (a: number, b: number) => (turn ? 7 - b + a * 64 : a + b * 64);
    const line = (b: number) => [1, 2, 4, 5].map((a) => cell(a, b));
    const pad = cell(1, 1),
      other = cell(1, 4),
      crate = cell(2, 1),
      gate = cell(6, 4);
    const axis = turn ? 64 : 1,
      action = turn ? 'beta' : 'alpha';
    const state = {
      actors: [pad, cell(1, 6)],
      loads: [crate, other].sort((a, b) => a - b),
      supports: [cell(3, 1), cell(3, 6)].sort((a, b) => a - b),
      reflectors: [],
    };
    const group = groupFor([pad, other], state, true, 'opened')!;
    const empty = Array<number>(p * p).fill(floor),
      motif = empty.map((_, i) => (i === mid ? core : solid));
    const m: MotionStudy = {
      shape: { pitch: p, phase: [0, 0], mask, floor, backing },
      inks: [ink, peer],
      initial: 'setup',
      latest: 'here',
      floor: [...line(1), ...line(6), other, gate],
      water: state.supports.slice(),
      goals: [cell(5, 1), cell(5, 6)],
      plates: [pad, other],
      gates: [{ cell: gate, control: pad, accent, rim, group, source: 'opened' }],
      motif,
      arms: [],
      contour: null,
      position: { state, active: 0 },
      proofs: [['exchange'], ['field']],
      candidates: [['exchange'], ['collective']],
      controls: [{ axis, action }],
      verified: [action],
      directions: ['direction'],
      rejected: [],
    };
    const obs = (ref: string) =>
      ({
        observation_ref: ref,
        level_epoch: 2,
        available_action_refs: [action, 'ACTION6'],
      }) as unknown as NativeObservation;
    function screen(at: number, load: number, open = true) {
      const rows = Array.from({ length: p * 8 }, () => Array<number>(p * 8).fill(backing));
      const put = (n: number, values: number[]) =>
        values.forEach((v, k) => {
          rows[(n >> 6) * p + Math.floor(k / p)]![(n % 64) * p + (k % p)] = v;
        });
      for (const n of m.floor) put(n, empty);
      for (const n of [...state.supports, load, other]) put(n, motif);
      put(
        gate,
        empty.map((_, i) =>
          i === mid
            ? open
              ? floor
              : core
            : i === mid - 1
              ? open
                ? floor
                : rim
              : mask.includes(i)
                ? accent
                : rim,
        ),
      );
      put(
        state.actors[1]!,
        empty.map((v, i) => (mask.includes(i) ? peer : v)),
      );
      put(
        at,
        empty.map((v, i) =>
          i === mid + (axis / Math.abs(axis)) * (turn ? p : 1) ? marker : mask.includes(i) ? ink : v,
        ),
      );
      return rows;
    }
    const before = screen(pad, crate);
    assert.equal(await passageMotion(m, obs('here'), before, 2), undefined);
    const trial = await passageMotion(m, obs('here'), before, 15);
    assert.equal(trial?.length, 1);
    const t = trial![0]!;
    assert.equal(t.input, action);
    assert.equal(t.to, crate);
    assert.deepEqual(t.passage?.handover, [{ site: pad, from: crate, actor: 0 }]);
    assert.ok(['direction', 'opened', 'exchange', 'field'].every((ref) => t.passage?.refs.includes(ref)));
    assert.ok(admitMotion(m, t, before));
    const contrary = screen(crate, pad, false);
    assert.ok(!checkMotion(m, t, contrary, false).matched);
    const copy = structuredClone(m);
    recordMotion(copy, t, obs('here'), obs('lost'), contrary);
    assert.ok(copy.suspended);
    assert.deepEqual(copy.directions, m.directions);
    const after = screen(crate, pad);
    assert.ok(checkMotion(m, t, after, false).matched);
    // Both endpoints can be correct while the contact was interrupted.
    // An earlier observation with only the other contact rules out OR.
    const observe = (frames: (typeof before)[]) => {
      const trial = structuredClone(m);
      const g = trial.gates![0]!.group!;
      g.live = g.live.filter((r) => r.sites.includes(pad) && r.count === r.sites.length);
      g.samples.unshift({ ref: 'one', active: [other], gate: 'closed' });
      g.proofs.unshift('one');
      recordMotion(trial, t, obs('here'), obs('kept'), after, frames, before);
      assert.deepEqual(trial.proofs, m.proofs);
      assert.deepEqual(trial.directions, m.directions);
      assert.equal(trial.handovers?.[0]?.evidence.preserved, 'confirmed');
      return trial;
    };
    const kept = observe([before, after]);
    assert.equal(kept.handovers![0]!.evidence.continuity, 'confirmed');
    assert.ok(kept.passage);
    const broken = observe([before, contrary, after]);
    assert.equal(broken.handovers![0]!.evidence.continuity, 'contradicted');
    assert.equal(broken.passage, undefined);
    assert.ok(!broken.suspended);
    const masked = structuredClone(contrary);
    masked[(gate >> 6) * p]![(gate % 64) * p] = backing;
    for (const frames of [[masked, after], [after], []]) {
      const uncertain = observe(frames);
      assert.equal(uncertain.handovers![0]!.evidence.continuity, 'unknown');
      assert.ok(uncertain.passage);
    }
    recordMotion(m, t, obs('here'), obs('kept'), after);
    assert.ok(!m.suspended);
    const next = await passageMotion(m, obs('kept'), after, 14);
    assert.ok(next?.[0]?.passage?.refs.includes('kept'));
    assert.ok(
      m
        .passage!.route.at(-1)!
        .after.actors.every((a) => m.goals.includes(a) || a === cell(4, 1) || a === cell(4, 6)),
    );
  });

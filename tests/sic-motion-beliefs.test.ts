import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceBelief } from '../src/sic/algebra/hidden-states.ts';
import { contactWorlds, sameLayers, sharedCrossing } from '../src/sic/motion-beliefs.ts';
import { groupFor, agreedOpen, pressureTest, revisePressure } from '../src/sic/pressure-hypotheses.ts';
import { motionVariant } from '../src/sic/visible-motion-experiments.ts';
import type { MotionStudy } from '../src/sic/motion-study.ts';
import { routeCost } from '../src/sic/motion-passage.ts';
import { relaySingleSteps, type RelayState } from '../src/sic/observed-relay-plan.ts';

test('same observation, different internal histories, missing, stale and unexpected returns', () => {
  const prior = {
    scope: 'episode',
    source: 'a',
    subject: 'sensor',
    worlds: [
      { id: 'early', state: 0 },
      { id: 'late', state: 1 },
    ],
  };
  const receipt = {
    scope: 'episode',
    source: 'a',
    subject: 'sensor',
    input: 'advance',
    after: 'b',
    value: null,
  };
  const advance = (n: number) => ({ state: n + 1, projection: n === 0 ? 'off' : 'on' });
  const result = advanceBelief(prior, receipt, advance)!;
  assert.deepEqual(
    result.belief.worlds.map((w) => w.state),
    [1, 2],
  );
  assert.equal(advanceBelief(result.belief, receipt, advance), undefined);
  assert.equal(advanceBelief(prior, { ...receipt, scope: 'new' }, advance), undefined);
  assert.equal(advanceBelief(prior, { ...receipt, value: 'other' }, advance)!.review.outside, true);
  assert.equal(advanceBelief(prior, { ...receipt, value: 'on' }, advance)!.review.identified, 'late');
  const open = advanceBelief(prior, { ...receipt, value: 'on' }, (n) =>
    n ? advance(n) : { state: 1, projection: null },
  )!;
  assert.deepEqual(open.review.unknown, ['early']);
  assert.equal(open.review.identified, null);
  assert.deepEqual(
    prior.worlds.map((w) => w.state),
    [0, 1],
  );
  assert.ok(
    !sameLayers(
      { actors: [0], loads: [1], supports: [2], reflectors: [] },
      { actors: [0], loads: [2], supports: [1], reflectors: [] },
    ),
  );
});

for (const rotate of [false, true])
  test('shared crossing with a changed interface and location ' + rotate, async () => {
    const cell = (x: number, y: number) => (rotate ? 10 - y + 64 * (x + 1) : x + 64 * y);
    const commands = rotate ? ['down', 'up', 'right', 'left'] : ['n', 's', 'w', 'e'];
    const controls = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ].map(([x, y], i) => ({ axis: cell(x!, y!) - cell(0, 0), action: commands[i]! }));
    const [a, b] = [cell(1, 3), cell(3, 2)];
    const gate = cell(7, 2),
      water = cell(6, 2);
    const state: RelayState = {
      actors: [cell(1, 1), b],
      loads: [a, cell(2, 2), cell(5, 2)].sort((x, y) => x - y),
      supports: [],
      reflectors: [],
    };
    const before = { ...state, actors: [cell(1, 1), cell(3, 1)] };
    const initial = groupFor([a, b], before, false, 'first')!;
    const action = controls[1]!.action;
    const probe = pressureTest(initial, gate, 'first', {
      before,
      after: state,
      action,
      actor: 1,
      projected: [],
    })!;
    const group = revisePressure(initial, probe, 'first', 'second', state, true)!;
    const worlds = contactWorlds(group, 'session')!;
    assert.equal(worlds.worlds.length, 2);
    assert.deepEqual(
      worlds.worlds.map((w) => w.state.unattended),
      [[b], [b]],
    );
    const falseOpen = {
      ...group,
      samples: [...group.samples, { ref: 'third', gate: 'open' as const, active: [] }],
    };
    assert.equal(contactWorlds(falseOpen, 'session'), undefined);
    const floor = [
      a,
      ...Array.from({ length: 9 }, (_, i) => cell(i + 1, 2)),
      ...Array.from({ length: 5 }, (_, i) => cell(i + 1, 1)),
      cell(8, 1),
      cell(9, 1),
    ].filter((n) => n !== water);
    const goals = [cell(8, 1), cell(9, 2)];
    const study: MotionStudy = {
      initial: 'first',
      latest: 'second',
      position: { active: 1, state },
      goals,
      floor,
      water: [water],
      gates: [{ group, cell: gate, control: a, rim: 7, accent: 8, source: 'first' }],
      plates: [a, b],
      candidates: [['push'], ['pull']],
      controls,
      proofs: [['first'], ['second']],
      verified: commands,
      inks: rotate ? [4, 9] : [5, 8],
      directions: [],
      rejected: [],
      arms: [],
      contour: null,
      motif: [],
      shape: { floor: 2, backing: 0, pitch: rotate ? 5 : 3, mask: [1, 2], phase: [0, 0] },
    };
    const model = motionVariant(
      {
        floor: new Set(floor),
        water: new Set([water]),
        goals,
        gates: [{ cell: gate, control: a, closedWhenPressed: false, opensWhen: (p) => agreedOpen(group, p) }],
        capacity: [],
        plate: null,
        arms: [],
        controls: [controls, controls],
        activeActor: 1,
        trigger: '',
      },
      ['push', 'pull'],
    );
    const path = await sharedCrossing(study, model, 65);
    assert.ok(path?.length);
    assert.equal(path[0]!.action, controls[3]!.action);
    let current = state;
    for (const step of path) {
      const executed = relaySingleSteps(model, current).find(
        (t) => t.actor === step.actor && t.action === step.action,
      );
      assert.deepEqual(executed?.after, step.after);
      current = step.after;
      assert.ok(agreedOpen(group, current));
    }
    assert.ok(goals.every((g) => current.actors.includes(g)));
    assert.equal(await sharedCrossing(study, model, routeCost(path, 1) - 1), undefined);
    assert.equal(await sharedCrossing({ ...study, proofs: [[], []] }, model, 65), undefined);
  });

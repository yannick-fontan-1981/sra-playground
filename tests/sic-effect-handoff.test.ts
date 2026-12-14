import test from 'node:test';
import assert from 'node:assert/strict';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { reviewContrast } from '../src/sic/configuration-trial-explanation.ts';
import { effectHandoff } from '../src/sic/effect-handoff.ts';
import { createPreparedEffects } from '../src/sic/test-prepared-effects.ts';
import { recurrentExperimentGroup } from '../src/sic/experiment-arbitration.ts';
import {
  newConfigurationMemory,
  observeConfiguration,
  transferredComparison,
  prioritizeComparison,
  contrastAfterComparison,
  nextConfiguration,
} from '../src/sic/configuration-trials.ts';

const observe = (rows: number[][], rev: number, controls = ['ACTION6']) =>
  measureNativeObservation(
    {
      frame_rows: rows,
      frame_packet: [rows],
      frame_hash: JSON.stringify(rows),
      level: 1,
      levels_completed: 0,
      state: 'NOT_FINISHED',
      step_index: rev,
      available_action_refs: controls,
    },
    rev,
    'handoff',
  );

test('the opening, compatible use and its origin must all be grounded in a live transition', async () => {
  const a = await observe([[1]], 0, ['ACTION2']),
    b = await observe([[2]], 1);
  const use = { action: 'ACTION6:0,0', needs: 'open', fact: 'control' },
    origin = { fact: 'control', ref: 'prior' };
  const ask = (x = a, y = b, condition = 'open', u = use, p = origin) =>
    effectHandoff(x, y, 'ACTION2', condition, u, p);
  assert.deepEqual(
    ask()?.map((q) => q.id),
    ['C09', 'C24'],
  );
  assert.equal(ask(a, b, ''), undefined);
  assert.equal(ask(a, b, 'other'), undefined);
  assert.equal(ask(a, b, 'open', { ...use, action: 'ACTION3' }), undefined);
  assert.equal(ask(a, b, 'open', use, { ...origin, ref: '' }), undefined);
  assert.equal(ask(a, b, 'open', use, { ...origin, fact: 'unrelated' }), undefined);
  assert.equal(ask({ ...a, available_action_refs: [] }), undefined);
  for (const patch of [
    { observation_ref: a.observation_ref },
    { level_epoch: b.level_epoch + 1 },
    { levels_completed: 1 },
    { state: 'GAME_OVER' },
  ]) {
    assert.equal(ask(a, { ...b, ...patch }), undefined);
  }
});

for (const [x, y, u, v, bg, ink, shape] of [
  [
    2,
    3,
    10,
    6,
    0,
    4,
    [
      [0, 0],
      [0, 1],
    ],
  ],
  [
    12,
    2,
    3,
    8,
    2,
    8,
    [
      [0, 0],
      [-1, 0],
      [0, 1],
    ],
  ],
] as const) {
  test('the native reader tries a newly comparable pair immediately at ' + [x, y], async () => {
    const board = (left: boolean, right: boolean) => {
      const rows = Array.from({ length: 12 }, () => Array<number>(16).fill(bg));
      for (const [i, j] of shape) {
        if (left) rows[y + j]![x + i] = ink;
        if (right) rows[v + j]![u + i] = ink;
      }
      return rows;
    };
    const start = board(false, false),
      one = board(true, false),
      both = board(true, true);
    const [a, b, check, c] = await Promise.all([
      observe(start, 0),
      observe(one, 1),
      observe(one, 2),
      observe(both, 3),
    ]);
    const family = createPreparedEffects();
    const first = { action_ref: 'ACTION6', data: { x, y } },
      second = { action_ref: 'ACTION6', data: { x: u, y: v } };
    await family.observePublicOutcome!(a, b, first, start, one);
    const consecutive = createPreparedEffects();
    await consecutive.observePublicOutcome!(a, b, first, start, one);
    await consecutive.observePublicOutcome!(b, c, second, one, both);
    assert.equal(
      (await consecutive.proposeInGroup!(recurrentExperimentGroup, c, both, [], 8, {}))?.experiment
        .configurationTrial,
      undefined,
    );
    await family.observePublicOutcome!(b, check, { action_ref: 'ACTION6', data: { x: 0, y: 0 } }, one, one);
    await family.observePublicOutcome!(check, c, second, one, both);
    const proposal = await family.proposeInGroup!(recurrentExperimentGroup, c, both, [], 8, {});
    assert.ok(proposal);
    assert.deepEqual(proposal.actions[0], first);
    const trial = proposal.experiment.configurationTrial!;
    assert.deepEqual(
      trial.questions?.map((q) => [q.id, q.source, q.status]),
      ['C01', 'C09', 'C24'].map((id) => [id, c.observation_ref, 'possible']),
    );
    assert.deepEqual(trial.evidence, [b.observation_ref, c.observation_ref, check.observation_ref]);
    for (const proof of trial.evidence) assert.ok(proposal.route_refs.includes(proof));
    const later = await observe(both, 4);
    assert.equal(
      (await family.proposeInGroup!(recurrentExperimentGroup, later, both, [], 8, {}))?.experiment
        .configurationTrial,
      undefined,
    );
    const branch = createPreparedEffects();
    branch.restore!(family.state!());
    const elsewhere = structuredClone(both);
    elsewhere[10]![8] = ink;
    const changed = await observe(elsewhere, 4);
    await branch.record!(c, changed, first, both, elsewhere, proposal, 0, [elsewhere]);
    const alternative = await branch.proposeInGroup!(recurrentExperimentGroup, changed, elsewhere, [], 8, {});
    assert.ok(alternative);
    assert.deepEqual(alternative.actions[0], second);
    const contrast = alternative.experiment.configurationTrial!;
    assert.deepEqual(
      contrast.questions?.map((q) => q.id),
      ['C13', 'C11'],
    );
    assert.deepEqual(
      contrast.questions?.[0]?.evidence.slice(0, 2).map((e) => e.terms.at(-1)),
      ['11', '10'],
    );
    assert.deepEqual(contrast.evidence, [...trial.evidence, changed.observation_ref]);
    for (const proof of contrast.evidence) assert.ok(alternative.route_refs.includes(proof));
    const read = (actual: number | null, source = changed.observation_ref) =>
      reviewContrast(contrast, source, [
        { from: ink, expected: ink, actual: ink },
        { from: ink, expected: bg, actual },
      ]);
    assert.equal(read(ink)?.supported, 'persistent-marks');
    assert.equal(read(bg)?.supported, 'independent-toggle');
    assert.equal(read(13)?.supported, null);
    assert.equal(read(13)?.refuted.length, 2);
    assert.deepEqual(read(null)?.refuted, []);
    assert.equal(read(ink, 'old'), undefined);
    const onceMore = structuredClone(elsewhere);
    onceMore[10]![9] = ink;
    const another = await observe(onceMore, 5);
    const outcome = await branch.record!(changed, another, second, elsewhere, onceMore, alternative, 0, [
      onceMore,
    ]);
    assert.deepEqual(outcome?.resolutionObservation?.contrast, read(ink));
    const after = await branch.proposeInGroup!(recurrentExperimentGroup, another, onceMore, [], 7, {});
    assert.equal(after?.experiment.configurationTrial?.questions, undefined);
    await family.record!(c, later, first, both, both, proposal, 0, [both]);
    const follow = await family.proposeInGroup!(recurrentExperimentGroup, later, both, [], 8, {});
    assert.notEqual(follow?.experiment.configurationTrial?.action, trial.action);
  });
}

test('priority requires an independent, current control that left the image unchanged', async () => {
  const current = await observe([[3, 0, 0]], 4);
  const control = {
    from: current.frame_hash,
    to: current.frame_hash,
    op: 'ACTION6:1,0',
    ref: current.observation_ref,
  };
  const producer = 'ACTION6:2,0';
  const plan = { action: 'ACTION6:0,0', from: '11', expected: '01', target: '01', evidence: ['a', 'b'] };
  const rank = (patch: Partial<typeof control>) =>
    prioritizeComparison(plan, producer, current, { ...control, ...patch });
  assert.deepEqual(rank({})?.evidence, ['a', 'b', current.observation_ref]);
  assert.equal(prioritizeComparison(plan, producer, current), undefined);
  for (const patch of [
    { ref: '' },
    { ref: 'past' },
    { from: 'different' },
    { to: 'different' },
    { op: producer },
    { op: plan.action },
    { op: 'RESET' },
    { op: 'ACTION7' },
  ]) {
    assert.equal(rank(patch), undefined);
  }
  assert.equal(
    prioritizeComparison({ ...plan, evidence: [control.ref] }, producer, current, control),
    undefined,
  );
});

test('an ambiguous partner, missing origin or different transition does not accelerate the test', async () => {
  const board = (a: number, b: number, c = 0) => [[a, 0, 0, b, 0, 0, c]];
  const a = board(0, 0),
    b = board(5, 0),
    c = board(5, 5),
    d = board(5, 5, 5);
  const [p, q, r] = await Promise.all([observe(b, 1), observe(c, 2), observe(d, 3)]);
  const m = newConfigurationMemory(),
    left = 'ACTION6:0,0',
    right = 'ACTION6:3,0',
    third = 'ACTION6:6,0';
  observeConfiguration(m, a, b, left, p.observation_ref);
  observeConfiguration(m, b, c, right, q.observation_ref);
  const trial = transferredComparison(m, p, q, b, c, right)!;
  assert.ok(trial);
  for (const modification of [
    { forward: '' },
    { forward: q.observation_ref },
    { values: [3, 5] as [number, number] },
  ]) {
    const bad = structuredClone(m);
    Object.assign(bad.factors[0]!, modification);
    assert.equal(transferredComparison(bad, p, q, b, c, right), undefined);
  }
  const ambiguous = structuredClone(m);
  observeConfiguration(ambiguous, c, d, third, r.observation_ref);
  assert.equal(transferredComparison(ambiguous, q, r, c, d, third), undefined);
  observeConfiguration(m, c, c, left, r.observation_ref, trial);
  assert.deepEqual(m.failures, ['11/' + left]);
  assert.equal(nextConfiguration(m, c, ['ACTION6'])?.action, right);
  const contrast = { ...trial, controlRef: 'independent', evidence: [...trial.evidence, 'independent'] };
  const tryIt = (test = contrast, after = r, observed = d) =>
    contrastAfterComparison(m, test, q, after, c, observed, left);
  assert.equal(tryIt()?.action, right);
  assert.equal(tryIt({ ...contrast, controlRef: '' }), undefined);
  for (const ref of contrast.evidence)
    assert.equal(tryIt({ ...contrast, evidence: contrast.evidence.filter((e) => e !== ref) }), undefined);
  assert.equal(tryIt({ ...contrast, questions: [] }), undefined);
  assert.equal(tryIt(contrast, { ...r, available_action_refs: [] }), undefined);
  assert.equal(tryIt(contrast, { ...r, level_epoch: q.level_epoch + 1 }), undefined);
  assert.equal(tryIt(contrast, r, c), undefined);
  assert.equal(tryIt(contrast, r, b), undefined);
  assert.equal(tryIt(contrast, r, board(5, 1)), undefined);
  assert.equal(contrastAfterComparison(m, contrast, q, r, c, d, right), undefined);
  const blocked = structuredClone(m);
  blocked.failures.push('11/' + right);
  assert.equal(contrastAfterComparison(blocked, contrast, q, r, c, d, left), undefined);
});

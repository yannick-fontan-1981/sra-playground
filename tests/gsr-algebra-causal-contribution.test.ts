import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../src/sic/coherence-patterns.json' with { type: 'json' };
import type { Coherence } from '../src/sic/coherence-library.ts';
import { expectedCoherences } from '../src/sic/expected-coherences.ts';
import { agenda, jointObjective, contributions, prefer } from '../src/sic/algebra/causal-contribution.ts';
import { coherenceOperations } from '../src/sic/algebra/coherence-operations.ts';
import { motionContribution } from '../src/sic/motion-contribution.ts';
import { relaySingleSteps, type RelayModel, type RelayState } from '../src/sic/observed-relay-plan.ts';

const source = 'observation-1';
const read = (cost: number, values: Record<string, boolean | null>) => ({ cost, values, source });
const key = ({ probe, forecasts }) => JSON.stringify([probe, forecasts]);
test('catalogue covers 28 distinct rules', () => assert.equal(new Set(catalogue.map((r) => r.id)).size, 28));
for (const rule of catalogue)
  test(rule.id + ' binds the same probes as SIC and requires current evidence', () => {
    const id = rule.id as Coherence;
    const bind = (s: string) => s.split(' ').map((v, i) => (i ? 'example-' + v : v));
    const facts = rule.si.map((s) => ({ source, terms: bind(s) }));
    const expected = [...expectedCoherences(source, facts, id)].map(key).sort();
    assert.ok(expected.length);
    assert.deepEqual(
      coherenceOperations(source, [...facts, ...facts], id)
        ?.map(key)
        .sort(),
      expected,
    );
    const witness = key({
      probe: bind(rule.essai),
      forecasts: [rule.attente, ...(rule.alternatives ?? [])].map(bind),
    });
    assert.ok(expected.includes(witness));
    const measure = (_, f) => [JSON.stringify(f[0])];
    for (let i = 0; i < facts.length; i++) {
      const stale = facts.map((f, k) => (k === i ? { ...f, source: 'old' } : f));
      assert.ok(!agenda(source, stale, id, measure).some((q) => key(q) === witness));
    }
    for (const [a, b] of rule.distinct) {
      const clash = facts.map((f) => ({
        ...f,
        terms: f.terms.map((t) => (t === 'example-' + a ? 'example-' + b : t)),
      }));
      assert.deepEqual(
        coherenceOperations(source, clash, id)?.map(key).sort(),
        [...expectedCoherences(source, clash, id)].map(key).sort(),
      );
    }
    assert.deepEqual(
      agenda(source, facts, id, () => undefined),
      [],
    );
    // Synthetic binary observer, not a domain controller.
    const goal = agenda(source, facts, id, measure).find((q) => key(q) === witness)!;
    const c = goal.criteria[0]!;
    const withheld = read(0, { [c]: false });
    const scores = contributions(
      goal,
      withheld,
      [
        { input: 'unknown', applied: read(1, {}), withheld },
        { input: 'slow', applied: read(4, { [c]: true }), withheld },
        { input: 'fast', applied: read(2, { [c]: true }), withheld },
      ],
      5,
    )!;
    assert.deepEqual(
      scores.map((t) => t.score),
      [null, 2, 4],
    );
    assert.equal(prefer(scores, () => true)?.input, 'fast');
  });
test('C21 can compose without C28. Unknown and negative evidence are different', () => {
  const goal = jointObjective(source, ['a', 'b'])!;
  const base = read(0, { a: true, b: null });
  const trials = [
    { input: 'try', applied: read(1, { a: true, b: true }), withheld: read(0, { a: true, b: false }) },
  ];
  const t = contributions(goal, base, trials, 3)![0]!;
  assert.deepEqual(t.links, ['C14', 'C21']);
  assert.deepEqual(contributions(goal, trials[0]!.withheld, trials, 3)![0]!.links, [
    'C14',
    'C27',
    'C21',
    'C28',
  ]);
  assert.equal(contributions(goal, { ...base, source: 'old' }, trials, 3), undefined);
  assert.equal(contributions(goal, base, [...trials, ...trials], 3), undefined);
  assert.equal(coherenceOperations(source, [{ source, terms: ['critère', 'g', 'a'] }], 'C14', 0), undefined);
});
test('preservation veto, negative contributions, incomplete measurements and stable ties', () => {
  const goal = jointObjective(source, ['a', 'b'])!;
  const base = read(0, { a: true, b: false });
  const withheld = read(5, { a: true, b: false });
  const scores = contributions(
    goal,
    base,
    [
      { input: 'break', applied: read(1, { a: false, b: true }), withheld },
      { input: 'harm', applied: read(1, { a: false, b: false }), withheld },
      { input: 'unknown', applied: read(1, { a: true, b: null }), withheld },
      ...['other', 'original'].map((input) => ({ input, applied: read(5, { a: true, b: false }), withheld })),
    ],
    5,
  )!;
  assert.deepEqual(
    scores.map((s) => s.score),
    [4, -2, null, 0, 0],
  );
  assert.equal(prefer(scores, () => true, 'original')?.input, 'original');
  assert.equal(
    prefer(scores.slice(0, 3), () => true),
    undefined,
  );
});
test('a visible detour can be removed jointly while keeping the second actor on its goal', () => {
  const model: RelayModel = {
    floor: new Set([65, 66, 130, 194, 69]),
    water: new Set(),
    gates: [],
    plate: null,
    goals: [194, 69],
    arms: [[], []],
    controls: [
      [
        { action: 'L', axis: -1 },
        { action: 'R', axis: 1 },
        { action: 'D', axis: 64 },
      ],
      [],
    ],
    capacity: [0, 0],
    trigger: 'T',
  };
  const start: RelayState = { actors: [66, 69], loads: [], reflectors: [], supports: [] };
  let pose = start;
  const route = ['L', 'R', 'D', 'D'].map((a) => {
    const step = relaySingleSteps(model, pose).find((t) => t.action === a)!;
    pose = step.after;
    return step;
  });
  const result = motionContribution(source, model, start, 0, [['walk'], ['walk']], route, 10)!;
  assert.equal(result.score.selected, 'omit/2');
  assert.deepEqual(
    result.route.map((t) => t.action),
    ['D', 'D'],
  );
  assert.deepEqual(result.route.at(-1)!.after.actors, model.goals);
  assert.equal(motionContribution(source, model, start, 0, [['walk'], ['walk']], route, 3), undefined);
});

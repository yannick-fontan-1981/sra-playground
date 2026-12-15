import assert from 'node:assert/strict';
import test from 'node:test';
import { dependencyQuestion } from '../src/sic/control-questions.ts';
import { accessRisk, considerLoss, type AccessModel } from '../src/sic/inner-voice-access-loss.ts';

const source = 'source',
  control = 'pedal',
  effect = 'barrier',
  goal = 'goal';
const dependency = dependencyQuestion(
  source,
  { site: control, mark: 'rim/accent' },
  { site: effect, mark: 'rim/accent' },
)!;
const example = {
  source,
  control,
  effect,
  dependency,
  live: true,
  held: true,
  steps: ['approach', 'let go'],
  from: 'a',
  after: 'b',
};
const map = (alternatives: string[] = [], exit: string[] = [goal]): AccessModel => ({
  source,
  goal,
  links: new Map([
    ['a', ['b']],
    ['b', [effect, ...alternatives]],
    [effect, exit],
    [goal, []],
  ]),
});

test('P15 agrees with independent transitive closure on all four-node directed graphs', () => {
  const ids = ['origin', 'spare', 'gate', 'end'];
  const edges = ids.flatMap((_, i) => ids.flatMap((_, j) => (i === j ? [] : [[i, j] as const])));
  const can = (mask: number, skip: number) => {
    const path = ids.map((_, a) => ids.map((_, b) => a === b));
    edges.forEach(([i, j], bit) => {
      if (i !== skip && j !== skip && mask & (1 << bit)) path[i]![j] = true;
    });
    for (let k = 0; k < ids.length; k++)
      for (let i = 0; i < ids.length; i++)
        for (let j = 0; j < ids.length; j++) if (path[i]![k] && path[k]![j]) path[i]![j] = true;
    return path[0]![3];
  };
  const counts = { needed: 0, bypass: 0, unreachable: 0 };
  for (let mask = 0; mask < 1 << edges.length; mask++) {
    const links = new Map(
      ids.map((id, i) => [
        id,
        edges.flatMap(([a, b], bit) => (a === i && mask & (1 << bit) ? [ids[b]!] : [])),
      ]),
    );
    const expected = can(mask, 2) ? 'bypass' : can(mask, -1) ? 'needed' : 'unreachable';
    assert.equal(accessRisk({ source, goal: 'end', links }, 'origin', 'gate'), expected, 'graph ' + mask);
    counts[expected]++;
  }
  assert.ok(Object.values(counts).every((n) => n > 0));
});

test('C08, C25, C13 keep separate forecasts and protect only a necessary access', () => {
  const choice = considerLoss(example, map())!;
  assert.equal(choice.release.id, 'C25');
  assert.equal(choice.contrast?.id, 'C13');
  assert.deepEqual(
    choice.cases.map((c) => [c.outcome, c.compatible, c.losesAccess]),
    [
      ['désactivation', true, true],
      ['maintien', true, false],
    ],
  );
  assert.equal(choice.preserve, true);
  for (const [model, result] of [
    [map([goal]), 'bypass'],
    [map([], []), 'unreachable'],
  ] as const) {
    const c = considerLoss(example, model)!;
    assert.equal(c.risk, result);
    assert.equal(c.preserve, false);
  }
  assert.equal(considerLoss({ ...example, after: goal }, map())?.preserve, false);
  assert.equal(considerLoss({ ...example, from: effect, after: goal }, map())?.preserve, true);
  assert.equal(considerLoss({ ...example, after: effect }, map())?.preserve, true);
});

test('A witnessed persistence defeats the risk, a previous closure does not become another trial', () => {
  for (const active of [true, false]) {
    const observed = { before: 'prior', source: 'returned', active };
    const c = considerLoss({ ...example, observed }, map())!;
    assert.equal(c.preserve, !active);
    assert.equal(c.contrast, undefined);
    assert.equal(c.cases.filter((x) => x.compatible).length, 1);
    assert.equal(c.cases.find((x) => x.compatible)?.outcome, active ? 'maintien' : 'désactivation');
  }
});

test('A missing or stale premise, misleading accent or incomplete route does not prove a dependence', () => {
  assert.equal(
    dependencyQuestion(source, { site: control, mark: 'rim/A' }, { site: effect, mark: 'rim/B' }),
    undefined,
  );
  for (const [i] of dependency.evidence.entries()) {
    const q = { ...dependency, evidence: dependency.evidence.filter((_, k) => k !== i) };
    assert.equal(considerLoss({ ...example, dependency: q }, map()), undefined);
  }
  for (const patch of [
    { source: 'past' },
    { control: 'peer' },
    { effect: 'b' },
    { from: 'elsewhere' },
    { after: '' },
    { live: false },
    { held: false },
    { steps: [] },
    { steps: ['x', ''] },
    { dependency: { ...dependency, source: 'past' } },
    { observed: { before: source, source: 'after', active: false } },
    { observed: { before: 'then', source: 'then', active: true } },
  ]) {
    assert.equal(considerLoss({ ...example, ...patch }, map()), undefined);
  }
  assert.equal(considerLoss(example, map(['unknown'])), undefined);
  assert.equal(considerLoss(example, { ...map(), goal: '' }), undefined);
});

test('Renaming sites, controllers, relational cues and movements preserves both forecasts', () => {
  for (const [key, mark] of [
    ['turn', '◇'],
    ['push', '▲'],
  ] as const) {
    const rename = (v: string) => key + '@' + v;
    const route = map(),
      m = {
        source: rename(source),
        goal: rename(goal),
        links: new Map([...route.links].map(([i, j]) => [rename(i), j.map(rename)])),
      };
    const trial = {
      ...example,
      source: m.source,
      control: rename(control),
      effect: rename(effect),
      from: rename('a'),
      after: rename('b'),
      steps: [key],
      dependency: dependencyQuestion(
        m.source,
        { site: rename(control), mark },
        { site: rename(effect), mark },
      )!,
    };
    assert.equal(considerLoss(trial, m)?.preserve, true);
    assert.deepEqual(considerLoss(trial, m)?.cases, considerLoss(example, map())?.cases);
  }
});

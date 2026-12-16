import test from 'node:test';
import assert from 'node:assert/strict';
import { backwardPlan, regress, type Operator } from '../src/sic/algebra/regression.ts';
import { regressCrossing, transmission } from '../src/sic/motion-regression.ts';
import { routeCost } from '../src/sic/motion-passage.ts';
import { motionVariant } from '../src/sic/visible-motion-experiments.ts';
import { groupFor, agreedOpen, pressureTest, revisePressure } from '../src/sic/pressure-hypotheses.ts';
import type { MotionStudy } from '../src/sic/motion-study.ts';
import type { RelayState } from '../src/sic/observed-relay-plan.ts';

test('backward reachability agrees with a forward oracle on all 3584 small tasks', () => {
  const facts = ['a', 'b', 'c'];
  const operators: Operator[] = facts.flatMap((fact, i) => [
    { id: 'move/' + fact, needs: [fact], adds: [facts[(i + 1) % 3]!], removes: [fact] },
    { id: 'combine/' + fact, needs: facts.filter((f) => f !== fact), adds: [fact] },
  ]);
  const values = (mask: number) => facts.filter((_, i) => mask & (1 << i));
  const apply = (mask: number, op: Operator) => {
    const has = values(mask);
    if (!op.needs.every((f) => has.includes(f))) return;
    return facts.reduce(
      (r, f, i) => (op.adds.includes(f) || (has.includes(f) && !op.removes?.includes(f)) ? r | (1 << i) : r),
      0,
    );
  };
  for (let subset = 0; subset < 64; subset++)
    for (let mask = 0; mask < 8; mask++) {
      const ops = operators.filter((_, i) => subset & (1 << i));
      const distance = new Map([[mask, 0]]);
      for (const [here, cost] of distance)
        for (const op of ops) {
          const there = apply(here, op);
          if (there !== undefined && !distance.has(there)) distance.set(there, cost + 1);
        }
      for (let target = 1; target < 8; target++) {
        const shortest = [...distance].find(([n]) => (n & target) === target)?.[1];
        const plan = backwardPlan(values(mask), values(target), ops, 8);
        assert.equal(plan?.status, shortest === undefined ? 'unreachable' : 'plan');
        assert.equal(plan?.chain?.length, shortest);
        if (!plan?.chain) continue;
        let state = mask;
        for (const step of plan.chain) {
          const next = apply(state, step.operator);
          assert.notEqual(next, undefined);
          state = next!;
        }
        assert.equal(state & target, target);
      }
    }
});

test('regress a non-spatial task through alternatives, conjunctions and threats', () => {
  const operators: Operator[] = [
    { id: 'reuse', needs: ['previous'], adds: ['report'] },
    { id: 'erase', needs: [], adds: ['report'], removes: ['archive'] },
    { id: 'compose', needs: ['data', 'license'], adds: ['report'] },
    { id: 'acquire', needs: ['access'], adds: ['data', 'archive'] },
    { id: 'cycle', needs: ['report'], adds: ['previous'] },
  ];
  const goal = ['report', 'archive'];
  assert.equal(regress(goal, operators[1]!), undefined);
  const plan = backwardPlan(['access', 'license', 'archive'], goal, operators, 40);
  assert.equal(plan?.status, 'plan');
  if (plan?.status !== 'plan') return assert.fail();
  assert.deepEqual(
    plan.chain.map((x) => x.operator.id),
    ['acquire', 'compose'],
  );
  assert.deepEqual(plan.chain[0]!.before, ['access', 'license']);
  // The archive can be recreated by acquire, but only if access is available.
  assert.equal(backwardPlan([], goal, operators, 40)?.status, 'unreachable');
  assert.equal(backwardPlan(['access'], goal, operators, 1)?.status, 'incomplete');
  assert.deepEqual(backwardPlan(goal, goal, operators, 1)?.chain, []);
});
test('a condition true now must be restored if an earlier action deletes it', () => {
  const operators = [
    { id: 'send', needs: ['packed', 'valid'], adds: ['done'] },
    { id: 'pack', needs: ['open'], adds: ['packed'], removes: ['valid'] },
    { id: 'verify', needs: ['packed'], adds: ['valid'] },
  ];
  const plan = backwardPlan(['open', 'valid'], ['done'], operators, 40);
  assert.deepEqual(
    plan?.chain?.map((x) => x.operator.id),
    ['pack', 'verify', 'send'],
  );
});

for (const rotate of [false, true])
  test('derive the passage and footing before the destinations, rotated=' + rotate, async () => {
    const cell = (x: number, y: number) => (rotate ? 12 - y + (2 + x) * 64 : x + 64 * y);
    const controls = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ].map(([x, y], i) => ({
      axis: cell(x!, y!) - cell(0, 0),
      action: (rotate ? ['b', 'a', 'd', 'c'] : ['w', 's', 'a', 'd'])[i]!,
    }));
    const sites = [cell(2, 1), cell(3, 1)],
      gate = cell(3, 2);
    const water = [cell(7, 2), cell(8, 2)];
    const floor = [...Array.from({ length: 11 }, (_, i) => cell(i + 1, 2)), ...sites, cell(11, 1)].filter(
      (n) => !water.includes(n),
    );
    const goals = [cell(11, 1), cell(11, 2)];
    const state: RelayState = {
      actors: [cell(1, 2), cell(2, 2)],
      loads: [...sites, cell(5, 2), cell(6, 2)].sort((a, b) => a - b),
      supports: [],
      reflectors: [],
    };
    let group = groupFor(sites, state, true, 'a')!;
    let previous = state;
    for (const [i, p] of [
      { ...state, loads: state.loads.filter((n) => n !== sites[0]) },
      state,
      { ...state, loads: state.loads.filter((n) => n !== sites[1]) },
      state,
    ].entries()) {
      const source = group.proofs.at(-1)!;
      const receipt = pressureTest(group, gate, source, {
        actor: 0,
        before: previous,
        after: p,
        action: 'test',
        projected: [],
      })!;
      group = revisePressure(group, receipt, source, String(i), p, p === state)!;
      previous = p;
    }
    const study: MotionStudy = {
      position: { active: 0, state },
      initial: 'a',
      latest: '3',
      gates: [{ source: 'a', control: sites[0]!, cell: gate, group, rim: 8, accent: 6 }],
      candidates: [['push'], ['walk']],
      proofs: [['b'], ['c']],
      verified: controls.map((c) => c.action),
      controls,
      floor,
      water,
      goals,
      plates: sites,
      directions: [],
      rejected: [],
      motif: [],
      inks: rotate ? [2, 3] : [6, 7],
      shape: { pitch: rotate ? 3 : 5, phase: [0, 0], floor: 1, backing: 0, mask: [1, 2] },
      arms: [],
      contour: null,
    };
    const model = motionVariant(
      {
        floor: new Set(floor),
        water: new Set(water),
        goals,
        gates: [
          {
            cell: gate,
            control: sites[0]!,
            closedWhenPressed: false,
            opensWhen: (p) => agreedOpen(group, p),
          },
        ],
        capacity: [],
        plate: null,
        arms: [],
        controls: [controls, controls],
        activeActor: 0,
        trigger: '',
      },
      ['push', 'walk'],
    );
    const plan = await regressCrossing(study, model, 50);
    assert.ok(plan);
    assert.deepEqual(plan.chain, ['cross', 'bridge', 'finish']);
    assert.ok(plan.route.every((t) => agreedOpen(group, t.after)));
    const extension = plan.route.find((t) => transmission(model, t)?.count === 3);
    assert.ok(extension);
    assert.equal(transmission(model, { ...extension, after: extension.before }), undefined);
    assert.equal(await regressCrossing(study, model, routeCost(plan.route, 0) - 1), undefined);
    assert.equal(await regressCrossing({ ...study, proofs: [[], []] }, model, 50), undefined);
  });

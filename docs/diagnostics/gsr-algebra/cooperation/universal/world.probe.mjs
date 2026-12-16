// Two independent encodings of a finite transition system. The oracle is
// used only after the plan has been sealed. No training or inference of laws here.
import assert from 'node:assert/strict';
import { compose, reviewStep } from '../../../../../src/sic/algebra/transitions.ts';
import { canonical } from '../../../../../src/logos-engine/canonical.ts';

const words = [[], [0], [1], [0, 0], [0, 1], [1, 0], [1, 1]];
const encodings = [
  { columns: ['x', 'y'], inputs: ['horizontal', 'vertical'], values: [0, 1] },
  { columns: ['port', 'relay'], inputs: ['pulse', 'swap'], values: ['idle', 'busy'] },
];
const oracle = [
  [1, 2],
  [0, 3],
  [3, 0],
  [2, 1],
];
function observe(code, n) {
  return Object.fromEntries(code.columns.map((s, i) => [s, code.values[(n >> i) & 1]]));
}
function forecast(code, initial, commands) {
  return compose(
    'now',
    observe(code, initial),
    commands.map((k) => {
      const key = code.columns[k];
      return {
        input: code.inputs[k],
        evidence: ['law' + k],
        when: {},
        preserve: [code.columns[1 - k]],
        effects: (before) => [{ [key]: code.values[1 - code.values.indexOf(before[key])] }],
      };
    }),
    2,
  );
}
function audit(code, initial, commands, returns) {
  const plan = forecast(code, initial, commands);
  assert.equal(plan.status, 'complete');
  let position = initial;
  const checks = [];
  for (const [i, k] of commands.entries()) {
    position = oracle[position][k];
    const actual = returns?.[i] ?? observe(code, position);
    const result = reviewStep(plan, i, code.inputs[k], i ? 't' + i : 'now', 't' + (i + 1), actual, false);
    checks.push(result);
    if (result !== 'confirmed') break;
  }
  return { plan, checks, position };
}
export function checkSupport(plan, available) {
  for (const [i, s] of plan.steps.entries()) {
    const expected = [plan.source, ...plan.steps.slice(0, i + 1).map((t) => available.get(t.input))];
    if (
      expected.some((e) => !e) ||
      canonical([...new Set(expected)].sort()) !== canonical([...s.sources].sort())
    )
      return i;
  }
  return -1;
}
export function run(probe) {
  probe(
    'X01 X08',
    'Stop on a discrepant return without using the future',
    () => {
      const c = encodings[0],
        path = [0, 1];
      const normal = audit(c, 0, path);
      const changed = audit(c, 0, path, [{ x: 0, y: 0 }]);
      const hidden = audit(c, 0, path, [{ y: 0 }]);
      assert.deepEqual(normal.plan, changed.plan);
      assert.deepEqual(normal.checks, ['confirmed', 'confirmed']);
      assert.deepEqual(changed.checks, ['contradicted']);
      assert.deepEqual(hidden.checks, ['unknown']);
      return { normal: normal.checks, changed: changed.checks, hidden: hidden.checks };
    },
    'robustness',
    'simulation',
  );
  probe(
    'X05',
    'Reject a forecast certificate citing a later law or omitting a dependency',
    () => {
      const c = encodings[1],
        plan = forecast(c, 2, [1, 0]),
        available = new Map(c.inputs.map((s, i) => [s, 'law' + i]));
      assert.equal(checkSupport(plan, available), -1);
      const corrupt = structuredClone(plan);
      corrupt.steps[0].sources.push('law0');
      assert.equal(checkSupport(corrupt, available), 0);
      const incomplete = structuredClone(plan);
      incomplete.steps[1].sources = incomplete.steps[1].sources.filter((s) => s !== 'law1');
      assert.equal(checkSupport(incomplete, available), 1);
      return { verified: plan.steps.length, detected: 2 };
    },
    'correctness',
    'control',
  );
  probe(
    'X02 X06 X09',
    'Exhaustive replay against a four-state oracle under recoding',
    () => {
      const horizons = { 1: 0, 2: 0 };
      for (const c of encodings)
        for (let initial = 0; initial < 4; initial++) {
          const reachable = new Set();
          for (const path of words) {
            const r = audit(c, initial, path);
            assert.equal(r.checks.length, path.length);
            r.checks.forEach((x, i) => {
              assert.equal(x, 'confirmed');
              horizons[i + 1]++;
            });
            reachable.add(r.position);
          }
          assert.equal(reachable.size, 4);
        }
      return { worlds: encodings.length, starts: 4, horizons };
    },
    'correctness',
    'simulation',
  );
  probe(
    'X03 X04',
    'Compare both withdrawals on the same prefix and detect a changed argument',
    () => {
      const c = encodings[0];
      const outcomes = words
        .slice(0, 3)
        .concat([[0, 1]])
        .map((path) => audit(c, 0, path));
      const both = outcomes.at(-1);
      assert.deepEqual(
        outcomes.map((r) => Number(r.position === 3)),
        [0, 0, 0, 1],
      );
      assert.deepEqual(both.plan.steps[0], outcomes[1].plan.steps[0]);
      assert.notDeepEqual(both.plan.steps[0], outcomes[2].plan.steps[0]);
      return { goal: [0, 0, 0, 1], cost: outcomes.map((r) => r.checks.length) };
    },
    'correctness',
    'control',
  );
}

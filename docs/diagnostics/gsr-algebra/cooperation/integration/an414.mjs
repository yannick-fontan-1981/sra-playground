import {
  family,
  inherit,
  predict,
  specialize,
  discriminate,
  revise,
  signature,
} from '../../../../../src/gsa/conditional-family.mjs';
import { windows, lifecycle, learnLifecycle } from '../../../../../src/gsa/event-windows.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
// The teacher evolves its own latent state without the window evaluator.
const step = (x, y, point = false) => ({ v: [x, y], point });
const input = (...events) => ({ anchor: true, bound: true, events });
function observe({ swap, turn, last, offset }, x) {
  let a = 0,
    b = 0;
  for (const e of x.events) {
    if (e.reset) {
      a = b = 0;
      continue;
    }
    if (e.point !== swap) continue;
    const [u, v] = e.v;
    if (last) {
      a = b = 0;
    }
    a += turn ? -v : u;
    b += turn ? u : v;
  }
  return [offset[0] + a, offset[1] + b];
}
const seed = read('AN397.json').seeds.constructed;
const stream = Array.from({ length: 40 }, (_, i) => {
  const a = hash(seed + i);
  return input(
    ...Array.from({ length: 1 + (i % 9) }, (_, k) =>
      step(
        (parseInt(a[k], 16) % 7) - 3,
        (parseInt(a[k + 10], 16) % 7) - 3,
        parseInt(a[k + 20], 16) % 2 === 0,
      ),
    ),
  );
});
const reference = { swap: false, turn: false, last: false, offset: [4, -7] };
const training = stream.slice(0, 12).map((x) => ({ ...x, actual: observe(reference, x) }));
const real = read('AN411.json').results[0].winner;
const sources = [
  { source: 0, ref: hash(real), rule: real },
  { source: 1, ref: hash(training), rule: windows(training)[0] },
];
assert.equal(signature(real), signature(sources[1].rule));
const g = family(sources),
  rules = inherit(g, 32);
const tasks = [];
const validation = [
  ...stream.slice(12),
  input(step(1, 0), step(-1, 0)),
  input(step(2, 0), { reset: true }, step(0, 1)),
];
for (const swap of [false, true])
  for (const turn of [false, true])
    for (const last of [false, true]) {
      const teacher = { swap, turn, last, offset: [-6, 9] };
      const base = input(step(0, 0));
      let options = specialize(rules, { ...base, actual: observe(teacher, base) });
      const scores = (r) => validation.filter((x) => equal(predict(r, x), observe(teacher, x))).length;
      const before = scores({ ...rules[0], offset: real.offset }),
        calibrated = scores(options[0]);
      const log = [];
      for (let i = 0; i < 4 && options.length > 1; i++) {
        const q = discriminate(options, stream.slice(0, 12));
        if (!q) break;
        const actual = observe(teacher, q.probe),
          remaining = revise(options, q.probe, actual);
        log.push({ probe: q.probe, actual, prior: options.length, worst: q.worst, left: remaining.length });
        options = remaining;
      }
      const selected = options[0];
      assert.ok(selected, JSON.stringify({ teacher, rules: rules.length, log }));
      tasks.push({
        swap,
        turn,
        last,
        before,
        calibrated,
        log,
        selected,
        remaining: options.length,
        after: scores(selected),
        n: validation.length,
      });
    }
const signals = ['frameChange', 'gap', 'newSubject'];
const cycles = [];
for (const cause of signals) {
  const sample = (i, k) => {
    const first = step(i + 1, -2);
    const last = step(1, i + 2);
    const events = [first, { ...last, [k]: true }];
    const a = k === cause ? [1, i + 2] : [i + 2, i];
    return { events, actual: a.map((z, j) => z + real.offset[j]) };
  };
  const data = signals.map((k) => sample(0, k));
  const choices = learnLifecycle(real, data, signals),
    rule = choices[0];
  const tests = signals.flatMap((k) => [1, 2, 5].map((i) => sample(i, k)));
  const exact = tests.filter((e) => equal(lifecycle(real, e.events, rule), e.actual)).length;
  const hidden = { v: null, point: false };
  const unknown = lifecycle(real, [hidden, step(1, 1)], rule);
  const recovered = lifecycle(real, [hidden, { ...step(1, 1), [cause]: true }], rule);
  assert.equal(exact, tests.length);
  assert.equal(unknown, null);
  assert.ok(recovered);
  cycles.push({ choices, exact, unknown, recovered });
}
publish('AN414.json', { cycles, sources, log: g.log, branches: rules.length, tasks });
console.log(
  'structural transfer',
  tasks.map((t) => [t.before, t.calibrated, t.after, t.log.length, t.remaining].join('/')).join(' '),
);

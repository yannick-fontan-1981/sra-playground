import { unpack, store } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { family, inherit, Review, signature, predict } from '../../../../../src/gsa/conditional-family.mjs';
import { Beliefs } from '../../../../../src/gsa/revisable-world.mjs';
import { decide } from '../../../../../src/gsa/applicability.mjs';
import assert from 'node:assert/strict';
const { sources, log, tasks } = read('AN414.json');
const graph = new Beliefs(log);
assert.deepEqual(graph.log, family(Array.from({ length: 10 }, () => sources).flat()).log);
const parent = signature(sources[0].rule);
const before = graph.explain('displacement');
assert.ok(before.valid);
const old = graph.log.length;
for (const [i, t] of tasks.entries()) {
  const child = graph.define('child/' + i, { parent, meaning: t.selected });
  const premises = [parent];
  for (const e of t.log) {
    const ref = hash([i, e.probe, e.actual]),
      obs = graph.define('probe/' + ref, { probe: e.probe, effect: e.actual });
    graph.justify('observation/' + ref, obs, [], ref);
    premises.push(obs);
  }
  graph.justify('specialize/' + i, child, premises);
}
const stable = graph.log.length;
for (const s of sources) graph.apply({ kind: 'suspend', id: 'induction/' + s.ref });
assert.equal(graph.explain('child/0').valid, false);
assert.equal(inherit(graph, 32).length, 0);
graph.apply({ kind: 'restore', id: 'induction/' + sources[0].ref });
assert.ok(graph.explain('child/0').valid);
const after = graph.version(stable);
assert.deepEqual(graph.version(old).explain('displacement'), before);
const reload = new Beliefs(JSON.parse(JSON.stringify(after.log)));
let replay = 0;
for (const [i, t] of [...tasks.entries(), ...tasks.entries()].reverse()) {
  const rule = reload.explain('child/' + i).meaning.meaning;
  for (const e of t.log) {
    assert.ok(equal(predict(rule, e.probe), e.actual));
    replay++;
  }
}
const { archive, pool } = unpack('AN430'),
  { model } = read('AN402.json');
const histories = [],
  resets = [];
const tally = () => ({ changes: 0, good: 0, bad: 0, mobileNet: 0, net: 0 });
const policies = { always: tally(), guard: tally(), review: tally(), both: tally(), passive: tally() };
const examples = {};
for (const g of archive.filter((g) => g.split !== 'development')) {
  let review = new Review();
  for (const batch of Map.groupBy(
    g.rows.filter((r) => r.candidates.length),
    (r) => r.i,
  ).values()) {
    const pending = [];
    for (const { actual, ...x } of batch) {
      const { chosen, H, R } = decide(model, x, pool);
      const { c, leaf } = chosen;
      const branch = hash([x.start, c.key, leaf.path ?? leaf.missing]);
      const active = review.permits(branch);
      const arms = { always: R, guard: H, review: active ? R : x.B, both: active ? H : x.B, passive: x.F };
      const gain = (v) => +equal(v, actual) - Number(equal(x.B, actual));
      for (const [k, v] of Object.entries(arms)) {
        const a = policies[k],
          n = gain(v);
        a.net += n;
        a.bad += +(n < 0);
        a.good += +(n > 0);
        a.changes += +!equal(v, x.B);
        if (moves(actual)) a.mobileNet += n;
      }
      const tag = equal(H, x.B)
        ? gain(R) > 0
          ? 'false refusal'
          : gain(R) < 0
            ? 'right refusal'
            : null
        : gain(R) > 0
          ? 'right transfer'
          : gain(R) < 0
            ? 'harm'
            : null;
      if (tag && !examples[tag])
        examples[tag] = { ref: x.ref, branch, law: c.key, local: x.B, transfer: R, actual, leaf };
      pending.push({ branch, origin: x.prefix, value: gain(R) });
    }
    // Correlated components are one experiment. Conflicting evidence vetoes.
    for (const [branch, a] of Map.groupBy(pending, (e) => e.branch)) {
      for (const [origin, items] of Map.groupBy(a, (e) => e.origin)) {
        const was = review.permits(branch),
          value = Math.min(...items.map((r) => r.value));
        review.record({ branch, origin, value });
        if (was && !review.permits(branch)) resets.push({ branch, origin });
      }
    }
    review = new Review(JSON.parse(JSON.stringify(review.log)));
  }
  histories.push(review.log);
}
const test = new Review();
const trajectory = [1, -1, 1, 1].map((value, i) => {
  for (let j = 0; j < 10; j++) test.record({ branch: 'a', origin: String(i), value });
  return test.permits('a');
});
assert.deepEqual(trajectory, [true, false, false, true]);
const digest = store('AN423', { log: after.log, histories });
publish('AN423.json', {
  digest,
  before,
  child: after.explain('child/0'),
  replay,
  policies,
  examples,
  resets,
  trajectory,
});
console.log(JSON.stringify(policies));
console.log(replay, resets.length, Object.keys(examples));

import { commands, worlds } from './an724-world.mjs';
import { repairs } from '../../../../../src/gsa/binding-repairs.mjs';
import { question } from '../../../../../src/gsa/partition-repairs.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
const terms = unpack('AN722').terms;
function trial(step, path) {
  const h = [];
  for (const r of path) {
    const t = step(h, r);
    h.push(t);
    if (t.effect === 'credit') break;
  }
  return h;
}
const names = ['same', 'shift', 'repeat'];
const results = [];
for (const split of ['old', 'fresh']) {
  const tasks = [];
  for (let seed = 0; seed < 96; seed++) {
    const w = worlds((split === 'old' ? 'AN724/v1/' : 'AN730/v1/') + seed);
    if (!w.different) continue;
    const events = commands
      .flatMap((a) => commands.flatMap((b) => commands.map((c) => trial(w.source, [a, b, c]))))
      .find((t) => t.at(-1).effect === 'credit');
    // Separate streams prevent learning from a sibling of the same seed.
    for (const variant of names) tasks.push({ seed, variant, events, step: w[variant] });
  }
  // Evaluate a single mixed stream without a regime label; reverse the order.
  const mixed = tasks.filter(
    (t) => names[parseInt(hash('order' + t.seed).slice(0, 6), 16) % 3] === t.variant,
  );
  for (const variant of [...names, 'forward', 'reverse']) {
    const stream =
      variant === 'forward'
        ? mixed
        : variant === 'reverse'
          ? mixed.toReversed()
          : tasks.filter((t) => t.variant === variant);
    const memory = new Map();
    for (const { seed, events, step } of stream) {
      const probes = commands.map((r) => step([], r));
      for (const mode of ['free', 'revise', 'partition', 'cumulative']) {
        const it =
          mode === 'partition' || mode === 'cumulative'
            ? question(events, probes, terms, mode === 'cumulative' ? memory : null)
            : repairs(events, probes, terms, mode);
        let outcome,
          attempts = 0;
        for (let p = it.next(); !p.done; p = it.next(outcome)) {
          assert.ok(++attempts <= 25);
          const h = trial(step, p.value.actions);
          outcome = { pass: h.at(-1).effect === 'credit' };
        }
        assert.ok(outcome?.pass);
        results.push({ split, seed, variant, mode, attempts });
      }
    }
  }
}
const stats = {};
for (const [label, rs] of Map.groupBy(results, (t) => [t.split, t.variant, t.mode].join('/'))) {
  const counts = [1, 6, 12, 25].map((n) => rs.filter((t) => t.attempts <= n).length);
  stats[label] = { counts, total: rs.reduce((s, t) => s + t.attempts, 0) };
}
for (const k of names)
  for (const mode of ['free', 'revise'])
    assert.deepEqual(stats['old/' + k + '/' + mode].counts, read('AN727.json').summary[k + '-' + mode]);
publish('AN730.json', { stats, results });
for (const k of [...names, 'forward', 'reverse'])
  console.log(
    k,
    ...['free', 'revise', 'partition', 'cumulative'].map((m) =>
      stats['fresh/' + k + '/' + m].counts.join('/'),
    ),
  );

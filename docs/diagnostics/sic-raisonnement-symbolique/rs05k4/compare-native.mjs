import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [root] = process.argv.slice(2);
const original = JSON.parse(readFileSync(new URL('../rs05k3/levels.json', import.meta.url)));
const load = (code, folder) => JSON.parse(readFileSync(join(root, folder, code + '-observe.json')));
const first = (ref, r) => {
  for (let i = 0; i < Math.max(ref.levels.length, r.levels.length); i++) {
    const a = ref.levels[i],
      b = r.levels[i];
    if (a?.trace !== b?.trace || a?.tickets !== b?.tickets) return i + 1;
  }
  return null;
};
const details = ({ revision, cap, workers, credit, levels, trace, tickets, reason, peakKiB, viability }) => ({
  revision,
  cap,
  workers,
  credit,
  levels,
  trace,
  tickets,
  reason,
  peakKiB,
  viability,
});
const records = [];
for (const baseline of original.records) {
  const { code } = baseline;
  const next = load(code, 'k4');
  assert.equal(next.mode, 'observe');
  assert.equal(next.viability.removed, false);
  const cut = ['SS10', 'SS11'].includes(code) ? load(code, 'k4-cut') : undefined;
  if (cut) {
    assert.equal(cut.viability.removed, true);
    assert.equal(cut.viability.audit.length, 0);
    assert.equal(cut.cap, next.cap);
  }
  for (const run of cut ? [cut, next] : [next]) {
    assert.equal(run.code, code);
    assert.equal(run.workers, 1);
    assert.equal(run.harness, baseline.harness);
    assert.equal(run.target, baseline.target);
    assert.ok(['target_levels_completed', 'level_action_budget'].includes(run.reason));
    assert.equal(run.levels.length, Math.min(run.target, run.credit + 1));
    for (const [i, l] of run.levels.entries()) {
      assert.equal(l.level, i + 1);
      assert.equal(l.won, i < run.credit);
      assert.ok(l.actions <= run.cap);
    }
    assert.equal(run.trace, run.levels.at(-1).trace);
    assert.equal(run.tickets, run.levels.at(-1).tickets);
  }
  const ref = cut ?? { ...baseline.observe, cap: baseline.cap, workers: 1 };
  assert.equal(ref.cap, next.cap);
  const gains = next.credit - ref.credit;
  const firstDifference = first(ref, next);
  const priorDifference = first(baseline.observe, ref);
  records.push({
    code,
    harness: baseline.harness,
    creditChange: gains,
    firstDifference,
    priorDifference,
    matchedControls: !!cut,
    reference: details(ref),
    candidate: details(next),
  });
}
console.log(JSON.stringify({ records }, null, 2));

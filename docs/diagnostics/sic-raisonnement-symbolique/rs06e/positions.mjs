import { searchCoverage } from '../../../../src/sic/inner-voice-information.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const rows = read('../rs06d/active.json')[0].experiment.scopes;
const followups = read('active.json')[0].experiment.comparisons.map((x) => x.coverage.worlds);
const sizes = [
  ...new Set([...followups, ...rows.filter((t) => t.strategy === 'access_smaller_group').map((t) => t.n)]),
].sort((a, b) => a - b);
const positions = (n) => Array.from({ length: n }, (_, i) => i + 1);
const sum = (ns) => ns.reduce((a, b) => a + b, 0);
// Enumerate outcomes for every possible winning member in a stable row ordering.
// This witness gets a balanced split for free after each navigation.
function cost(n, i) {
  if (n <= 2) return i;
  const cut = Math.floor(n / 2);
  return 2 + (i <= cut ? cost(cut, i) : cost(n - cut, i - cut));
}
// Independent oracle for the best coverage at a given deadline. Consider
// individual trials and all nonempty binary partitions. There is no further
// navigation charge after the initial setup in this optimistic comparator.
const memo = new Map();
function best(n, h) {
  if (!n || h <= 0) return 0;
  if (h >= n) return n;
  const key = n + ':' + h;
  if (memo.has(key)) return memo.get(key);
  let w = 1 + best(n - 1, h - 1);
  for (let a = 1; a <= n / 2 && w < n; a++) w = Math.max(w, best(a, h - 1) + best(n - a, h - 1));
  memo.set(key, w);
  return w;
}
const cases = sizes.map((n) => {
  const raw = positions(n),
    balanced = raw.map((i) => cost(n, i));
  const coverage = searchCoverage(n, 1, 2);
  const time = positions(Math.max(n, ...balanced));
  const ideal = time.map((t) => best(n, t - 1));
  const first = time.find((t) => ideal[t - 1] > t) ?? null;
  const total = time.reduce((a, t) => a + n - (t === 1 ? 0 : ideal[t - 2]), 0);
  assert.equal(first, coverage.firstDeficit);
  assert.equal(total, coverage.bound);
  assert.equal(
    time.find((t) => ideal[t - 1] === n),
    coverage.earliestFull,
  );
  assert.equal(sum(raw), coverage.direct);
  assert.equal(coverage.dominates, first === null && sum(raw) < total);
  for (let t of time) assert.ok(balanced.filter((k) => k <= t).length <= ideal[t - 1]);
  return {
    n,
    deadlines: time.length,
    firstDeficit: first,
    direct: sum(raw),
    bestLowerBound: total,
    staged: sum(balanced),
    worstStaged: Math.max(...balanced),
    earliestFull: coverage.earliestFull,
    earlier: raw.filter((i) => i < balanced[i - 1]).length,
    later: raw.filter((i) => i > balanced[i - 1]).length,
    dominates: coverage.dominates,
  };
});
const all = { cases, positions: sum(sizes), deadlines: sum(cases.map((t) => t.deadlines)) };
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(all, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(all, read('positions.json'));
console.log(all.positions, all.deadlines);
console.table(cases.slice(0, 5));

import { hash, load } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync } from 'node:fs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { readBranch, revisedMotion } from '../../../../../src/gsa/motion-inquiry.mjs';
import { distinguish, expected, GapTree, response } from '../../../../../src/gsa/knowledge-gaps.mjs';
import original from './AN312.json' with { type: 'json' };
import { blindInput, discoveryBranches, publicCommand } from './an313-input.mjs';

const prior = load('AN312-extra.json');
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
// Attribute loss of a public signature without guessing whether the object vanished.
function inspectLoss(plan, arm) {
  const t = new MotionTree(arm[0][0]);
  const ids = ['a', 'b', 'witness'].map((role) => [
    role,
    [...t.unique.values()].find((p) => same(p.bbox.slice(0, 2), plan[role])).id,
  ]);
  for (let i = 1; i < arm.length; i++) {
    t.forecast({ id: null });
    t.observe(arm[i][0]);
    const lost = ids.filter(([, id]) => t.censored.has(id)).map(([role, id]) => [role, t.censored.get(id)]);
    if (lost.length) return { step: i, lost };
  }
  throw Error('Missing tracking break');
}
const games = [];
for (const { code, plan, pairs, arms } of load('AN312-extra.gz')) {
  const {
    result: { control, probe, direct },
  } = original.cases.find((g) => g.code === code);
  const reverse = direct.unconditional !== 'refuted';
  const target = reverse ? 'a' : 'b';
  const old = prior.games.find((g) => g.code === code);
  const tree = new GapTree(),
    before = tree.snapshot(),
    records = [],
    exclusions = [];
  const verified = new Set();
  for (const [i, path] of pairs.entries()) {
    const ref = i + 2,
      arm = arms[ref];
    const skip = (reason) =>
      exclusions.push({ ref, reason, detail: reason === 'lost' ? inspectLoss(plan, arm) : undefined });
    if (
      arm.length !== 5 ||
      arm.some((p) => p[2] !== plan.level || p[3] !== arm[0][3] || p[4] !== 'NOT_FINISHED')
    ) {
      skip('interrupted');
      continue;
    }
    const input = blindInput(arm.slice(0, 4), [plan.perturb, ...path.map((id) => ({ id })), plan.drive]);
    const prefix = readBranch(plan, input.observations);
    if (prefix.state !== 'visible') {
      skip(prefix.state);
      continue;
    }
    const start = prefix.trace.at(-1);
    const law = revisedMotion(plan, control, probe, reverse, start);
    const prediction = {
      ref,
      command: publicCommand(plan.drive),
      frame: hash(input.observations.at(-1)),
      history: hash(input),
      at: start[target],
      predicted: law.predicted,
    };
    const end = readBranch(
      plan,
      arm.map((p) => p[0]),
    );
    if (end.state !== 'visible') {
      skip(end.state);
      continue;
    }
    if (!same(law.required, reverse ? end.db : end.da)) {
      skip('unmatched driver');
      continue;
    }
    const actual = end.trace.at(-1)[target],
      hit = same(law.predicted, actual);
    const previous = old.cases.find((c) => same(c.path, path));
    assert.deepEqual(previous.actual, actual);
    assert.deepEqual(previous.law, law);
    assert.equal(previous.metrics.law, hit);
    verified.add(previous);
    records.push({ ...prediction, actual, hit });
  }
  assert.equal(verified.size, old.cases.length);
  for (const { reason } of exclusions)
    assert.equal(exclusions.filter((e) => e.reason === reason).length, old.counts[reason]);
  // One successful control with the same predicted response. Prefer a shared
  // penultimate branch, then the smallest receipt index. Never fit on these pairs.
  const seen = new Set(),
    pairsFound = [],
    misses = records.filter((r) => !r.hit);
  for (const miss of misses) {
    const candidates = records.filter((r) => r.hit && same(expected(r), expected(miss)));
    const control = candidates.find((r) => pairs[r.ref - 2][0] === pairs[miss.ref - 2][0]) ?? candidates[0];
    if (!control) continue;
    const kind = distinguish(control, miss);
    if (!seen.has(miss.frame)) tree.open(kind, 'target', control, miss, 'driver');
    seen.add(miss.frame);
    pairsFound.push([control.ref, miss.ref, kind]);
  }
  const distinct = (rows) => new Set(rows.map((r) => r.frame)).size;
  const summary = {
    matched: records.length,
    excluded: exclusions.length,
    misses: misses.length,
    distinctFrames: distinct(records),
    errorFrames: distinct(misses),
    responses: [...new Set(misses.map((r) => JSON.stringify(response(r))))],
    paired: pairsFound.length,
    questions: tree.seen.size,
  };
  console.log(code, JSON.stringify(summary));
  games.push({ code, summary, records, exclusions, pairsFound, before, after: tree.snapshot() });
}
assert.equal(
  games.reduce((n, g) => n + g.summary.misses, 0),
  10,
);
const result = JSON.stringify({ blindPrefixes: [...discoveryBranches()].length, games }) + '\n';
const file = new URL('AN314.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(file, result);
assert.equal(hash(readFileSync(file, 'utf8')), hash(result));

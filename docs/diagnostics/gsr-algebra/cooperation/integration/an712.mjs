import assert from 'node:assert/strict';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { induce, grade } from '../../../../../src/gsa/learned-progress.mjs';
const rows = [];
for (let i = 0; i < 3; i++) {
  const paths = unpack('AN710-' + i),
    edits = unpack('AN698-' + i);
  for (const [j, g] of paths.entries()) {
    const { fold, steps } = g;
    assert.equal(edits[j].split, 'development');
    assert.equal(edits[j].fold, fold);
    for (const t of steps) rows.push({ ...t, fold });
    for (const t of edits[j].examples)
      if (t.method !== 'reference') rows.push({ ...t, label: t.pass ? 'win' : 'failed', fold });
  }
}
const folds = [...new Set(rows.map((r) => r.fold))];
const scores = [];
for (const [depth, wide] of [
  [0, false],
  [2, false],
  [4, true],
  [7, true],
]) {
  const byFold = folds.map((f) => ({
    f,
    ...grade(
      induce(
        rows.filter((r) => r.fold !== f),
        depth,
        wide,
      ),
      rows.filter((r) => r.fold === f),
    ),
  }));
  const sum = (k) => byFold.reduce((s, t) => s + t[k], 0);
  scores.push({
    depth,
    wide,
    macro: sum('loss') / folds.length,
    tp: sum('tp'),
    fp: sum('fp'),
    fn: sum('fn'),
    n: sum('n'),
    byFold,
  });
}
const best = scores.reduce((a, b) => (a.macro <= b.macro ? a : b));
const library = Object.fromEntries(
  [null, ...folds].map((f) => [
    String(f),
    induce(
      rows.filter((r) => r.fold !== f),
      best.depth,
      best.wide,
    ),
  ]),
);
publish('AN712.json', { digest: store('AN712', library), folds, depth: best.depth, scores });
console.log(scores.map((s) => [s.depth, s.macro, s.tp, s.fp, s.fn, s.n]));

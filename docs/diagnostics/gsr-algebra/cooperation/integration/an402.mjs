import { training, induce, inspect } from '../../../../../src/gsa/applicability.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const full = unpack('AN399'),
  panels = unpack('AN400');
const folds = read('AN397.json').partitions.development;
const t = training(
  full.archive.filter((g) => folds.includes(g.fold)),
  full.pool,
);
const cross = [0, 1].map((i) => {
  const train = panels.archive.filter((g) => folds.indexOf(g.fold) % 2 !== i);
  assert.ok(train.every((g) => folds.includes(g.fold)));
  return induce(training(train, panels.pool));
});
const model = induce(t);
const pos = t.filter((e) => e.y === 1),
  neg = t.filter((e) => e.y === 2);
const pairs = [];
for (const a of pos) {
  let best;
  for (const b of neg) {
    if (a.key !== b.key || b.ref === a.ref) continue;
    const delta = Object.keys(a.t).filter((k) => a.t[k] !== b.t[k]);
    if (!best || best.delta.length > delta.length) best = { win: a.ref, loss: b.ref, key: a.key, delta };
  }
  if (best) pairs.push(best);
}
const paths = new Map();
for (const e of t) {
  const q = inspect(model.tree, e.t);
  if (q.missing || !q.witness) continue;
  const key = JSON.stringify(q.path);
  if (paths.has(key)) continue;
  const matches = (v) => q.path.every(([k, b]) => v.t[k] === b);
  const rival = pos.find((v) => !matches(v) && q.path.some(([k, b]) => v.t[k] === !b));
  const bad = t.find((v) => matches(v) && !(v.y & 1));
  const example = t.find((v) => matches(v) && v.y === 1);
  const masked = { ...example.t, [q.path.at(-1)?.[0]]: null };
  paths.set(key, {
    q,
    againstNecessity: rival?.ref,
    againstSufficiency: bad?.ref,
    missing: inspect(model.tree, masked).missing,
    equivalentOnSample: q.path.map(([k]) =>
      Object.keys(e.t).filter((h) => h !== k && t.every((v) => v.t[h] === v.t[k])),
    ),
  });
}
publish('AN402.json', {
  model,
  cross,
  distinct: new Set(t.map((e) => e.ref)).size,
  variants: t.length,
  pairs,
  paths: [...paths.values()],
});
console.log(
  t.length,
  pairs.length,
  model.features,
  model.probes,
  model.interrupted,
  cross.map((m) => m.interrupted),
);
for (const { q } of paths.values())
  if (q.use) console.log(JSON.stringify(q.path), q.n, q.gain, q.support, q.opposition);

import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { chooseDifference } from '../../../../../src/gsa/contrast-transfer.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const { games, campaigns } = read('AN456.json'),
  dev = read('AN445.json').partitions.development;
const { model } = read('AN448.json'),
  { removed } = unpack('AN448'),
  dataset = unpack('AN455-pairs');
const result = [];
for (const c of campaigns) {
  const old = read((c.name === 'AN445' ? 'AN454' : 'AN455') + '-transfer.json');
  for (const k of ['B', 'L', 'border'])
    for (const cohort of ['total', 'reserved'])
      for (const key of ['total', 'mobile']) assert.equal(old[cohort].arms[k][key], c[cohort].arms[k][key]);
  const groups = new Map(),
    review = [],
    events = new Set();
  for (const g of dataset.filter((g) => g.name === c.name && g.split !== 'development')) {
    for (const { actual, ...r } of g.rows) {
      const p = chooseDifference(r, model);
      if (!p.chosen) continue;
      const delta = Number(equal(p.S, actual)) - Number(equal(p.E, actual));
      const key = JSON.stringify(p.chosen.path);
      if (!groups.has(key)) groups.set(key, { path: p.chosen.path, good: 0, bad: 0, neutral: 0 });
      const a = groups.get(key);
      a[delta > 0 ? 'good' : delta < 0 ? 'bad' : 'neutral']++;
      if (!delta || events.has(r.prefix)) continue;
      events.add(r.prefix);
      const changes = [];
      for (const [i, tree] of removed.entries()) {
        const alt = chooseDifference(r, tree);
        if (!equal(alt.S, p.S)) changes.push({ fold: dev[i], without: alt.S });
      }
      review.push({
        code: g.code,
        level: r.level,
        gesture: r.i + 1,
        from: p.chosen.i + 1,
        ref: r.ref,
        prefix: r.prefix,
        path: p.chosen.path,
        L: r.L,
        S: p.S,
        actual,
        delta,
        changes,
      });
    }
  }
  result.push({
    name: c.name,
    paths: [...groups.values()],
    review,
    comparison: old.reserved.arms.Y,
    legacy: old.reserved.arms.C,
    losses: games
      .filter((g) => g.name === c.name && g.delta.L.net < 0)
      .map((g) => [g.code, g.fold, g.delta.L.net]),
  });
  console.log(
    c.name,
    [...groups.values()].map((g) => [g.good, g.bad, g.neutral].join('/')),
    review.length,
  );
}
publish('AN450.json', {
  result,
  observed: new Set(games.filter((g) => g.transfers).map((g) => g.code)).size,
});

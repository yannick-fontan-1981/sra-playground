// Freeze by family before extracting any error or fitting a predictor.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { replays } from './an289-receipts.mjs';

const file = (name) => new URL(name, import.meta.url);
const hash = (data) => createHash('sha256').update(data).digest('hex');
const games = [];
const folds = new Set(),
  known = new Set();
for await (const { code, fold, packets, effects } of replays()) {
  folds.add(fold);
  if (['DIM2', 'SKBN', 'SS18'].includes(code)) known.add(fold);
  // Each interval [start,end) indexes valid actions. Record every boundary separately.
  const episodes = [],
    excluded = [];
  let start = 0;
  for (let i = 0; i < effects.length; i++) {
    const a = packets[i],
      b = packets[i + 1];
    const reason = a[2] !== b[2] ? 'level' : a[3] !== b[3] ? 'credit' : b[4] !== 'NOT_FINISHED' ? b[4] : null;
    if (reason === null) continue;
    if (start < i) episodes.push([start, i, a[2]]);
    excluded.push([i, reason]);
    start = i + 1;
  }
  if (start < effects.length) episodes.push([start, effects.length, packets[start][2]]);
  assert.equal(episodes.reduce((n, [a, b]) => n + b - a, 0) + excluded.length, effects.length);
  games.push({
    code,
    fold,
    steps: effects.length,
    episodes,
    excluded,
    digest: hash(JSON.stringify([packets, effects.map((e) => e[1])])),
  });
}
assert.equal(folds.size, 80);
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const key = (f) => hash('AN313/v1/' + f);
const order = [...folds].sort(
  (a, b) => Number(known.has(b)) - Number(known.has(a)) || (key(a) < key(b) ? -1 : 1),
);
const partitions = {
  development: order.slice(0, 48),
  validation: order.slice(48, 64),
  confirmation: order.slice(64),
};
for (const g of games) g.split = Object.keys(partitions).find((k) => partitions[k].includes(g.fold));
const frozen = {
  version: 1,
  partitions,
  sources: Object.fromEntries(
    ['AN289-percepts.br', 'AN297-episodes.gz', 'AN312-extra.gz', 'AN312-extra.json'].map((n) => [
      n,
      hash(readFileSync(file(n))),
    ]),
  ),
  budget: {
    passes: 1,
    history: 3,
    comparisonsPerKey: 1,
    additionalActions: 0,
    induction: false,
    expressionsPerTarget: 4096,
    maxDepth: 4,
  },
  controls: {
    native: ['still', 'inertia', 'individual', 'boundary', 'joint'],
    extensions: ['still', 'always', 'command', 'AN312'],
    nextInduction: ['permuted relations'],
  },
  games,
};
const bytes = JSON.stringify(frozen) + '\n';
if (process.argv.includes('--freeze')) writeFileSync(file('AN313.json'), bytes, { flag: 'wx' });
assert.equal(hash(readFileSync(file('AN313.json'))), hash(bytes));
console.log(
  'AN313',
  hash(bytes),
  Object.fromEntries(Object.keys(partitions).map((k) => [k, games.filter((g) => g.split === k).length])),
);

import assert from 'node:assert/strict';
import { PLAYGROUND_GAMES } from '../../../../../src/games/playground-catalog.ts';
import { start, games } from './an469-native.mjs';
import { publish, read } from './an316-io.mjs';
import { store } from './an352-io.mjs';
import { investigate } from './an704-native.mjs';
import { learner } from '../../../../../src/gsa/revise-search.mjs';
const alt = process.argv.includes('--replicate'),
  shard = Number(process.argv.find((t) => t.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const catalog = PLAYGROUND_GAMES;
const existing = new Map(games.map((t) => [t.code, t]));
const rows = catalog
  .map((t) => {
    if (existing.has(t.code)) return existing.get(t.code);
    const peers = catalog.filter((g) => g.family === t.family || g.sourcePath === t.sourcePath);
    const ids = new Set(peers.filter((g) => existing.has(g.code)).map((g) => existing.get(g.code).fold));
    assert.equal(ids.size, 1);
    return { code: t.code, fold: [...ids][0], split: 'additional' };
  })
  .sort((a, b) => a.code.localeCompare(b.code));
assert.equal(new Set(rows.map((t) => t.code)).size, 138);
assert.ok(games.every((t) => rows.some((r) => r.code === t.code)));
const library = read('AN729.json').library;
const results = [];
for (const [i, { code, fold, split }] of rows.entries()) {
  if (i % 3 !== shard) continue;
  const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
  const arms = {};
  for (const mode of ['base', 'frozen', 'revise', 'localRevision']) {
    const log = [];
    const control = mode === 'base' ? {} : { factory: learner(library, mode, log) };
    const r = await investigate(s, [], fold, 'transfer', 24, [], control);
    assert.ok(r.calls <= 24 && r.checks.every((t) => !t.recovered?.includes(fold)));
    if (mode !== 'base') assert.equal(log.length, r.checks.length);
    arms[mode] = { ...r, log };
  }
  results.push({ code, fold, split, root: s.root, arms });
}
const name = 'AN731' + (alt ? '-alt-' : '-') + shard;
publish(name + '.json', { digest: store(name, results), games: results.length });
console.log(
  name,
  results.length,
  ...Object.keys(results[0].arms).map((k) => [k, results.filter((t) => t.arms[k].pass).length].join('=')),
);

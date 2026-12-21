// Read-only audit of I16b. This diagnostic is not imported by the player.
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import { audit } from './i2-review.mjs';
import lib from './i3-bindings.json' with { type: 'json' };
import prior from './I3B-native.json' with { type: 'json' };
import catalog from './catalog.json' with { type: 'json' };
import baseline from './I16b.json' with { type: 'json' };
const [root, out] = process.argv.slice(2);
const files = readdirSync(root, { recursive: true });
const families = new Map(),
  inverse = new Map(
    lib.map(([id, name, , , , , module, method]) => [id, { id, name, module, method, families: new Set() }]),
  );
const counts = (t, k, n = 1) => (t[k] = (t[k] ?? 0) + n);
function method(id) {
  if (!families.has(id))
    families.set(id, {
      id,
      games: new Set(),
      actions: 0,
      credits: 0,
      alone: 0,
      dominant: 0,
      stages: {},
      kernels: {},
    });
  return families.get(id);
}
for (const id of Object.keys(prior.families)) method(id);
let wins = 0;
const gaps = [];
for (const game of catalog) {
  const read = (arm) =>
    load(
      join(root, files.find((f) => f.endsWith(game.code + '.' + arm + '.json')).slice(0, -5)),
      game,
      arm,
      true,
      undefined,
      baseline.source,
      arm === 'base',
    );
  const run = read('active'),
    solo = read('base');
  audit(run, true);
  let owners = {},
    level = 0;
  for (const [kind, item, info] of run.events) {
    if (kind === 'level') {
      level = item;
      owners = {};
    }
    if (kind !== 'revision') continue;
    const f = method(item.family);
    f.actions++;
    f.games.add(game.code);
    counts(owners, item.family);
    for (const [stage, ok] of info.stages)
      if (ok) {
        assert(inverse.has(stage));
        inverse.get(stage).families.add(f.id);
        counts(f.stages, stage);
      }
    for (const [op, n] of Object.entries(info.calls)) counts(f.kernels, op, n);
    if (item.effect === 'credit') {
      wins++;
      f.credits++;
      const order = Object.keys(owners).sort((a, b) => owners[b] - owners[a]);
      if (order.length === 1) f.alone++;
      if (order.length === 1 || owners[order[0]] > owners[order[1]]) method(order[0]).dominant++;
      if (level > solo.r.levels) gaps.push({ game: game.code, level, owners, terminal: f.id });
    }
  }
}
assert.equal(inverse.size, 443);
assert.equal(wins, baseline.summary.active.won);
const methods = [...families.values()]
  .sort((a, b) => b.alone - a.alone || b.actions - a.actions)
  .map((f) => ({ ...f, games: [...f.games] }));
const capabilities = [...inverse.values()].map((c) => ({ ...c, families: [...c.families].sort() }));
const summary = {
  wins,
  gaps: gaps.length,
  methods: methods.length,
  observed: methods.filter((f) => f.actions).length,
  alone: methods.reduce((t, f) => t + f.alone, 0),
  capabilities: capabilities.length,
  linked: capabilities.filter((c) => c.families.length).length,
};
console.log(summary);
writeFileSync(
  out,
  JSON.stringify({ source: baseline.source, summary, methods, capabilities, gaps }, null, 2) + '\n',
);

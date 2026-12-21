// Cross-check standalone outcomes and measure the decision-only ablation.
// Usage: node i16-contrast.mjs raw-I16 raw-I16b raw-without output.json
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load, compare } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import first from './I16.json' with { type: 'json' };
import final from './I16b.json' with { type: 'json' };
const [a, b, c, out] = process.argv.slice(2);
function from(path, sha) {
  const files = readdirSync(path, { recursive: true });
  return (game) => {
    const f = files.find((x) => x.endsWith(game.code + '.base.json'));
    assert(f, game.code);
    return load(join(path, f.slice(0, -5)), game, 'base', true, undefined, sha, true);
  };
}
const old = from(a, first.source),
  current = from(b, final.source),
  without = from(c, final.source);
const data = [];
for (const game of catalog) {
  const p = old(game),
    q = current(game),
    d = compare(p, q);
  assert(!d.action && !d.observation && !d.opening, game.code);
  const rows = final.games.find((g) => g.code === game.code).solo;
  if (!rows.methods.slice(0, rows.won).some((t) => t.contrast)) continue;
  const z = without(game);
  assert(!z.events.some(([k, x]) => k === 'pilot' && x.strategy === 'contrast'));
  const diff = compare(q, z),
    i = diff.action - 1;
  assert.deepEqual(q.starts[0], z.starts[0]);
  assert(i >= 0 && q.effects[i][4] === z.effects[i][4] && diff.observation >= diff.action);
  assert.equal(q.events.filter((e) => e[0] === 'pilot')[i][1].strategy, 'contrast');
  data.push({
    game: game.code,
    firstChange: diff.action,
    withVote: q.r.levels,
    noVote: z.r.levels,
    stepsWith: q.r.levelStats.map((l) => l.actions),
    stepsWithout: z.r.levelStats.map((l) => l.actions),
  });
}
console.log(data);
writeFileSync(out, JSON.stringify({ repeated: catalog.length, data }, null, 2) + '\n');

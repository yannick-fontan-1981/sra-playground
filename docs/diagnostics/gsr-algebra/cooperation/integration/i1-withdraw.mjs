// Schedule one withdrawal per observed game and issuing family. No change to SIC.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { isDeepStrictEqual as same } from 'node:util';
import catalog from './catalog.json' with { type: 'json' };
import { budgetList, deliveryBudgets } from '../../../../../scripts/sic-active-receipts.mjs';
import { load } from './i1-review.mjs';

export function schedule(root, prior = []) {
  const tasks = [];
  const files = readdirSync(root, { recursive: true });
  const done = new Set(prior.flatMap((b) => b.games.map((g) => g.code)));
  for (const game of catalog) {
    const { code, levels } = game;
    if (done.has(code)) continue;
    const controls = !same(budgetList(code, levels), deliveryBudgets(code, levels));
    const path = files.find(
      (f) => f.endsWith(code + '.meter.json') && f.includes('i1-meter-' + code) === controls,
    );
    if (!path) continue;
    const { r, effects } = load(join(root, path.slice(0, -5)), game, 'meter', controls);
    const families = [...new Set(effects.map((e) => e[3]))].sort();
    if (!families.length) continue;
    const elapsed = r.levelStats.reduce((s, l) => s + l.ms, 0);
    for (const f of families) tasks.push({ code, families: [f], weight: Math.max(90000, elapsed) + 5000 });
  }
  const batches = Array.from({ length: Math.min(tasks.length > 100 ? 40 : 28, Math.ceil(tasks.length / 3)) }, (_, id) => ({
    id,
    weight: 0,
    games: [],
  }));
  for (const { code, families, weight } of tasks.sort((a, b) => b.weight - a.weight)) {
    const b = batches.reduce((a, b) => (a.weight <= b.weight ? a : b));
    b.weight += weight;
    b.games.push({ code, families });
  }
  return batches;
}
if (import.meta.main) {
  const [root, out, ...older] = process.argv.slice(2);
  const batches = schedule(
    root,
    older.flatMap((p) => JSON.parse(readFileSync(p))),
  );
  const games = batches.flatMap((b) => b.games);
  assert(games.length);
  console.log({
    games: new Set(games.map((g) => g.code)).size,
    withdrawals: games.flatMap((g) => g.families).length,
    peakMinutes: batches[0].weight / 60000,
  });
  writeFileSync(out, JSON.stringify(batches) + '\n');
}

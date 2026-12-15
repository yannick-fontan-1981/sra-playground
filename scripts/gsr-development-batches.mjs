// Produce a disjoint matrix of missing protected games at one frozen SHA.
// Pack the longest observed runs first. Every worker remains chronological.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { registry, deliveryReferences, openReceipt, signature } from './sic-active-receipts.mjs';
import { protectedGames } from './gsr-development.mjs';
const codes = [...new Set([...protectedGames, 'PRSM'])];
const absent = codes.filter((c) => !openReceipt(c, signature(c)));
const sizes = absent
  .map((code) => {
    const old = JSON.parse(gunzipSync(readFileSync(registry + '/' + code + '.json.gz'))).run;
    const ms = old.levelStats.reduce((sum, l) => sum + (l.ms || 0), 0);
    return { code, cost: ms || old.actions * 500 };
  })
  .sort((a, b) => b.cost - a.cost);
const groups = Array.from({ length: Math.min(20, sizes.length) }, (_, i) => ({
  label: 'lot-' + (i + 1),
  games: [],
  total: 0,
}));
for (const { code, cost } of sizes) {
  const item = groups.reduce((a, b) => (a.total <= b.total ? a : b));
  item.total += cost;
  item.games.push({ code, reference: deliveryReferences(code) });
}
console.log(JSON.stringify({ include: groups }));

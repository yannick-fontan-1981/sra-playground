// Freeze out-of-family credit counts. No future action or grid is an input feature.
import { active, origins, digest } from './i4-memory.mjs';
import { open, pin } from './i5-transfer.mjs';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [root, out, manifest] = process.argv.slice(2);
const groups = [...new Set(Object.values(origins).map((x) => x.family))].sort();
const index = Object.fromEntries(Object.entries(origins).map(([k, v]) => [k, groups.indexOf(v.family)]));
const cells = groups.map(() => Array.from({ length: 4 }, () => [0, 0]));
const receipts = [];
for (const load of active(root, pin)) {
  const run = load(),
    code = run.meta.code;
  const es = run.events.filter((x) => x[0] === 'revision').map((x) => x[1]);
  const seen = new Set(),
    edges = new Set();
  const frame = (x) => x.split(':frame:')[1];
  let opportunities = 0;
  for (const [i, x] of es.entries()) {
    const s = frame(x.source),
      edge = s + '/' + x.input;
    if (seen.has(s) && x.index === 0 && !x.input.includes(':')) {
      const type = 2 * Number(edges.has(edge)) + Number(x.effect !== 'still');
      const bucket = cells[index[code]][type];
      // A truncated trial without credit counts as no observed credit under budget.
      bucket[1]++;
      opportunities++;
      for (const y of es.slice(i, i + 8)) {
        if (y.effect === 'credit') {
          bucket[0]++;
          break;
        }
        if (y.revision === 'boundary') break;
      }
    }
    seen.add(s);
    edges.add(edge);
    if (x.revision === 'boundary') {
      seen.clear();
      edges.clear();
    }
  }
  receipts.push({ code, opportunities, trace: run.meta.hashes[2] });
}
const loadFor = open(),
  tables = [];
for (const [i, family] of groups.entries()) {
  const code = Object.keys(index).find((k) => index[k] === i);
  const { predict, excluded } = loadFor(code);
  const policy = {};
  for (const control of ['still', 'change'])
    for (const context of ['absent', 'support', 'challenge'])
      for (const sequence of ['absent', 'support', 'challenge']) {
        if (context !== 'challenge' && sequence !== 'challenge') continue;
        const challenger = control === 'still' ? 'change' : 'still';
        const answer = predict({
          control,
          challenger,
          local: control,
          facts: { expected: control, context, sequence },
        });
        if (answer.decision === 'prefer') {
          assert(answer.groups >= 2);
          policy[[control, context, sequence].join('/')] = [answer.guesses.transfer, answer.groups];
        }
      }
  const rates = cells[i].map((_, j) => {
    const peers = cells
      .filter((_, k) => i !== k)
      .map((b) => b[j])
      .filter(([, n]) => n);
    return [peers.reduce((n, b) => n + b[0], 0), peers.reduce((n, b) => n + b[1], 0), peers.length];
  });
  tables.push({ policy, rates, excluded });
}
const model = { horizon: 8, tables };
const receipt = { pin, index, groups, cells, receipts, checksum: digest(model) };
writeFileSync(out, JSON.stringify(model) + '\n');
writeFileSync(manifest, JSON.stringify(receipt, null, 2) + '\n');
console.log({
  groups: groups.length,
  distinct: new Set(tables.map((t) => JSON.stringify(t))).size,
  examples: receipts.reduce((n, r) => n + r.opportunities, 0),
  first: tables[0],
});

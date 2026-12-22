import { start, digest, step } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
// Change the preparation alone. Both preparations must reproduce the
// same public state at the same depth. Retest all branches on a detected
// opening and a prespecified contrast otherwise.
const records = [];
for (const g of unpack('AN505')) {
  const [a, b] = g.blocks;
  if (a.origin.digest !== b.origin.digest) continue;
  const alternatives = a.results.flatMap((e, i) => (e.digest === a.origin.digest && i !== b.lead ? [i] : []));
  if (!alternatives.length) continue;
  const lead = alternatives.at(-1);
  const opens = [];
  for (let i = 0; i < g.commands.length; i++)
    for (let k = i + 1; k < g.commands.length; k++) {
      if (a.results[i].digest === a.results[k].digest && b.results[i].digest !== b.results[k].digest)
        opens.push([i, k]);
    }
  const s = await start(g.code, 1);
  assert.deepEqual(s.commands, g.commands);
  const probe = opens.length ? g.commands.map((_, i) => i) : [0, g.commands.length - 1];
  const arms = [];
  for (const p of opens.length ? [...alternatives, b.lead] : [lead]) {
    const outcomes = {};
    for (const i of probe) {
      const { d, end } = await s.run(g.commands[p]);
      assert.equal(digest(end), a.origin.digest);
      const final = await step(d, g.commands[i]);
      outcomes[i] = digest(final);
    }
    arms.push({
      p,
      outcomes,
      changed: probe.filter((i) => outcomes[i] !== b.results[i].digest),
      retained: opens.filter(([i, k]) => outcomes[i] !== outcomes[k]).length,
    });
  }
  records.push({ code: g.code, fold: g.fold, split: g.split, lead: b.lead, probe, opens, arms });
}
const stats = {
  games: records.length,
  pairs: records.reduce((n, t) => n + t.probe.length * t.arms.length, 0),
  changed: records.filter((t) => t.arms.some((a) => a.changed.length)).map((t) => t.code),
  windows: records
    .filter((t) => t.opens.length)
    .map((t) => [t.code, t.opens.length, t.arms.map((a) => a.retained)]),
};
publish('AN511.json', { stats, records });
console.log(JSON.stringify(stats));

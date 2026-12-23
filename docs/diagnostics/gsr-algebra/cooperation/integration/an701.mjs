import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { examine, admits } from '../../../../../src/gsa/goal-conditions.mjs';
const rows = [0, 1, 2].flatMap((i) => unpack('AN698-' + i));
const count = (a, f) => a.filter(f).length,
  sum = (a, f) => a.reduce((s, t) => s + f(t), 0);
const all = rows.flatMap((g) => g.examples),
  library = rows.map(examine);
const methods = {};
for (const method of ['reference', 'remove', 'replace', 'swap', 'pair']) {
  const entries = all.filter((e) => e.method === method);
  methods[method] = { pass: count(entries, (e) => e.pass), fail: count(entries, (e) => !e.pass) };
}
for (const [i, t] of library.entries()) {
  const examples = rows[i].examples;
  assert.equal(rows[i].split, 'development');
  for (const e of examples.filter((e) => e.pass)) assert.ok(admits(t.kept, e));
  for (const f of t.proposed) assert.ok(f.witnesses.length);
}
const held = library.filter((t) => t.proposed.length).flatMap((t) => t.checked);
const totals = {
  programs: rows.length,
  games: new Set(rows.map((t) => t.idx)).size,
  calls: sum(rows, (t) => t.calls),
  interrupted: sum(rows, (t) => t.interrupted),
  methods,
  proposed: count(library, (t) => t.proposed.length),
  literals: sum(library, (t) => t.proposed.length),
  refuted: sum(library, (t) => t.refuted.length),
  certified: count(library, (t) => t.certified),
  families: new Set(library.filter((t) => t.certified).map((t) => t.fold)).size,
  held: {
    wins: count(held, (t) => t.pass),
    missed: count(held, (t) => t.pass && !t.admitted),
    failures: count(held, (t) => !t.pass),
    denied: count(held, (t) => !t.pass && !t.admitted),
  },
};
publish('AN701.json', { totals, library });
console.log(JSON.stringify(totals));

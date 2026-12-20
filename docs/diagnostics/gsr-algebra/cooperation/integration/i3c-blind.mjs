// Do not promote semantic aliases when only the common operation was observed.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { routing } from '../../../../../src/sic/gsa-catalog.mjs';
const [folder, out = join(import.meta.dirname, 'I3C-blind.json')] = process.argv.slice(2);
const files = readdirSync(folder).sort();
const read = (x) => readFileSync(join(folder, x));
const lab = (x) => readFileSync(join(import.meta.dirname, x));
const receipt = JSON.parse(lab('I3C-library.json'));
const judges = files.filter((f) => f.endsWith('.pass'));
assert.equal(files.filter((f) => f.endsWith('.fail')).length, 0);
assert.equal(judges.length, receipt.summary.judges);
assert.equal(createHash('sha256').update(read('library.mjs')).digest('hex'), receipt.sha256);
const rows = {};
for (const name of files.filter((f) => f.endsWith('.blind'))) {
  assert(judges.includes(name.slice(0, -6) + '.pass'));
  for (const line of read(name).toString().trim().split('\n')) {
    const { method, witness, fingerprint } = JSON.parse(line);
    assert(/^[89a-f][0-9a-f]{63}$/.test(fingerprint));
    const ids = routing.queries.filter((q) => q.method === method).map((q) => q.id);
    assert(ids.length);
    const r = (rows[method] ??= {
      ids,
      witness,
      example: fingerprint,
      judge: name.slice(0, -6),
      seen: new Set(),
    });
    r.seen.add(fingerprint);
  }
}
const results = Object.fromEntries(
  Object.entries(rows).map(([key, { seen, ...x }]) => [key, { ...x, distinct: seen.size }]),
);
const summary = {
  judges: judges.length,
  methods: Object.keys(rows).length,
  distinct: Object.values(results).reduce((n, r) => n + r.distinct, 0),
};
console.log(summary);
writeFileSync(out, JSON.stringify({ summary, results }, null, 2) + '\n');

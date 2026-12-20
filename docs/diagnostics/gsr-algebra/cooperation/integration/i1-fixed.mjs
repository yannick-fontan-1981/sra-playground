// Non-scoring fixed-length control after a clock stopped before the requested intervention.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { withdrawal } from './i1-effects.mjs';
const [root, out, remove] = process.argv.slice(2);
const read = (name) => readFileSync(join(root, name), 'utf8');
const lines = (name) => read(name).trim().split('\n').map(JSON.parse);
const [source, label, arm] = JSON.parse(read('info'));
const proof = JSON.parse(gunzipSync(readFileSync(join(import.meta.dirname, 'I1-horizon.json.gz')))).find(
  (p) => p.label === label,
);
assert(proof && arm === 'meter');
const base = proof.meter;
const r = JSON.parse(read('run')),
  events = lines('run.' + r.code + '.meter.events');
const effects = events.filter((e) => e[0] === 'effect'),
  starts = events.filter((e) => e[0] === 'level');
assert.equal(source, JSON.parse(readFileSync(join(import.meta.dirname, 'I1-native.json'))).source);
assert.equal(r.code, proof.code);
assert.equal(r.mode, 'sic');
assert.equal(r.parallelWorkers, 1);
assert.equal(r.actions, r.authority);
assert.equal(effects.length, r.actions);
assert(r.actions <= base.r.actions);
const meta = (x) => ({ code: x.code, budgets: x.levelStats.map((l) => l.budget) });
const alt = { r, events, effects, starts, meta: meta(r), rows: lines('run.' + r.code + '.meter') };
const t = withdrawal({ ...base, meta: meta(base.r) }, alt, remove);
assert.deepEqual(t.issues, []);
assert(t.firstOffer && t.firstOffer <= t.selected);
assert(alt.rows.flatMap((x) => x.proposals).some((x) => x.family === remove && x.withdrawn));
writeFileSync(out + '.json', JSON.stringify({ ...t, source, label, diagnostic: true }, null, 2) + '\n');
writeFileSync(out + '.json.gz', gzipSync(JSON.stringify(alt)));
console.log({ first: t.firstOffer, action: t.firstAction, offers: t.offers, commands: r.actions });

import { createHash } from 'node:crypto';
import { serialize } from 'node:v8';
import { join } from 'node:path';
import { readFileSync, writeFileSync, readdirSync, appendFileSync } from 'node:fs';
import { shapeOf, shapeIndex } from '../../../../../src/sic/gsa-shapes.ts';
const seen = new Map();
export function schemaSample(dir, judge, method, args) {
  if (!args.length) return;
  const keys = seen.get(method) ?? new Set();
  if (keys.size >= 32) return;
  let raw, shape;
  try {
    raw = serialize(args);
    if (raw.length > 131072) return;
    shape = shapeOf(args);
  } catch {
    return;
  }
  const fingerprint = createHash('sha256').update(raw).digest('hex');
  if (keys.has(fingerprint) || shape.length > 4096) return;
  keys.add(fingerprint);
  seen.set(method, keys);
  appendFileSync(join(dir, judge + '.shapes'), JSON.stringify({ fingerprint, method, shape }) + '\n');
}
export function score(dir, queries) {
  const records = new Map();
  for (const f of readdirSync(dir)
    .filter((f) => f.endsWith('.shapes'))
    .sort()) {
    for (const line of readFileSync(join(dir, f), 'utf8').trim().split('\n')) {
      const instance = JSON.parse(line);
      records.set(instance.method + '/' + instance.fingerprint, instance);
    }
  }
  const train = new Map(),
    held = [];
  for (const r of records.values()) {
    // Fixed split by digest of inputs only. No output, label or judge enters the split.
    if (r.fingerprint[0] < '8') {
      const key = JSON.stringify([r.shape, r.method]);
      const prior = train.get(key) ?? { method: r.method, shape: r.shape, support: 0 };
      prior.support++;
      train.set(key, prior);
    } else held.push(r);
  }
  const patterns = [...train.values()];
  const choose = shapeIndex(queries, patterns);
  const counts = {};
  for (const x of held) {
    const result = choose.lookup(x.shape);
    const bucket = (counts[x.method] ??= {
      tested: 0,
      missing: 0,
      ambiguous: 0,
      weak: 0,
      correct: 0,
      wrong: 0,
    });
    bucket.tested++;
    if (result.status !== 'proposal') bucket[result.status]++;
    else bucket[result.method === x.method ? 'correct' : 'wrong']++;
  }
  const totals = {};
  for (const row of Object.values(counts))
    for (const [k, v] of Object.entries(row)) totals[k] = (totals[k] ?? 0) + v;
  const methods = Object.keys(counts).filter((m) => counts[m].correct > 0 && !counts[m].wrong);
  const result = {
    split: 'upper-half-input-sha256',
    examples: records.size,
    patterns: patterns.length,
    totals,
    methods,
    counts,
  };
  writeFileSync(join(dir, 'I3C-shapes.json'), JSON.stringify(result, null, 2) + '\n');
  writeFileSync(join(dir, 'I3C-patterns.json'), JSON.stringify(patterns) + '\n');
  console.log(totals);
}

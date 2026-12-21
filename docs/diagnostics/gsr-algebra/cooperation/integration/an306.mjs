import { routing, gsa, algebra } from '../../../../../src/sic/gsa-catalog.mjs';
import previous from './AN288-contracts.json' with { type: 'json' };
import historical from './I3C-library.json' with { type: 'json' };
import { createInterface } from 'node:readline';
import { createBrotliDecompress } from 'node:zlib';
import { createReadStream, writeFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const file = (n) => new URL(n, import.meta.url);
const seen = new Map();
for await (const line of createInterface({
  input: createReadStream(file('AN228c-native.br')).pipe(createBrotliDecompress()),
})) {
  const [name, body] = JSON.parse(line);
  const m = name.match(/([^/]+)\.active\.2\.gz$/);
  if (!m) continue;
  const ops = new Set();
  for (const l of body.trim().split('\n')) {
    const e = JSON.parse(l);
    if (e[0] !== 'pilot') continue;
    for (const [k, n] of Object.entries(e[2]?.calls ?? {})) if (n > 0) ops.add(k);
  }
  seen.set(m[1], ops);
}
assert.equal(seen.size, 137);
const modules = Object.keys(algebra)
  .sort()
  .map((name) => {
    const ops = [...seen.values()].map((s) => [...s].filter((k) => k.startsWith(name + '/')));
    return { name, operations: [...new Set(ops.flat())].sort(), games: ops.filter((xs) => xs.length).length };
  });
assert.equal(modules.length, 57);
import { judge } from './an306-judge.mjs';
judge();
const byGap = {};
const contracts = routing.queries.map((q) => {
  const old = previous.contracts.find((c) => c.id === q.id),
    entry = gsa.describe(q.id);
  assert.equal(old.method, q.method);
  assert.deepEqual(old.required, q.required);
  const local = ['O02', 'AA07', 'Y03'].includes(q.id);
  const judges = local ? ['an306-judge'] : (historical.hits[q.method] ?? []);
  const key = old.gap;
  (byGap[key] ??= []).push(q.id);
  return {
    id: q.id,
    goal: q.goal,
    method: q.method,
    inputs: q.ports,
    output: 'out/' + q.id,
    signature: entry.signature,
    verification: entry.verdict,
    judges,
    coverage: local
      ? 'paired example'
      : judges.length
        ? 'method'
        : entry.group === 'GT01'
          ? 'finite formula'
          : 'unlinked',
    gap: key,
    games: old.games,
    before: old.before,
    feedback: old.feedback,
    shared: routing.queries.filter((c) => c.method === q.method).length,
  };
});
assert.equal(contracts.length, 443);
const paths = file('AN306-register.json'),
  body = JSON.stringify({ source: previous.source, byGap, contracts, modules }) + '\n';
if (process.argv.includes('--write')) writeFileSync(paths, body);
assert.equal(readFileSync(paths, 'utf8').trim(), body.trim());
console.log(Object.fromEntries(Object.entries(byGap).map(([k, v]) => [k, v.length])), {
  measuredModules: modules.filter((m) => m.games).length,
  unlinked: contracts.filter((c) => c.coverage === 'unlinked').length,
});

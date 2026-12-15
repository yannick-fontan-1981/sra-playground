import assert from 'node:assert/strict';
import { groupViability, bindingPair } from '../../../../src/sic/inner-voice-group-viability.ts';
import { writeFileSync, readFileSync } from 'node:fs';

function permutations(rest) {
  if (!rest.length) return [[]];
  return rest.flatMap((v) => permutations(rest.filter((u) => u !== v)).map((order) => [v, ...order]));
}
const graph = { count: 0, witness: 0, missing: 0, conflict: 0 };
for (let n = 1; n <= 4; n++) {
  const indexes = Array.from({ length: n }, (_, i) => i);
  const assignments = permutations(indexes);
  for (let mask = 0; mask < 2 ** (n * n); mask++) {
    const accepts = (i, j) => !!(mask & (1 << (i * n + j)));
    const offers = indexes.map((i) => ({
      criterion: 'r' + i,
      candidates: indexes.filter((j) => accepts(i, j)).map(String),
    }));
    const expected = assignments.some((order) => order.every((j, i) => accepts(i, j)));
    const got = groupViability('now', offers);
    assert.equal(got.status === 'witness', expected);
    assert.notEqual(got.status, 'truncated');
    if (expected) {
      assert.equal(new Set(got.assignment.map((p) => p.contributor)).size, n);
      for (const a of got.assignment) assert.ok(accepts(Number(a.criterion.slice(1)), Number(a.contributor)));
    }
    graph[got.status]++;
    graph.count++;
  }
}
const candidates = ['A', 'B', 'C'],
  roles = ['P', 'Q', 'R'].map((criterion) => ({ criterion, candidates }));
const pairs = [
    [0, 1],
    [0, 2],
    [1, 2],
  ],
  edges = [];
const binding = (i, j) => ({ criterion: roles[i].criterion, contributor: candidates[j] });
for (const [i, j] of pairs)
  for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) if (u !== v) edges.push([i, j, u, v]);
const keys = edges.map(([i, j, u, v]) => bindingPair(binding(i, u), binding(j, v)));
const need = permutations([0, 1, 2]).map((order) =>
  edges.reduce((mask, [i, j, u, v], k) => (order[i] === u && order[j] === v ? mask | (1 << k) : mask), 0),
);
const relational = { count: 0, allPairs: 0, witness: 0, conflictDespitePairs: 0 };
for (let mask = 0; mask < 2 ** edges.length; mask++) {
  const expected = need.some((bits) => (mask & bits) === bits);
  const allPairs = [0, 6, 12].every((k) => mask & (63 << k));
  const allowed = new Set(keys.filter((_, k) => mask & (1 << k)));
  const got = groupViability('now', roles, allowed);
  assert.equal(got.status, expected ? 'witness' : 'conflict');
  if (expected) {
    for (const [i, j] of pairs) assert.ok(allowed.has(bindingPair(got.assignment[i], got.assignment[j])));
    relational.witness++;
  }
  if (allPairs) relational.allPairs++;
  if (allPairs && !expected) relational.conflictDespitePairs++;
  relational.count++;
}
const result = { graph, relational };
console.log(result);
const file = new URL('enumeration.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
else assert.deepEqual(result, JSON.parse(readFileSync(file, 'utf8')));

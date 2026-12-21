import { grammar, measure, quotient, value, vocab } from '../../../../../src/gsa/observable-properties.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { discoveryBranches } from './an313-input.mjs';
import { hash } from './an313-receipts.mjs';
import { games, examples, publish, read } from './an316-io.mjs';
import assert from 'node:assert/strict';
const manifest = read('AN313.json');
const samples = examples(games(), 'development');
const { programs, truncated } = grammar(samples[0].fields, manifest.budget);
assert.equal(new Set(programs.map((p) => hash(p))).size, programs.length);
const groups = quotient(programs, samples);
const change = (a, b) => a.find((r) => value(programs[b[0]], r.fields) !== value(programs[b[1]], r.fields));
// Collect every visible candidate before selecting the judge's tracked role.
// No relative offset from AN312 and no forecast is supplied to the grammar.
const pool = new Map();
for (const input of discoveryBranches()) {
  const t = new MotionTree(input.observations[0]);
  for (let i = 1; i < input.observations.length; i++) {
    t.forecast(input.actions[i - 1]);
    t.observe(input.observations[i]);
  }
  const fields = [...t.unique.values()].map((p) => ({
    at: p.bbox.slice(0, 2),
    fields: measure(input, p, p.step ?? [0, 0], null, t.unique),
  }));
  pool.set(hash(input), fields);
}
const paired = [];
for (const game of read('AN314.json').games) {
  const cases = [];
  for (const r of game.records) {
    const matches = pool.get(r.history).filter((p) => hash(p.at) === hash(r.at));
    if (matches.length !== 1) continue;
    cases.push({
      frame: r.frame,
      ref: r.ref,
      fields: matches[0].fields,
      result: r.actual.map((x, i) => x - r.at[i]).join(','),
    });
  }
  // De-duplicate the visible scene. Keep only properties invariant to path
  // within it. This probe measures separability, not prospective success.
  const unique = [...new Map(cases.map((c) => [c.frame, c])).values()];
  const candidates = [];
  for (const [id, p] of programs.entries()) {
    if (p.op === 'read') continue;
    const parts = new Map();
    for (const r of cases) {
      const v = value(p, r.fields);
      if (!parts.has(v)) parts.set(v, new Set());
      parts.get(v).add(r.frame);
    }
    if (
      parts.size !== 2 ||
      parts.has(null) ||
      [...parts.values()].reduce((n, s) => n + s.size, 0) !== unique.length
    )
      continue;
    const witnesses = unique.map((c) => [c.ref, value(p, c.fields), c.result]);
    const hits = [true, false].reduce((n, v) => {
      const counts = {};
      for (const [, flag, out] of witnesses) if (flag === v) counts[out] = (counts[out] ?? 0) + 1;
      return n + Math.max(...Object.values(counts));
    }, 0);
    candidates.push({ id, hits, witnesses });
  }
  candidates.sort((a, b) => b.hits - a.hits || programs[a.id].cost - programs[b.id].cost);
  const best = candidates[0];
  paired.push({
    code: game.code,
    identified: cases.length,
    distinct: unique.length,
    undecided: game.records.length - cases.length,
    best,
    expression: best && programs[best.id],
  });
}
const rival = groups.find(
  (g) =>
    g.length > 1 &&
    g.some((i) => programs[i].op !== 'read') &&
    samples.some((r) => value(programs[g[0]], r.fields) === true) &&
    samples.some((r) => value(programs[g[0]], r.fields) === false),
);
const split = groups.map((g) => g[0]).filter((i) => programs[i].op !== 'read');
const pair = split.find((i) =>
  samples.some(
    (r) =>
      value(programs[i], r.fields) !== null &&
      value(programs[rival[0]], r.fields) !== null &&
      value(programs[i], r.fields) !== value(programs[rival[0]], r.fields),
  ),
);
const row = change(samples, [pair, rival[0]]);
const example = {
  key: row.key,
  alternatives: [pair, rival[0]].map((i) => [i, value(programs[i], row.fields)]),
};
publish('AN318.json', {
  vocab,
  budget: manifest.budget,
  truncated,
  programs,
  groups,
  paired,
  rival,
  example,
});
console.log(
  programs.length,
  groups.length,
  truncated,
  paired.map((g) => [g.code, g.identified, g.distinct, g.best?.hits]),
);

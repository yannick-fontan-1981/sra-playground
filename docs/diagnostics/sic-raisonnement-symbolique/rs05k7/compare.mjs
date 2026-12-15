// Recompare the GitHub receipt without starting the game engine.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual as equal } from 'node:util';
const local = (name) => new URL(name, import.meta.url);
const read = (name) => JSON.parse(readFileSync(name, 'utf8').replace(/^\uFEFF/, ''));
const file = process.argv[2];
const base = read(local('../rs05k/report.json')),
  next = read(file);
assert.equal(base.sha, 'b673164f04cf9b71059637d1e814cd76da9338c3');
assert.equal(next.sha, 'c754a3c42a0dc8168d2b8ab15ab7a761736d8d1a');
assert.deepEqual(next.rules, base.rules);
for (const r of [base, next]) {
  assert.equal(r.games.length, 111);
  assert.equal(new Set(r.games.map((g) => g.code)).size, 111);
}
const sum = (rows, get) => rows.reduce((n, r) => n + get(r), 0);
const rows = next.games.map((g) => {
  const original = base.games.find((x) => x.code === g.code);
  assert.ok(original, g.code);
  for (const game of [g, original]) {
    assert.equal(game.levels, game.perLevel.length);
    assert.equal(
      game.actions,
      sum(game.perLevel, (x) => x),
    );
    assert.match(game.trace, /^[a-f0-9]{64}$/);
  }
  assert.equal(g.viability.removed, false);
  assert.ok(Array.isArray(g.viability.audit));
  const { coverage, counts, receipts, mode, scanned } = g.relations;
  assert.equal(mode, 'active');
  assert.equal(coverage.version, 'coverage-v1');
  assert.equal(coverage.readings, scanned);
  for (const rule of next.rules) {
    const selected = receipts.filter((e) => e.rules.includes(rule));
    assert.equal(counts[rule].proposed, selected.length);
    assert.equal(counts[rule].applied, selected.filter((e) => e.applied).length);
  }
  return {
    code: g.code,
    base: original.actions,
    actions: g.actions,
    levels: g.levels,
    perLevel: g.perLevel,
    trace: g.trace,
    sameTrace: g.trace === original.trace,
    sameLevels: equal(original.perLevel, g.perLevel),
    sameDecisions: equal(receipts, original.relations.receipts),
    sameCounts: equal(counts, original.relations.counts),
    searches: g.viability.audit,
    scanned,
    coverage: coverage.counts,
    counts,
    experiments: receipts.filter((e) => e.applied).length,
  };
});
const measures = (fn) => ({ games: rows.filter((r) => fn(r) > 0).length, count: sum(rows, fn) });
const byKey = (obj, fn) => Object.fromEntries(Object.keys(obj).map((k) => [k, measures((r) => fn(r)[k])]));
const catalogue = read(local('../rs04/catalogue.json'));
assert.equal(catalogue.length, 28);
const scope = read(local('scope.json'));
assert.deepEqual(Object.keys(scope).sort(), catalogue.map((c) => c.id).sort());
const rules = Object.fromEntries(
  catalogue.map(({ id }) => [
    id,
    next.rules.includes(id) ? byKey(rows[0].counts[id], (r) => r.counts[id]) : null,
  ]),
);
const changed = rows
  .filter((r) => !(r.sameLevels && r.sameTrace && r.sameDecisions && r.sameCounts))
  .map((r) => r.code);
const summary = {
  base: base.sha,
  sha: next.sha,
  sourceSHA256: createHash('sha256').update(readFileSync(file)).digest('hex'),
  games: rows.length,
  levels: sum(rows, (r) => r.levels),
  baseActions: sum(rows, (r) => r.base),
  actions: sum(rows, (r) => r.actions),
  saved: rows.filter((r) => r.actions < r.base).map((r) => r.code),
  extra: rows.filter((r) => r.actions > r.base).map((r) => r.code),
  changed,
  scanned: sum(rows, (r) => r.scanned),
  experiments: measures((r) => r.experiments),
  searches: measures((r) => r.searches.length),
  coverage: byKey(rows[0].coverage, (r) => r.coverage),
  rules,
};
assert.equal(summary.levels, 720);
assert.equal(summary.baseActions, 19632);
const write = (name, str) => writeFileSync(local(name), str + '\n');
write('results.json', JSON.stringify({ summary, rows }, null, 2));
const columns = ['activated', 'proposed', 'applied', 'confirmed', 'contradicted'];
write(
  'coherences.csv',
  [
    'ID;Nom;Condition minimale;Jeux avec activation K;Activations K;Propositions;Applications;Confirmations;Contradictions;Jeux positifs K.3;Examens positifs K.3;Étape de suivi;Portée et vérification restante',
    ...catalogue.map(({ id, nom, minimum }) => {
      const c = rules[id],
        v = summary.coverage[id];
      return [
        id,
        nom,
        minimum,
        c?.activated.games,
        ...columns.map((k) => c?.[k].count),
        v?.games,
        v?.count,
        scope[id].stage,
        scope[id].scope,
      ]
        .map((x) => (typeof x === 'string' ? JSON.stringify(x).replaceAll('\\"', '""') : x))
        .join(';');
    }),
  ].join('\n'),
);
console.log(JSON.stringify({ ...summary, rules: undefined }));

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [dir, out] = process.argv.slice(2);
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const baseline = read(new URL('../rs06m/resultats.json', import.meta.url));
const csv = readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8').split(/\r?\n/);
const references = readdirSync(dir)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(readFileSync(join(dir, f, 'source.sha'), 'utf8').trim(), baseline.sha);
    return readFileSync(join(dir, f, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  });
const archive = read(new URL('../../sic-clarity-lot-2/catl-field-review-874aeb06.json', import.meta.url));
const summary = { reference: baseline.sha, games: [] };
for (const code of ['CATL', 'MIND']) {
  const label = code === 'CATL';
  const g = read(join(out, label ? 'CATL-grouped.jsonl' : 'MIND.jsonl'));
  const b = references.find((v) => v.code === code);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(
    csv
      .find((l) => l.startsWith(code + ','))
      .split(',')
      .at(-1),
    g.trace,
  );
  for (const key of ['code', 'levels', 'actions', 'authority', 'effects', 'trace', 'recoveries', 'usage'])
    assert.deepEqual(g[key], b[key], key);
  if (label) assert.equal(g.trace, archive.verifiedReplay.trace);
  const result = {
    code,
    trace: g.trace,
    actions: g.actions,
    levels: g.levels,
    common: [],
    divergent: [],
    abstention: [],
    single: [],
    aliases: [],
    prefixes: [],
  };
  for (const [i, l] of g.levelStats.entries()) {
    assert.equal(l.prefixHash, b.levelStats[i].prefixHash);
    assert.ok(l.won && l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
    result.prefixes.push(l.prefixHash);
  }
  const choices = g.experiment.choices;
  assert.equal(choices.length, label ? 48 : 31);
  assert.equal(new Set(choices.map((t) => t.history)).size, choices.length);
  for (const t of choices) {
    const n = Number(t.history.split(':revision:')[1].split(':')[0]);
    const [id, p] = g.effects[n - 1];
    assert.equal(id, 6);
    const rec = t.recommendation;
    if (rec) assert.equal(rec.history, t.history);
    if (label) {
      assert.equal(t.kind, 'label');
      assert.deepEqual(t.point, [p.x, p.y]);
      assert.deepEqual(JSON.parse(rec.command), ['ACTION6', p.x, p.y]);
      const facts = archive.actions[n - 1].facts;
      assert.deepEqual(t.roots.slice().sort(), facts.compatible.map((c) => c.predicate_ref).sort());
      assert.equal(rec.predicates, t.roots.length);
      assert.equal(rec.supports, 1);
      assert.equal(rec.rule, undefined);
      assert.equal(t.without, false);
      assert.equal(t.labelOnly, t.roots.length > 1);
      (rec.predicates > 1 ? result.aliases : result.single).push(n);
    } else {
      const a = g.experiment.placements.find((x) => x.before === t.history);
      assert.equal(a.plan.source.column, t.selected);
      assert.deepEqual(JSON.parse(a.plan.source.action), ['ACTION6', p.x, p.y]);
      assert.deepEqual(
        t.views.map((v) => v.model),
        ['sequence', 'column'],
      );
      assert.ok(t.views.every((v) => v.history === t.history));
      const [sequence, column] = t.views.map((v) => v.allowed);
      assert.deepEqual(sequence, [String(t.selected)]);
      if (column.includes(String(t.selected))) {
        assert.equal(rec.rule, 'C15');
        assert.equal(rec.supports, 2);
        assert.equal(rec.command, String(t.selected));
        result.common.push(n);
      } else {
        assert.equal(rec, undefined);
        (column.length ? result.divergent : result.abstention).push(n);
      }
    }
  }
  summary.games.push(result);
}
console.log(JSON.stringify(summary, null, 2));

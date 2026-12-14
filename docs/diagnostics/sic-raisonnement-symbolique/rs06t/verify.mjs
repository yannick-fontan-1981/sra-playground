import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [dir, out] = process.argv.slice(2);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const reference = read(new URL('../rs06m/resultats.json', import.meta.url));
const catalogue = readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const rows = readdirSync(dir)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(readFileSync(join(dir, f, 'source.sha'), 'utf8').trim(), reference.sha);
    return readFileSync(join(dir, f, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  });
assert.equal(new Set(rows.map((g) => g.code)).size, 111);
const summary = { reference: reference.sha, games: [] };
const owner = 'sic_field_repair';
for (const b of rows.filter((r) => r.usage[owner])) {
  const { code } = b;
  const g = read(join(out, code + '.jsonl'));
  const partial = code === 'TRIA' && g.reason === 'level_transition_wall_time_budget';
  if (!partial) {
    assert.equal(g.reason, 'target_levels_completed');
    assert.equal(
      catalogue
        .find((l) => l.startsWith(code + ','))
        .split(',')
        .at(-1),
      g.trace,
    );
    for (const key of ['code', 'levels', 'actions', 'authority', 'effects', 'trace', 'recoveries', 'usage'])
      assert.deepEqual(g[key], b[key], key);
    for (const [i, l] of g.levelStats.entries()) {
      assert.equal(l.prefixHash, b.levelStats[i].prefixHash);
      assert.ok(l.won && l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
    }
  }
  const initial = partial ? read(join(out, 'initial.json')) : null;
  if (partial) {
    assert.equal(initial.code, code);
    assert.equal(b.usage[owner], 1);
    assert.equal(b.effects[0][7], owner);
    assert.equal(g.levels, 1);
    assert.equal(g.actions, b.levelStats[0].actions);
  }
  const a = partial ? [initial.comparison] : g.experiment.corrections;
  assert.equal(a.length, b.usage[owner]);
  const result = {
    code,
    trace: g.trace ?? null,
    actions: g.actions,
    levels: g.levels,
    examined: a.length,
    ...(partial
      ? { initialFrame: initial.hash, reason: g.reason, scope: 'initial-proposal-only' }
      : { scope: 'complete' }),
  };
  const steps = a.map((c) => {
    const step = Number(c.source.split(':revision:')[1].split(':')[0]);
    const [id, p, , , , , , family] = b.effects[step - 1];
    assert.equal(id, 6);
    assert.deepEqual(p, c.full);
    assert.equal(family, owner);
    assert.equal(c.level, 1 + (b.effects[step - 2]?.[5] ?? 0));
    assert.equal(c.masked, c.projected ? false : null);
    return step;
  });
  assert.equal(new Set(steps).size, steps.length);
  const hits = (filter) => steps.filter((s, i) => filter(a[i]));
  const reading = (field, open, selected) => ({
    open: hits((t) => t.log.some(open)),
    selected: hits((t) => t.log.some(selected)),
    changed: hits((t) => t[field] && (t[field].x !== t.full.x || t[field].y !== t.full.y)),
    suspended: hits((t) => !t[field]),
  });
  result.observed = hits((t) => !t.projected);
  result.projected = hits((t) => t.projected > 0);
  result.replacements = a.flatMap((t, i) =>
    ['noMirror', 'noMinimum'].flatMap((key) =>
      t[key] && (t[key].x !== t.full.x || t[key].y !== t.full.y)
        ? [
            {
              step: steps[i],
              level: t.level,
              full: t.full,
              without: key === 'noMirror' ? 'C03' : 'C27',
              alternative: t[key],
            },
          ]
        : [],
    ),
  );
  result.C03 = reading(
    'noMirror',
    (m) => m.axes.length > 0,
    (m) => m.reflections > 0,
  );
  result.C27 = reading(
    'noMinimum',
    (m) => m.mixed > 0,
    (m) => m.models > m.kept,
  );
  result.C10 = { continued: hits((t) => t.projected > 0), suspended: hits((t) => t.masked === false) };
  result.axisQuestions = a.reduce((n, t) => n + t.log.reduce((k, m) => k + m.axes.length, 0), 0);
  result.affected = [...new Set([result.C03, result.C27].flatMap((m) => m.changed.concat(m.suspended)))].sort(
    (a, b) => a - b,
  );
  summary.games.push(result);
}
assert.equal(
  summary.games.reduce((n, g) => n + g.examined, 0),
  138,
);
for (const g of summary.games) console.log(JSON.stringify(g));

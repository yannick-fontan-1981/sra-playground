// node compare.mjs H/audit.json I/audit.json <output folder> <source SHA>
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { coherences } from '../../../../src/sic/coherence-library.ts';
const [h, i, out, sha, extra] = process.argv.slice(2);
const [previous, current] = [h, i].map((p) => JSON.parse(readFileSync(p)));
assert.equal(previous.sha, '7b40db50fb4c7bd44126341d73e89d85453608d3');
assert.match(sha, /^[a-f0-9]{40}$/);
assert.equal(current.sha, sha);
const base = new Map(previous.report.map((r) => [r.code, r]));
const { report } = current;
assert.equal(report.length, 111);
assert.equal(base.size, 111);
assert.deepEqual(new Set(report.map((r) => r.code)), new Set(base.keys()));
const sum = (array, key) => array.reduce((n, r) => n + r[key], 0);
const rows = [],
  differences = [],
  events = [];
for (const r of report) {
  const prev = base.get(r.code);
  assert.equal(r.levels, prev.levels);
  assert.equal(r.actions, r.returns);
  assert.equal(
    r.actions,
    r.perLevel.reduce((n, x) => n + x, 0),
  );
  if (prev.trace !== r.trace) differences.push({ code: r.code, before: prev.perLevel, after: r.perLevel });
  else assert.deepEqual(prev.perLevel, r.perLevel);
  for (const d of r.decisions) {
    const index = d.level - 1,
      offset = r.perLevel.slice(0, index).reduce((n, x) => n + x, 0);
    assert.ok(d.order > offset && d.order <= offset + r.perLevel[index]);
    assert.equal(d.actual !== d.without.none, !!d.changes.length);
    assert.ok(d.changes.every((id) => d.without[id] !== d.actual));
    if (d.detail?.shift) {
      const { before, after, from, to } = d.detail.shift;
      assert.notEqual(before, after);
      assert.notEqual(d.detail.ref, d.detail.evidence);
      assert.ok(
        r.shifts.some(
          (s) =>
            s.order < d.order &&
            s.level === d.level &&
            String(s.from) === String(from) &&
            String(s.to) === String(to),
        ),
      );
    }
    events.push({ ...d, code: r.code, gesture: d.order - offset });
  }
}
if (extra) {
  const veto = JSON.parse(readFileSync(extra));
  const sources = report.filter((r) => r.discarded);
  assert.deepEqual(
    sources.map((r) => r.code),
    [veto.code],
  );
  assert.equal(sources[0].trace, veto.trace);
  assert.equal(sources[0].discarded, veto.decisions.length);
  for (const d of veto.decisions) {
    assert.equal(d.code, veto.code);
    assert.ok(!events.some((e) => e.code === d.code && e.order === d.order));
    events.push(d);
  }
}
for (const [id, label] of Object.entries(coherences)) {
  const cited = events.filter((d) => d.rules.includes(id));
  const changed = cited.filter((d) => d.changes.includes(id));
  const names = (arr) => [...new Set(arr.map((d) => d.code))].sort();
  const checked = report.filter((r) => r.checks[id]);
  const positive = report.filter((r) => r.positive[id]);
  assert.equal(
    changed.filter((d) => !d.detail?.veto).length,
    report.reduce((n, r) => n + (r.decisive[id] || 0), 0),
  );
  rows.push([
    id,
    label,
    checked.length,
    positive.length,
    cited.filter((d) => !d.detail?.veto).length,
    cited.filter((d) => d.detail?.veto).length,
    changed.length,
    names(changed).join(' '),
  ]);
}
function csv(name, head, body) {
  writeFileSync(
    join(out, name + '.csv'),
    [head, ...body].map((line) => line.map((s) => JSON.stringify(s ?? '')).join(',')).join('\n') + '\n',
  );
}
csv(
  'coherences',
  [
    'id',
    'cohérence',
    'jeux examinés',
    'jeux positifs',
    'comparaisons directes',
    'refus rejoués',
    'gestes changés par retrait',
    'jeux concernés',
  ],
  rows,
);
const ids = rows.filter((r) => r[2]).map((r) => r[0]);
csv(
  'decisions',
  [
    'jeu',
    'niveau',
    'geste du niveau',
    'commande exécutée',
    'mécanisme',
    'sans appuis',
    'choix H au même état',
    ...ids.map((id) => 'sans ' + id),
    'retraits décisifs',
    'sans option Undo',
  ],
  events.map((d) => [
    d.code,
    d.level,
    d.gesture,
    d.actual,
    d.detail?.veto ? 'refus de stratégie' : 'classement',
    d.without.none,
    d.without.H,
    ...ids.map((id) => d.without[id]),
    d.changes.join(' '),
    d.detail?.withoutUndo,
  ]),
);
const changed = events.filter((d) => d.changes.length);
console.log({
  levels: sum(report, 'levels'),
  previous: sum(previous.report, 'actions'),
  current: sum(report, 'actions'),
  differences: JSON.stringify(differences),
  events: events.length,
  changed: changed.length,
  affected: [...new Set(changed.map((d) => d.code))],
  new: events.filter((d) => d.without.H && d.without.H !== d.actual).map((d) => [d.code, d.level, d.gesture]),
  withoutUndo: events.filter((d) => d.detail?.withoutUndo && d.detail.withoutUndo !== d.actual).length,
  discarded: report.filter((r) => r.discarded).map((r) => [r.code, r.discarded]),
  shifts: report.filter((r) => r.shifts.length).map((r) => [r.code, r.shifts.length]),
  rules: rows.filter((r) => r[2]),
});

import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
export function verifier({target='c921bd5569a656f7bb50f49e50c317a602824f98',runId=49504245457,baseline='06eee9b9aede30df9666006a39d6e04581a64dba',directory=import.meta.url,cuts=[54,53]}={}){
const data = (p) => readFileSync(new URL(p, directory));
const json = (n) => JSON.parse(data(n + '.json'));
const gun = (n) => JSON.parse(gunzipSync(data(n + '.json.gz')));
const csv = (n) => {
  const [header, ...rows] = data(n + '.csv')
    .toString()
    .trim()
    .split(/\r?\n/);
  const keys = header.split(',');
  return rows.map((l) => {
    const vals = l.split(',');
    assert.equal(keys.length, vals.length, n);
    return Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
  });
};
const sum = (rows, key) => rows.reduce((a, r) => a + Number(r[key]), 0);
const unique = (rows, key) => assert.equal(rows.length, new Set(rows.map((x) => x[key])).size, key);
const report = json('resultats'),
  { results: r, totals, shared } = report;
const sessions = csv('jeux'),
  levels = csv('niveaux'),
  lots = csv('lots');
const qs = csv('questions'),
  ps = csv('appels'),
  co = csv('ensemble');
const comparisons = json('comparaisons'),
  interventions = gun('interventions'),
  diffs = json('ecarts');
const witnesses = gun('temoins');
const inventory = json('../rs09j/inventaire');
assert.equal(report.target, target);
assert.equal(report.runId,runId);
assert.equal(report.baseline,baseline);
assert.equal(report.conclusion, 'success');
assert.equal(report.completed, 27);
assert.deepEqual(report.incomplete, []);
assert.equal(
  report.time.elapsed,
  (Date.parse(report.time.finished) - Date.parse(report.time.created)) / 1000,
);
assert.equal(
  report.time.peak,
  Math.max(...lots.map((l) => lots.filter((x) => x.started <= l.started && l.started < x.finished).length)),
);
for (const l of lots) {
  assert.equal(l.result, 'success');
  assert.equal(+l.seconds, (Date.parse(l.finished) - Date.parse(l.started)) / 1000);
}
assert.equal(r.measured, 111);
assert.equal(r.levels, 720);
assert.equal(r.previousLevels, sum(sessions, 'oldLevels'));
assert.equal(r.complete, sessions.filter((x) => x.levels === x.oldLevels).length);
assert.equal(r.same, sessions.filter((x) => x.same === 'true').length);
for (const [k, f] of [
  ['witnessed', 'before'],
  ['linked', 'executed'],
  ['both', 'linkedBefore'],
  ['withdrawn', 'compared'],
  ['changes', 'decisive'],
])
  assert.equal(r[k], totals.filter((t) => t.quantity[f] > 0).length);
for (const [k, f] of [
  ['consulted', 'active'],
  ['calculating', 'before'],
  ['reviewing', 'after'],
])
  assert.equal(r[k], shared.filter((t) => t.quantity[f] > 0).length);
for (const [k, f] of [
  ['gamesWithQuestion', 'advice'],
  ['withLink', 'executed'],
  ['withChange', 'decisive'],
])
  assert.equal(r[k], sessions.filter((t) => +t[f] > 0).length);
assert.equal(
  comparisons.reduce((n, x) => n + Object.keys(x.cut).length, 0),
  cuts[0],
);
assert.equal(
  comparisons.reduce((n, x) => n + x.changed.length, 0),
  cuts[1],
);
assert.equal(lots.length, 27);
assert.equal(sum(lots, 'games'), 111);
unique(lots, 'lot');
assert.equal(sum(lots, 'seconds'), report.time.total);
assert.equal(sessions.length, r.measured);
unique(sessions, 'code');
assert.equal(sessions.length, interventions.length);
unique(interventions, 'code');
assert.equal(sum(sessions, 'levels'), r.levels);
for (const k of [
  'actions',
  'starts',
  'advice',
  'previous',
  'reset',
  'undo',
  'scheduled',
  'broke',
  'creditStops',
  'decisive',
  'compared',
])
  assert.equal(sum(sessions, k), r[k], k);
assert.equal(sum(sessions, 'executed'), r.issued);
assert.equal(levels.filter((x) => x.won === 'true').length, r.levels);
assert.equal(comparisons.length, r.compared);
assert.equal(comparisons.filter((x) => x.changed.length).length, r.decisive);
assert.equal(diffs.length, r.measured - r.same);
for (const s of sessions) {
  const code = s.code,
    ls = levels.filter((t) => t.code === code);
  const q = qs.filter((t) => t.code === code),
    p = ps.filter((t) => t.code === code);
  const cases = interventions.find((t) => t.code === code).trials;
  const cmp = comparisons.filter((t) => t.code === code);
  assert.equal(ls.at(-1).hash, s.hash);
  for (const [i, l] of ls.entries()) {
    assert.equal(+l.level, i + 1);
    assert.ok(+l.now <= +l.cap);
    if (l.won === 'true') {
      assert.ok(+l.ms <= +l.limit);
      assert.equal(+l.now - +l.old, +l.delta);
    }
  }
  assert.equal(sum(ls, 'now'), +s.actions);
  assert.equal(q.length, 28);
  unique(q, 'id');
  assert.equal(p.length, 32);
  unique(p, 'id');
  assert.equal(cases.length, +s.executed);
  unique(cases, 'order');
  assert.equal(cmp.length, +s.compared);
  unique(cmp, 'order');
  for (const t of cmp) {
    const issued = cases.find((i) => i.order === t.order);
    assert.equal(issued.command, t.chosen);
    assert.equal(issued.level, t.level);
    assert.deepEqual(
      Object.keys(t.cut)
        .filter((k) => t.cut[k] !== t.chosen)
        .sort(),
      t.changed.slice().sort(),
    );
  }
  const first = diffs.find((t) => t.code === code);
  if (s.same === 'false') {
    assert.equal(first.first, +s.first);
    assert.equal(first.local, +s.local);
    assert.equal(first.atLevel, +s.atLevel);
    assert.equal(first.first, sum(ls.slice(0, first.atLevel - 1), 'now') + first.local);
  } else assert.ok(!first);
  for (const t of q) {
    const k = t.id;
    assert.equal(+t.executed, cases.filter((x) => x.rules.includes(k)).length);
    assert.equal(+t.linkedBefore, cases.filter((x) => x.connected.includes(k)).length);
    assert.equal(+t.decisive, cmp.filter((x) => x.changed.includes(k)).length);
    assert.equal(+t.compared, cmp.filter((x) => Object.hasOwn(x.cut, k)).length);
    const w = witnesses.filter((x) => x.id === k && x.code === code);
    for (const when of ['before', 'onReturn', 'elsewhere'])
      assert.equal(
        +t[when] > 0,
        w.some((x) => x.role === when),
        k,
      );
  }
  for (const t of p) {
    assert.ok(+t.active <= +s.actions && +t.joint <= +t.before && +t.active <= +t.before + +t.after);
    assert.ok(+t.active >= +t.before && +t.active >= +t.after && +t.count >= +t.active);
  }
  for (const x of co.filter((t) => t.code === code)) {
    assert.ok(+x.same <= +p.find((t) => t.id === x.op).joint);
    assert.ok(+x.same <= +q.find((t) => t.id === x.id).before);
    assert.ok(+x.decisive <= +x.executed && +x.executed <= +x.same);
  }
}
for (const [agg, rows, labels] of [
  [totals, qs, inventory.coherences],
  [shared, ps, inventory.principles],
]) {
  assert.deepEqual(
    agg.map((x) => x.id),
    labels.map((x) => x.id),
  );
  for (const t of agg) {
    const part = rows.filter((x) => x.id === t.id);
    for (const [k, v] of Object.entries(t.quantity)) {
      assert.equal(sum(part, k), v);
      assert.deepEqual(
        part
          .filter((x) => +x[k])
          .map((x) => x.code)
          .sort(),
        t.seen[k],
      );
    }
  }
}
function check(id, source, terms) {
  const facts = terms.map((terms) => ({ source, terms }));
  const match = (rows) => expectedCoherences(source, rows, id).next().value;
  const found = match(facts);
  assert.equal(found?.id, id);
  for (const [i] of facts.entries()) {
    assert.ok(!match(facts.filter((_, j) => j !== i)));
    assert.ok(!match(facts.map((f, j) => (j === i ? { ...f, source: source + '/unrelated' } : f))));
  }
  return found;
}
let minimal = 0;
for (const w of inventory.coherences) {
  check(w.id, 'test/' + w.id, w.facts);
  minimal += w.facts.length;
}
assert.equal(minimal, 75);
for (const w of witnesses) {
  const t = check(w.id, w.source, w.terms);
  assert.equal(w.cuts, w.terms.length);
  assert.equal(w.changed, w.cuts);
  assert.deepEqual(w.probe, t.probe);
  assert.deepEqual(w.forecasts, t.forecasts);
}
const extras = json('complements');
for (const s of gun('complements')) {
  const t = extras.find((x) => x.code === s.code);
  assert.ok(!sessions.find((x) => x.code === s.code));
  assert.equal(s.records.length, t.actions);
  assert.equal(t.comparable??t.actions, t.matched);
  if (t.comparable!==undefined) {
    assert.equal(t.comparable,t.levels.filter(l=>l.won).reduce((s,l)=>s+l.actions,0));
    assert.equal(t.credits,t.levels.filter(l=>l.won).length);
  }
  assert.equal(t.issued, s.records.filter((r) => r.linked.length).length);
  for (const l of t.levels) {
    assert.equal(s.records.filter((r) => r.level === l.level).length, l.actions);
    assert.ok(l.actions <= l.cap && l.ms <= l.limit);
  }
}
console.log({
  games: sessions.length,
  levels: r.levels,
  actions: r.actions,
  questions: qs.length,
  principles: ps.length,
  examples: witnesses.length,
  formalCuts: minimal,
  withdrawals: r.compared,
  changed: r.decisive,
  extras: sum(extras, 'actions'),
});
}
if(import.meta.main)verifier();

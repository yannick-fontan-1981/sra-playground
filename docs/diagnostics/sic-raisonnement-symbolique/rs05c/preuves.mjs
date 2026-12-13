import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const root = process.argv[2];
const load = (n) => JSON.parse(readFileSync(join(root, n + '.jsonl'), 'utf8'));
const digest = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const command = (t) => t.action + ':' + [t.data.x, t.data.y].join(',');
const key = (g) => g.steps.map((s) => [s.a, s.data, s.from, s.to, s.pixels]);
const rows = [],
  cases = [];
const original = {};
for (const variation of ['', 'reflection', 'palette', 'longueurs', 'pivot', 'formes', 'transpose']) {
  const arms = variation
    ? ['base', 'complet']
    : ['base', 'forme', 'ligne', 'sans-bca', 'sans-voix', 'complet', 'direct'];
  const baseline = load('base' + variation);
  for (const mode of arms) {
    const g = load(mode + variation);
    if (!variation) original[mode] = g;
    assert.equal(g.code, 'CONN');
    assert.equal(g.start, 1);
    assert.equal(g.finish, 1);
    assert.equal(g.parallelWorkers, 1);
    assert.equal(g.solver, 'sic');
    assert.equal(g.resets, 0);
    assert.equal(g.issued, g.sic);
    assert.equal(g.issued, g.steps.length);
    assert.equal(g.issued, g.executedTickets.length);
    assert.equal(g.levels[0].won, true);
    assert.equal(g.sourceInterface ?? '', variation);
    const decisions = g.executedTickets.filter((t) => t.rs05);
    const first = g.executedTickets.findIndex((t) => t.rs05);
    if (first < 0) assert.deepEqual(key(g), key(baseline));
    else {
      assert.deepEqual(key(g).slice(0, first), key(baseline).slice(0, first));
      assert.equal(command(baseline.executedTickets[first]), g.executedTickets[first].rs05.decision.original);
    }
    rows.push({
      variation: variation || 'origine',
      mode,
      gestes: g.issued,
      interventions: decisions.length,
      empreinte: digest(key(g)),
    });
    for (const [i, t] of g.executedTickets.entries()) {
      const step = g.steps[i];
      assert.equal(t.outcomeCount, 1);
      assert.equal(t.outcome.sic_plan, t.planId);
      if (!t.rs05) continue;
      const r = t.rs05,
        d = r.decision,
        e = d.extension;
      assert.equal(d.action, command(t));
      assert.equal(t.planId, 'sic-plan:' + r.source);
      assert.deepEqual(step.data, t.data);
      assert.ok(r.proof.includes(d.ref) && r.proof.includes(d.evidence));
      const prior = g.executedTickets.findIndex((x) => x.planId === 'sic-plan:' + d.ref);
      assert.ok(prior >= 0 && prior < i);
      assert.equal(command(g.executedTickets[prior]), d.actionTested);
      assert.equal(g.executedTickets[prior].outcome.observation_ref, d.evidence);
      if (e) {
        assert.equal(e.role.after.split(':')[0], step.from);
        assert.ok(r.before.length && r.before.flat().every((v) => v === e.role.empty));
        if (mode === 'complet') {
          assert.equal(d.rule, 'C13');
          assert.equal(r.criterion, 'input.discriminate_series');
          assert.equal(e.chosen.supported, true);
          assert.equal(new Set(d.predictions.map((p) => p.outcome)).size, 2);
          if (!r.terminal) assert.ok(r.after.flat().every((v) => v === e.role.ink));
        }
      }
      cases.push({
        variation: variation || 'origine',
        mode,
        geste: i + 1,
        acquisition: prior + 1,
        commande: command(t),
        ...r,
        pixels: step.pixels,
        retour: t.outcome.observation_ref,
      });
    }
  }
}
const full = original.complet;
const line = original.ligne;
assert.deepEqual(key(line), key(original['sans-voix']));
assert.deepEqual(key(full), key(original.direct));
assert.deepEqual(key(original.base), key(original.forme));
assert.deepEqual(key(original.base), key(original['sans-bca']));
assert.equal(full.issued, 8);
assert.equal(line.issued, 10);
assert.deepEqual(key(full).slice(0, -1), key(line).slice(0, full.issued - 1));
const fork = full.issued - 1;
const rejected = full.executedTickets[fork].rs05.decision.extension;
const rejectedIndex = rejected.gaps.findIndex((g) => g.action === command(line.executedTickets[fork]));
assert.ok(rejectedIndex >= 0);
assert.equal(rejected.verdicts[rejectedIndex], 'contradicted');
assert.equal(line.steps[fork].pixels, 0);
assert.equal(full.executedTickets[fork].rs05.terminal, true);
for (const variation of ['longueurs', 'pivot']) {
  const changes = cases.filter((c) => c.variation === variation && c.mode === 'complet');
  assert.ok(new Set(changes.map((c) => c.selected.shape.area)).size >= 2);
}
const before = load('../avant'),
  after = load('strict');
function strict(g, arm) {
  assert.equal(g.code, 'CONN');
  assert.equal(g.target, 6);
  assert.equal(g.levels, 6);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.mode, 'sic');
  assert.equal(g.actions, g.authority);
  assert.deepEqual(g.recoveries, { reset: 0, undo: 0 });
  let n = 0;
  const levels = g.levelStats.map((l, i) => {
    assert.ok(l.level === i + 1 && l.won && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs);
    assert.deepEqual(l.budget, before.levelStats[i].budget);
    const effects = g.effects.slice(n, n + l.actions).map((e) => e.slice(0, 6));
    n += l.actions;
    if (!i)
      assert.deepEqual(
        effects.map((e) => e.slice(0, 3)),
        arm.steps.map((s) => [s.a, s.data, s.pixels]),
      );
    return {
      niveau: l.level,
      gestes: l.actions,
      plafond: l.budget.actions,
      ms: l.scoredMs,
      plafondMs: l.budget.activeTimeMs,
      empreinteEffets: digest(effects),
      prefixe: l.prefixHash,
    };
  });
  assert.equal(n, g.actions);
  return { actions: g.actions, crédits: g.levels, trace: g.trace, niveaux: levels };
}
const chronologie = { avant: strict(before, original.base), après: strict(after, full) };
assert.deepEqual(
  chronologie.avant.niveaux.slice(1).map((x) => x.empreinteEffets),
  chronologie.après.niveaux.slice(1).map((x) => x.empreinteEffets),
);
console.table(rows.map(({ empreinte, ...r }) => r));
writeFileSync(
  new URL('resultats.json', import.meta.url),
  JSON.stringify({ chronologie, essais: rows }, null, 2) + '\n',
);
writeFileSync(new URL('tickets.json', import.meta.url), JSON.stringify(cases, null, 2) + '\n');

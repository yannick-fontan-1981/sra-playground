import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const dir = process.argv[2];
const read = (name) =>
  readFileSync(join(dir, name + '.jsonl'), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => JSON.parse(l));
const get = (name) => {
  const rows = read(name);
  assert.equal(rows.length, 1);
  return rows[0];
};
const digest = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');
const save = (name, obj) =>
  writeFileSync(new URL(name + '.json', import.meta.url), JSON.stringify(obj, null, 2) + '\n');
const key = (g) => g.steps.map((s) => [s.a, s.data, s.from, s.to, s.pixels]);
const click = (t) => t.action + ':' + [t.data.x, t.data.y].join(',');
const log = [],
  transfers = [],
  journeys = [];
function check(g, mode, variant) {
  const finish = g.code === 'LP85' ? 8 : 1;
  assert.equal(g.solver, 'sic');
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.cap, 100);
  assert.equal(g.initialCompleted, 0);
  assert.equal(g.start, 1);
  assert.equal(g.finish, finish);
  assert.equal(g.sourceInterface ?? '', variant);
  assert.equal(g.resets, 0);
  assert.equal(g.levels.length, finish);
  assert.ok(g.levels.every((l) => l.won));
  assert.equal(g.sic, g.issued);
  assert.equal(g.executedTickets.length, g.issued);
  assert.equal(g.steps.length, g.issued);
  for (const [i, t] of g.executedTickets.entries()) {
    assert.equal(t.outcomeCount, 1);
    assert.equal(t.outcome.sic_plan, t.planId);
    assert.equal(t.outcome.family, g.steps[i].family);
    if (t.action === 'ACTION6') assert.deepEqual(t.data, g.steps[i].data);
  }
  log.push({
    jeu: g.code,
    mode,
    variant,
    gestes: g.issued,
    niveaux: g.levels.map((l) => l.actions),
    empreinte: digest(key(g)),
  });
}
const before = get('base-strict');
const [after, conn] = read('verification/strict');
function strict(g) {
  assert.equal(g.mode, 'sic');
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.actions, g.authority);
  assert.equal(g.levels, g.target);
  assert.deepEqual(g.recoveries, { reset: 0, undo: 0 });
  assert.equal(g.reason, 'target_levels_completed');
  for (const [i, l] of g.levelStats.entries()) {
    assert.equal(l.level, i + 1);
    assert.ok(l.won && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs);
    if (g.code === 'LP85') assert.deepEqual(l.budget, before.levelStats[i].budget);
  }
  journeys.push({
    version: g === before ? 'RS-05C' : 'RS-05D',
    jeu: g.code,
    gestes: g.actions,
    crédits: g.levels,
    trace: g.trace,
    niveaux: g.levelStats.map((l) => ({
      niveau: l.level,
      actions: l.actions,
      plafond: l.budget.actions,
      ms: l.scoredMs,
      plafondMs: l.budget.activeTimeMs,
      préfixe: l.prefixHash,
    })),
  });
}
for (const g of [before, after, conn]) strict(g);
assert.equal(before.levels, 8);
assert.equal(after.levels, 8);
assert.equal(conn.code, 'CONN');
assert.equal(conn.levels, 6);
assert.equal(before.code, 'LP85');
assert.equal(after.code, 'LP85');
assert.deepEqual(
  after.levelStats.slice(0, -1).map((l) => l.prefixHash),
  before.levelStats.slice(0, -1).map((l) => l.prefixHash),
);
const arms = {};
for (const name of ['direct', 'exact', 'sans-memoire', 'sans-bca', 'sans-voix', 'complet', 'projection']) {
  const file = name === 'direct' ? 'direct' : 'verification/LP85-' + name + '--1';
  const g = (arms[name] = get(file));
  assert.equal(g.code, 'LP85');
  check(g, name, '');
}
for (const name of ['sans-bca', 'sans-memoire']) assert.deepEqual(key(arms[name]), key(arms.direct));
assert.deepEqual(key(arms.exact), key(arms['sans-voix']));
assert.deepEqual(key(arms.projection), key(arms.complet));
const { direct, complet, exact } = arms;
const controls = (g) => g.steps.map((s) => [s.a, s.data, s.pixels]);
const actual = (g) => g.effects.map((e) => e.slice(0, 3));
assert.deepEqual(controls(direct), actual(before));
assert.deepEqual(controls(complet), actual(after));
const first = key(complet).findIndex((k, i) => digest(k) !== digest(key(direct)[i]));
const gap = direct.issued - complet.issued;
assert.equal(first, 142);
assert.equal(arms.projection.executedTickets[first].rs05.reads[0].refusal.transfers[0].rule, 'direct');
assert.equal(gap, 35);
assert.equal(complet.executedTickets[first].level, 8);
assert.equal(complet.steps[first].family, 'sic_verify_slot_permutation');
assert.equal(direct.steps[first].family, 'sic_learn_scope_effects');
assert.deepEqual(key(exact).slice(0, first + 2), key(complet).slice(0, first + 2));
assert.deepEqual(key(exact).slice(first + 2 + gap), key(complet).slice(first + 2));
assert.deepEqual(key(complet).slice(first), key(direct).slice(first + gap));
assert.deepEqual(key(direct).slice(first - gap, first), key(direct).slice(first, first + gap));
assert.deepEqual(
  key(exact)
    .slice(first + 2, first + 2 + gap)
    .map((x) => x[1]),
  key(direct)
    .slice(first, first + gap)
    .map((x) => x[1]),
);
const receipts = [];
for (const [i, t] of complet.executedTickets.entries()) {
  for (const r of t.rs05.reads ?? []) {
    const f = r.refusal;
    assert.equal(f.release_authority, false);
    assert.equal(f.observation_ref, t.rs05.ref);
    assert.equal(f.transfers.length, gap);
    const refs = [];
    for (const proof of f.transfers) {
      const origin = complet.executedTickets.findIndex((x) => x.planId === 'sic-plan:' + proof.before);
      assert.ok(origin >= 0 && origin < i);
      const event = complet.executedTickets[origin];
      assert.equal(event.outcome.observation_ref, proof.after);
      assert.equal(event.outcome.family, proof.owner);
      assert.equal(r.family, proof.reader);
      assert.notEqual(proof.owner, proof.reader);
      assert.equal(click(event), proof.action);
      assert.equal(proof.owner, 'sic_subset_experiment');
      assert.equal(proof.rule, 'C13');
      assert.equal(proof.conserved, true);
      assert.equal(proof.verdicts.silence, 'confirmed');
      assert.equal(after.effects[origin][2], 0);
      assert.equal(after.effects[origin][4], 1);
      refs.push(origin + 1);
    }
    assert.deepEqual(
      [...new Set(refs)].sort((a, b) => a - b),
      Array.from({ length: gap }, (_, j) => first - gap + j + 1),
    );
    receipts.push({
      geste: i + 1,
      niveau: t.level,
      lecteur: r.family,
      commande: click(t),
      sélection: t.outcome.family,
      pixels: complet.steps[i].pixels,
      références: refs,
      plateauIdentique: f.transfers.every((a) => a.repeated),
      preuve: f.transfers[0],
      ...(receipts.length ? {} : { sources: f.transfers }),
    });
  }
}
assert.deepEqual(
  receipts.map((r) => r.geste),
  [143, 145, 146, 147],
);
assert.equal(receipts[0].geste, first + 1);
assert.equal(receipts[0].plateauIdentique, true);
assert.ok(receipts.some((r) => !r.plateauIdentique));
for (const variant of ['', 'formes', 'transpose']) {
  const g = get('verification/CONN-complet-' + variant + '-1');
  check(g, 'complet', variant);
  if (!variant) {
    assert.deepEqual(controls(g), actual(conn).slice(0, g.issued));
    continue;
  }
  const old = get('verification/CONN-sans-memoire-' + variant + '-1');
  check(old, 'sans-memoire', variant);
  const idx = g.executedTickets.findIndex((t) => t.rs05.test?.producer);
  assert.equal(idx, variant === 'transpose' ? 5 : 16);
  assert.deepEqual([old.issued, g.issued], variant === 'transpose' ? [25, 9] : [42, 19]);
  assert.deepEqual(key(g).slice(0, idx), key(old).slice(0, idx));
  const t = g.executedTickets[idx],
    producer = g.executedTickets[idx - 1],
    test = t.rs05.test;
  assert.equal(producer.outcome.family, test.producer);
  assert.notEqual(test.producer, t.outcome.family);
  assert.equal(producer.outcome.observation_ref, test.evidence);
  assert.equal(producer.planId, 'sic-plan:' + test.ref);
  assert.equal(click(t), test.action);
  if (variant === 'transpose') {
    const no = get('verification/CONN-sans-revision-transpose-1');
    check(no, 'sans-revision', variant);
    assert.deepEqual(key(g).slice(0, idx + 1), key(no).slice(0, idx + 1));
    const simple = get('verification/CONN-appui-transpose-1');
    const revised = get('verification/CONN-projection-transpose-1');
    for (const [mode, run] of [
      ['appui', simple],
      ['projection', revised],
    ]) {
      check(run, mode, variant);
      assert.equal(run.executedTickets[idx].rs05.test.rule, 'direct');
    }
    assert.equal(no.issued, 26);
    assert.deepEqual(key(simple), key(no));
    assert.deepEqual(key(revised), key(g));
    assert.equal(g.executedTickets[idx].rs05.test.rule, 'C13');
    const next = g.executedTickets[idx + 1].rs05.test;
    assert.equal(next.objection, t.outcome.observation_ref);
    assert.equal(test.rival, next.action);
    assert.equal(g.steps[idx].pixels, 0);
    assert.equal(g.steps[idx + 1].pixels, 11);
  }
  transfers.push({
    variant,
    acquisition: idx,
    origine: producer.outcome.family,
    lecteur: t.outcome.family,
    essais: g.executedTickets.flatMap((x, j) =>
      x.rs05.test
        ? [
            {
              geste: j + 1,
              commande: click(x),
              décision: x.rs05.test,
              retour: x.outcome.observation_ref,
              pixels: g.steps[j].pixels,
            },
          ]
        : [],
    ),
  });
}
assert.equal(log.length, 15);
console.table(log.map(({ jeu, mode, variant, gestes }) => ({ jeu, mode, variant, gestes })));
save('resultats', { strict: journeys, essais: log });
save('tickets', { LP85: receipts, CONN: transfers });

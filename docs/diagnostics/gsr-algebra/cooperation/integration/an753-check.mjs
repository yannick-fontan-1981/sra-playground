// Offline controls for the published native experiments. Never used by a pilot.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { hash } from './an313-receipts.mjs';
import { index, panel, compare, audit, archive, path, arms, repeatArms } from './an752-audit.mjs';
const json = (name) => JSON.parse(readFileSync(path(name + '.json'), 'utf8'));
const sum = (xs, f) => xs.reduce((a, x) => a + Number(f(x)), 0);
const methodSet = (g) => [...new Set(g.simulations.map((s) => s.rule.slice(8)))];
const verifyReplay = (run, games, name = arms.compose, reference = arms.base, choice = 'all') => {
  assert.equal(run.name, name);
  assert.equal(run.reference, reference);
  assert.equal(run.choice, choice);
  assert.equal(run.records.length, games.size);
  assert.equal(new Set(run.records.map((t) => t.code)).size, games.size);
  for (const r of run.records) {
    const g = games.get(r.code);
    assert.equal(g.source, run.source);
    const reached = g.native.slice(0, g.won).map((_, j) => sum(g.native.slice(0, j + 1), (v) => v));
    assert.deepEqual(r, { code: g.code, hash: g.hash, won: g.won, state: g.state, steps: g.steps, reached });
  }
  return {
    games: run.records.length,
    gestures: sum(run.records, (r) => r.steps),
    wins: sum(run.records, (r) => r.state === 'WIN'),
    levels: sum(run.records, (r) => r.won),
  };
};
const contrasts = {
  lines: 'immediate',
  capture: 'immediate',
  refuge: 'immediate',
  map: 'no-detours',
  orbit: 'no-detours',
  phase: 'uncalibrated',
  stencils: 'no-reuse',
};
const verifyAblations = (data, records, base, composed, extra, combined = false) => {
  const labels = ['native', 'withdraw', 'rename', 'reflect', 'unseen', 'probe'];
  if (combined) labels.push('joint');
  const key = (code, variant) => code + '/' + variant;
  const variants = new Map(records.map((r) => [key(r.code, r.variant), r]));
  assert.equal(variants.size, records.length);
  const expected = extra.map((code) => {
    const g = composed.get(code);
    const skills = methodSet(g);
    const restriction = skills.length === 1 ? contrasts[skills[0]] : undefined;
    const row = { code, skills, ...(restriction ? { restriction } : {}) };
    const { budgets } = panel.find((p) => p.code === code);
    for (const a of labels) {
      if (a === 'probe' && !restriction) continue;
      const r = variants.get(key(code, a));
      assert.equal(r.source, data.source);
      assert.equal(r.levels, g.levels);
      assert.equal(r.won === g.levels, r.state === 'WIN');
      assert.equal(r.steps, r.controls.length);
      assert.equal(r.hash, hash(r.controls));
      assert.equal(r.native.length, Math.min(r.won + 1, r.levels));
      assert.equal(
        sum(r.native, (n) => n),
        r.steps,
      );
      assert.equal(
        sum(Object.values(r.methods), (n) => n),
        r.steps,
      );
      let start = 0;
      for (const [j, n] of r.native.entries()) {
        assert.ok(Number.isSafeInteger(n) && n >= 0 && n <= budgets[j]);
        assert.ok(r.controls.slice(start, start + n).every((t) => t.level === j + 1));
        start += n;
      }
      const domain = a === 'joint' ? 'AN753/joint' : a === 'unseen' ? 'AN753/test' : 'I1';
      assert.equal(
        r.seed,
        parseInt(
          createHash('sha256')
            .update(domain + '/' + code)
            .digest('hex')
            .slice(0, 8),
          16,
        ),
      );
      if (domain === 'I1') assert.equal(r.opening, g.opening);
      assert.equal(
        r.control,
        a === 'probe' ? restriction : a === 'withdraw' ? skills.map((s) => '-' + s).join(',') : 'all',
      );
      assert.deepEqual(r.disabled, a === 'withdraw' ? skills : []);
      if (a === 'native') {
        assert.equal(r.hash, g.hash);
        assert.equal(r.won, g.won);
      }
      if (a === 'withdraw') assert.ok(skills.every((s) => !r.methods['compose-' + s]));
      row[a] = r.won;
    }
    return row;
  });
  assert.deepEqual(data.comparison, expected);
  assert.equal(
    variants.size,
    (labels.length - 1) * extra.length + expected.filter((r) => r.restriction).length,
  );
  const totals = {};
  for (const label of labels) {
    const rs = records.filter((g) => g.variant === label);
    totals[label] = {
      n: rs.length,
      games: sum(rs, (g) => g.state === 'WIN'),
      levels: sum(rs, (g) => g.won),
      steps: sum(rs, (g) => g.steps),
      changedOpenings: sum(rs, (g) => g.opening !== composed.get(g.code).opening),
      identical: sum(rs, (g) => g.hash === composed.get(g.code).hash),
      historical: sum(rs, (g) => g.hash === base.get(g.code).hash),
    };
  }
  assert.deepEqual(data.totals, totals);
  return totals;
};
// Compare the first different action only after an identical native prefix.
// Later outcomes are effects of whole policies, not of that one action alone.
function contrastOutcomes(records, compose) {
  return records
    .filter((t) => t.variant === 'probe' || t.variant === 'withdraw')
    .map((t) => {
      const g = compose.get(t.code);
      const n = Math.min(g.controls.length, t.controls.length);
      let i = 0;
      for (; i < n; i++) {
        const a = g.controls[i],
          b = t.controls[i];
        if (a.action !== b.action || a.point?.x !== b.point?.x || a.point?.y !== b.point?.y) break;
        assert.deepEqual(a, b);
      }
      const prev = i === 0 ? g.opening : g.controls[i - 1].after;
      const decision = g.simulations.find((s) => s.ticket === 'solo/' + (i + 1));
      const until = Math.min(t.won, g.won);
      const costs = (arm) => sum(arm.native.slice(0, until), (v) => v);
      const changed = i < n;
      const response = g.controls.findIndex((step, j) => j < n && step.after !== t.controls[j].after);
      return {
        code: t.code,
        control: t.control,
        won: [g.won, t.won],
        matchedWinningLevels: until,
        costs: [costs(g), costs(t)],
        commonPrefix: i,
        firstDifferentReturn: response < 0 ? null : response + 1,
        divergence: changed
          ? {
              level: g.controls[i].level,
              before: prev,
              hypothesis: decision?.hypothesis ?? null,
              differentReturns: g.controls[i].after !== t.controls[i].after,
            }
          : null,
      };
    });
}
function crossCheckVariants(records) {
  const replay = json('AN753-variants-replay');
  const unique = new Map();
  assert.equal(replay.source, records[0].source);
  assert.equal(records.length, replay.proofs.length);
  for (const [i, g] of records.entries()) {
    const { code, variant, seed, won, state, steps, hash } = g;
    assert.deepEqual(replay.proofs[i], { code, variant, seed, won, state, steps, hash });
    unique.set([code, seed, g.opening, hash].join('/'), steps);
  }
  assert.equal(unique.size, replay.distinct);
  assert.equal(
    sum([...unique.values()], (v) => v),
    replay.nativeReturns,
  );
  return { variants: records.length, distinct: replay.distinct, nativeReturns: replay.nativeReturns };
}
function validateContacts(games, source) {
  const { campaign, source: commit, reports } = json('AN753-crossings');
  assert.equal(campaign, repeatArms.compose);
  assert.equal(commit, source);
  const keys = [...games.values()]
    .filter((g) => g.simulations?.some((t) => t.hypothesis === 'revise-links'))
    .map((g) => g.code);
  assert.deepEqual(
    reports.map((g) => g.code),
    keys,
  );
  for (const r of reports) {
    const g = games.get(r.code),
      sims = new Map(g.simulations.map((t) => [Number(t.ticket.split('/')[1]), t]));
    const applications = [...sims.entries()].filter(([, t]) => t.rule === 'compose-map');
    assert.equal(applications.length, r.applications);
    assert.ok(r.distinctExits >= 2 && r.distinctExits <= r.source.length);
    for (const t of r.source) {
      assert.equal(t.after, g.controls[t.step - 1].after);
      assert.equal(t.level, g.controls[t.step - 1].level);
      assert.ok(t.flags > 0 && t.step < applications[0][0]);
    }
    assert.ok(applications.every(([, t]) => t.learned === r.source.length));
    assert.equal(r.contacts.length, applications.filter(([, t]) => t.hypothesis === 'revise-links').length);
    for (const t of r.contacts) {
      assert.equal(t.after, g.controls[t.step - 1].after);
      assert.equal(t.level, g.controls[t.step - 1].level);
      assert.equal(sims.get(t.step)?.hypothesis, 'revise-links');
      assert.equal(sims.get(t.step)?.outcome, 'confirmed');
      assert.ok(t.changed && g.controls[t.step - 1].changed);
      if (t.viaPassage) assert.ok(t.flags > 0);
      for (const [j, i] of t.approach.entries()) {
        assert.equal(i, t.step - t.approach.length + j);
        assert.equal(sims.get(i)?.hypothesis, 'approach-marker');
        assert.equal(sims.get(i)?.outcome, 'confirmed');
      }
    }
  }
}
function addFrontier(b, open) {
  const failed = b.controls.filter((t) => t.level === b.won + 1);
  const updates = sum(failed, (t) => t.changed),
    distinct = new Set(failed.map((t) => t.after)).size;
  if (!b.complete) {
    open.games++;
    open.zeroLevels += Number(!b.won);
    open.actions += failed.length;
    open.changed += updates;
    open.atLeastOneChange += Number(updates > 0);
    open.changedAtLeast90 += Number(failed.length > 0 && updates * 10 >= failed.length * 9);
    open.atMostFourReturns += Number(distinct <= 4);
    open.reasons[b.reason] = (open.reasons[b.reason] ?? 0) + 1;
  }
  return [b.reason, failed.length, updates, distinct];
}
export function check() {
  const report = audit(),
    finalReport = audit(repeatArms);
  assert.deepEqual(json('AN753-audit'), finalReport);
  assert.deepEqual(json('AN752-audit'), report);
  assert.equal(panel.length, 138);
  assert.equal(
    sum(panel, (g) => g.levels),
    931,
  );
  const { base, compose, revision, both } = Object.fromEntries(
    Object.entries(arms).map(([k, v]) => [k, index(v)]),
  );
  const replay = verifyReplay(json('AN752-replay'), compose);
  const extra = report.comparison.composition.gained;
  const pilotStudy = verifyAblations(json('AN753'), archive('AN753'), base, compose, extra);
  const currentRevision = index(repeatArms.revision),
    currentBoth = index(repeatArms.both);
  const additional = new Map(compare(compose, both).gained.map((c) => [c, both.get(c)]));
  const addedByRevision = verifyReplay(
    json('AN752-both-replay'),
    additional,
    arms.both,
    arms.compose,
    'additional',
  );
  const combinedReplay = verifyReplay(
    json('AN753-both-replay'),
    currentBoth,
    repeatArms.both,
    repeatArms.compose,
  );
  const rerun = index(repeatArms.compose);
  const control = index(repeatArms.base);
  const variants = archive('AN753-final');
  const checks = json('AN753-final');
  const probes = verifyAblations(checks, variants, control, rerun, extra, true);
  const independent = crossCheckVariants(variants);
  const changes = contrastOutcomes(variants, rerun);
  const origin = compare(base, control);
  assert.deepEqual(compare(control, rerun), report.comparison.composition);
  assert.equal(checks.source, rerun.values().next().value.source);
  const repeated = compare(compose, rerun);
  const repeatSource = rerun.values().next().value.source;
  validateContacts(rerun, repeatSource);
  const costs = { before: 0, after: 0, common: 0, cheaper: 0, equal: 0, dearer: 0 };
  const outcomes = { credit: 0, confirmed: 0, refuted: 0, change: 0, still: 0 };
  const newlyWon = { levels: 0, gestures: 0, proposals: 0, credits: 0 };
  const open = {
    games: 0,
    zeroLevels: 0,
    actions: 0,
    changed: 0,
    atLeastOneChange: 0,
    changedAtLeast90: 0,
    atMostFourReturns: 0,
    reasons: {},
  };
  const openCombined = structuredClone(open);
  const csv = [
    [
      'jeu',
      'groupe',
      'niveaux',
      'HID13_final',
      'ensemble_final',
      'gain_final',
      'etat_final',
      'gestes_HID13_final',
      'gestes_ensemble_final',
      'temoin',
      'composition',
      'gain',
      'gestes_temoin',
      'gestes_composition',
      'gestes_communs_avant',
      'gestes_communs_apres',
      'HID13_initial',
      'ensemble_initial',
      'etat_composition',
      'competences',
      'decisions',
      'trajectoire_identique',
      ...['composition', 'ensemble_final'].flatMap((side) =>
        ['motif_arret', 'gestes_echec', 'images_modifiees_echec', 'retours_distincts_echec'].map(
          (k) => k + '_' + side,
        ),
      ),
    ],
  ];
  for (const { code, group, levels } of panel) {
    const a = base.get(code),
      b = compose.get(code),
      r = rerun.get(code);
    const n = Math.min(a.won, b.won),
      cost = (g) => sum(g.native.slice(0, n), (v) => v);
    const s = b.simulations ?? [];
    assert.equal(r.source, repeatSource);
    const t = control.get(code);
    assert.equal(t.source, repeatSource);
    assert.deepEqual(t.configuration, a.configuration);
    assert.equal(t.hash, a.hash);
    assert.equal(t.won, a.won);
    assert.deepEqual(r.configuration, b.configuration);
    assert.equal(r.hash, b.hash);
    assert.equal(r.won, b.won);
    assert.deepEqual(r.methods, b.methods);
    assert.deepEqual(r.simulations, b.simulations);
    for (const t of s) outcomes[t.outcome]++;
    if (extra.includes(code)) {
      const after = cost(b);
      newlyWon.levels += b.won - n;
      newlyWon.gestures += b.steps - after;
      for (const t of s)
        if (Number(t.ticket.split('/')[1]) > after) {
          newlyWon.proposals++;
          if (t.outcome === 'credit') newlyWon.credits++;
        }
      costs.common += n;
      costs.before += cost(a);
      costs.after += cost(b);
      for (let i = 0; i < n; i++)
        costs[b.native[i] === a.native[i] ? 'equal' : b.native[i] < a.native[i] ? 'cheaper' : 'dearer']++;
    }
    const h = currentRevision.get(code),
      j = currentBoth.get(code);
    csv.push([
      code,
      group,
      levels,
      h.won,
      j.won,
      j.won - h.won,
      j.state,
      h.steps,
      j.steps,
      a.won,
      b.won,
      b.won - a.won,
      a.steps,
      b.steps,
      cost(a),
      cost(b),
      revision.get(code).won,
      both.get(code).won,

      b.state,
      s.length ? methodSet(b).join('+') : '',
      s.length,
      Number(b.hash === a.hash),
      ...addFrontier(b, open),
      ...addFrontier(j, openCombined),
    ]);
  }
  return {
    csv: csv.map((row) => row.join(',')).join('\n') + '\n',
    summary: {
      source: report.source,
      replay,
      repeatSource,
      addedByRevision,
      combinedReplay,
      withRevision: finalReport.comparison.compositionWithHid,
      identicalRepetitions: repeated.sameTrajectories,
      identicalControls: origin.sameTrajectories,
      costs,
      outcomes,
      newlyWon,
      open,
      openCombined,
      pilotStudy,
      probes,
      independent,
      changes,
    },
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { csv, summary } = check();
  const data = JSON.stringify(summary, null, 2) + '\n';
  for (const [name, text] of [
    ['AN753-panel.csv', csv],
    ['AN753-check.json', data],
  ]) {
    if (process.argv.includes('--write')) writeFileSync(path(name), text);
    else assert.equal(readFileSync(path(name), 'utf8').replaceAll('\r\n', '\n'), text);
  }
  console.log(summary.replay, summary.costs, summary.outcomes, summary.identicalRepetitions);
}

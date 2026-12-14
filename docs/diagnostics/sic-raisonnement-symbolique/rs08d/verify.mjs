import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
const root = process.argv[2];
const path = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(p, 'utf8').trim();
const revision = 'dbbcf2476f5beedafd440d899109ae1c2a877efc';
const reference = read(path('../rs05y/niveaux.csv'))
  .split(/\r?\n/)
  .slice(1)
  .map((r) => r.split(','));
const receipts = {
  SS10: 'M/corrected',
  SS11: 'M/complete-complet',
  SS12: 'M/complete-complet',
  SS13: 'Y/complete',
  SS14: 'M/complete-complet',
  SS15: 'V/confirm',
  PRSM: 'M/complete-complet',
};
const action = (e) => [e.action.id, e.action.data?.x ?? null, e.action.data?.y ?? null];
const chosen = (e) => ({
  level: e.level,
  action: action(e),
  source: e.ref,
  strategy: e.strategy,
  reader: e.family,
});
const difference = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
const games = [];
const progress = process.argv.includes('--progress');
if (progress) assert.ok(!process.argv.includes('--write'));
for (const [code, dir] of Object.entries(receipts)) {
  const recorded = reference.filter((row) => row[0] === code);
  const prior = JSON.parse(read(join(root, dir, code + '-observe.json')));
  const interrupted = code === 'SS14';
  const receipt = join(root, '08D', code + '-active.json' + (interrupted ? '.error' : ''));
  if (progress && !existsSync(receipt)) continue;
  const r = JSON.parse(read(receipt));
  assert.equal(r.revision, revision);
  assert.equal(r.code, code);
  assert.equal(r.mode, 'active');
  assert.equal(r.workers, 1);
  assert.equal(r.cap, Number(recorded[0][3]));
  assert.equal(prior.cap, r.cap);
  assert.equal(prior.revision, recorded[0][2]);
  assert.equal(prior.levels.length, recorded.length);
  for (const [i, l] of prior.levels.entries()) {
    assert.deepEqual(
      [l.level, l.actions, l.undo, l.reset, Number(l.won)],
      [4, 5, 6, 7, 9].map((k) => Number(recorded[i][k])),
    );
    assert.deepEqual([l.trace, l.tickets], recorded[i].slice(-2));
  }
  assert.equal(prior.mode, 'observe');
  const { events, openings } = r.audit,
    old = prior.experiment.decisions;
  assert.deepEqual(
    events,
    read(join(root, '08D', code + '.actions'))
      .split(/\r?\n/)
      .map(JSON.parse),
  );
  assert.equal(r.credit, r.levels.filter((l) => l.won).length);
  assert.equal(
    events.length,
    r.levels.reduce((s, l) => s + l.actions, 0),
  );
  assert.equal(events[0].level, 1);
  assert.ok(events.every((e) => e.digest && e.ref && e.family));
  assert.ok(
    r.levels.every(
      (l, i) =>
        l.level === i + 1 &&
        l.actions <= r.cap &&
        l.actions === events.filter((e) => e.level === l.level).length,
    ),
  );
  if (interrupted) {
    assert.match(r.message, /Native retained state requires explicit JSON values/);
    assert.equal(r.credit, 1);
    assert.equal(events.length, 244);
    assert.deepEqual(events.map(chosen), old.slice(0, events.length).map(chosen));
    assert.equal(r.levels[0].trace, prior.levels[0].trace);
  } else
    assert.ok(
      r.credit === r.target || (!r.levels.at(-1).won && r.levels.at(-1).actions === r.cap),
      code + ' unexplained stop ' + r.reason,
    );
  const idCounts = {},
    atAction = {};
  for (const q of openings) {
    const key = q.id;
    assert.ok(q.count > 0);
    assert.ok(
      [
        ...expectedCoherences(
          q.source,
          q.evidence.map((terms) => ({ source: q.source, terms })),
          key,
        ),
      ].some((x) => x.id === key && x.status === 'possible'),
    );
    idCounts[key] = (idCounts[key] ?? 0) + 1;
  }
  for (const e of events) for (const id of e.questions) atAction[id] = (atAction[id] ?? 0) + 1;
  const i = events.findIndex(
    (e, j) => j >= old.length || difference(action(e), action(old[j])) || e.level !== old[j].level,
  );
  const first =
    i < 0
      ? null
      : {
          step: i + 1,
          prior: old[i] ? chosen(old[i]) : null,
          now: chosen(events[i]),
          questions: events[i].questions,
          sameInput: old[i]?.ref === events[i].ref,
        };
  const mismatch = events.findIndex((e, j) => e.ref !== old[j]?.ref);
  const used = Object.fromEntries(
    Object.entries(r.relations.counts).filter(([, v]) => v.activated || v.applied || v.proposed),
  );
  const stats = {};
  for (const e of events) stats[e.family] = (stats[e.family] ?? 0) + 1;
  const compact = (run) => ({
    credit: run.credit,
    actions: run.levels.reduce((s, l) => s + l.actions, 0),
    wonCost: run.levels.reduce((s, l) => s + (l.won ? l.actions + l.undo + l.reset : 0), 0),
    levels: run.levels.map((l) => [l.actions, l.undo, l.reset, Number(l.won)]),
  });
  games.push({
    code,
    cap: r.cap,
    pilot: prior.revision,
    reference: compact(prior),
    common: compact(r),
    reason: r.reason,
    ...(interrupted ? { error: r.message, nextPilotCommand: chosen(old[events.length]) } : {}),
    first,
    firstObservationChange: mismatch < 0 ? null : mismatch + 1,
    sameTrace: interrupted ? null : prior.trace === r.trace,
    sameTickets: interrupted ? null : prior.tickets === r.tickets,
    readers: stats,
    observationsWithQuestions: idCounts,
    atAction,
    firstExamples: Object.fromEntries(
      Object.keys(atAction).map((id) => {
        const i = events.findIndex((e) => e.questions.includes(id));
        const witness = openings.find((t) => t.id === id && t.source === events[i].ref);
        assert.ok(witness && witness.afterCommands <= i);
        return [id, { at: i + 1, source: witness.source, evidence: witness.evidence }];
      }),
    ),
    comparisonByLevel: r.levels.map((l, j) => ({
      level: l.level,
      samePhysicalTrace: interrupted && !l.won ? null : l.trace === prior.levels[j]?.trace,
      samePlanTrace: interrupted && !l.won ? null : l.tickets === prior.levels[j]?.tickets,
      firstQuestionAtDispatch: events.find((e) => e.level === l.level)?.questions,
      opened: [...new Set(events.filter((e) => e.level === l.level).flatMap((e) => e.questions))].sort(),
    })),
    relationCounts: used,
    coverage: r.relations.coverage?.counts,
    trace: r.trace,
    tickets: r.tickets,
    memory: r.memory ?? null,
    levels: r.levels,
    peakKiB: r.peakKiB ?? null,
  });
}
if (!progress)
  assert.equal(
    games.reduce((s, g) => s + g.reference.credit, 0),
    31,
  );
const totals = Object.fromEntries(
  ['reference', 'common'].map((type) => [
    type,
    Object.fromEntries(
      ['credit', 'wonCost', 'actions'].map((k) => [k, games.reduce((s, g) => s + g[type][k], 0)]),
    ),
  ]),
);
const questions = Array.from({ length: 28 }, (_, i) => {
  const id = 'C' + String(i + 1).padStart(2, '0');
  return {
    id,
    observations: games.reduce((s, g) => s + (g.observationsWithQuestions[id] ?? 0), 0),
    atDispatch: games.reduce((s, g) => s + (g.atAction[id] ?? 0), 0),
    games: games.filter((g) => g.atAction[id]).map((g) => g.code),
    atFirstDifference: games.filter((g) => g.first?.questions.includes(id)).map((g) => g.code),
  };
});
if (!progress) {
  assert.equal(totals.reference.wonCost, 1549);
  assert.equal(totals.common.credit, 19);
  assert.equal(totals.common.wonCost, 806);
  for (const g of games) {
    assert.ok(!g.first || g.first.sameInput);
    assert.ok(g.levels.every((l, i) => !l.won || g.comparisonByLevel[i].samePhysicalTrace));
  }
}
const digest = (p) =>
  createHash('sha256')
    .update(readFileSync(path(p)))
    .digest('hex');
const result = {
  revision,
  observer: digest('native.mjs'),
  runner: digest('../rs05k3/levels.mjs'),
  totals,
  questions,
  games,
};
if (process.argv.includes('--write'))
  writeFileSync(path('resultat.json'), JSON.stringify(result, null, 2) + '\n');
else if (!progress) assert.deepEqual(JSON.parse(read(path('resultat.json'))), result);
console.table(
  games.map((g) => ({
    code: g.code,
    pilot: g.reference.credit,
    active: g.common.credit,
    first: g.first?.step,
    opened: Object.keys(g.observationsWithQuestions).join(','),
    trace: g.sameTrace,
  })),
);

// Summarize traces without publishing frames or individual commands.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [arms, controls, out, variants = arms, follow = arms] = process.argv.slice(2);
assert.ok(arms && controls && out);
const load = (file) => JSON.parse(readFileSync(file, 'utf8'));
const earlier = load(new URL('./m03.json', import.meta.url));
const ticket = (t) => JSON.stringify([t.actionRef, t.data, t.frame, t.after, t.credits]);
function read(dir, arm, game) {
  const base = join(dir, arm + '-' + game);
  const rows = readFileSync(base + '.audit', 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse);
  const report = load(base + '.json')[game],
    tickets = rows.filter((r) => r.kind === 'ticket');
  assert.equal(report.authority, tickets.length);
  assert.equal(report.actions, tickets.length);
  assert.equal(report.levels, tickets.at(-1).credits);
  assert.equal(
    report.trace,
    createHash('sha256')
      .update('[' + tickets.map(ticket).join(',') + ']')
      .digest('hex'),
  );
  assert.ok(tickets.every((t) => t.level === 1));
  const { actions, levels, trace, reason } = report;
  return { summary: { actions, levels, trace, reason }, tickets, rows };
}
const { tickets, rows } = read(arms, 'full', 'SS12');
const position = new Map(tickets.map((t, i) => [t.observationRef, i + 1]));
function at(ref) {
  assert.ok(position.has(ref));
  return position.get(ref);
}
function shared(other, reference = tickets) {
  let n = 0;
  while (n < Math.min(reference.length, other.length) && ticket(reference[n]) === ticket(other[n])) n++;
  return n;
}
const result = {
  game: 'SS12',
  level: 1,
  mode: 'sic',
  budget: 240,
  comparisons: {},
  simulations: rows
    .filter((r) => r.kind === 'preview')
    .map((r) => ({
      beforeCommand: at(r.source),
      movements: r.steps,
      includingSelections: r.cost,
      transfers: r.projected,
    })),
  observations: rows
    .filter((r) => r.kind === 'review' && (r.separate || r.pivot || r.projected || r.layers))
    .map((r) => ({
      command: at(r.before),
      separateChange: r.separate,
      loadsOnSupports: r.layers,
      pivotMoved: r.pivot,
      targets: r.projected,
      forecastConfirmed: r.expected === r.actual,
      compatible: r.kept,
    })),
  controls: {},
};
for (const arm of ['full', 'preview', 'repair', 'layer', 'pivot', 'roles']) {
  const run = read(arms, arm, 'SS12');
  result.comparisons[arm] = { ...run.summary, commonPrefixWithFull: shared(run.tickets) };
}
for (const game of ['SS06', 'SS13', 'SS15', 'SS18', 'HDLE', 'PRSM', 'SS17', 'SS20']) {
  const { summary } = read(controls, 'full', game);
  result.controls[game] = {
    ...summary,
    ...(earlier[game] ? { sameTraceAsM03: earlier[game].trace === summary.trace } : {}),
  };
}
result.interfaces = {};
for (const variant of ['palette', 'reflection', 'controls', 'palette-controls']) {
  const run = read(variants, variant, 'SS12');
  result.interfaces[variant] = {
    ...run.summary,
    distinctFirstImage: run.tickets[0].frame !== tickets[0].frame,
    identicalActionSequence:
      run.tickets.length === tickets.length &&
      run.tickets.every(
        (t, i) =>
          t.actionRef === tickets[i].actionRef && JSON.stringify(t.data) === JSON.stringify(tickets[i].data),
      ),
    transfersObserved: run.rows.filter(
      (x) => x.kind === 'review' && x.projected && x.kept.includes('reflect'),
    ).length,
  };
  if (variant.includes('controls')) {
    const previous = read(variants, 'input-' + variant, 'SS12');
    assert.equal(run.tickets[0].frame, previous.tickets[0].frame);
    result.interfaces[variant].withoutAxisOrder = {
      ...previous.summary,
      commonPrefix: shared(previous.tickets, run.tickets),
      simulationsRetained: previous.rows.filter((r) => r.kind === 'preview').length,
    };
  }
}
function nextStudy(arm) {
  const after = join(follow, arm + '-SS12');
  const total = load(after);
  const events = readFileSync(after + '.audit', 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse);
  const issued = events.filter((r) => r.kind === 'ticket');
  assert.equal(shared(issued), tickets.length);
  assert.equal(issued.length, total.authority);
  const next = issued.filter((t) => t.level === 2);
  const index = new Map(next.map((t, i) => [t.observationRef, i + 1]));
  const readings = events.filter((r) => r.kind === 'review' && index.has(r.before));
  assert.ok(next.every((t, i) => i === 0 || next[i - 1].after === t.frame));
  const seen = new Set([next[0].frame]);
  let lastNewFrame = 0;
  for (const [i, t] of next.entries()) {
    if (!seen.has(t.after)) lastNewFrame = i + 1;
    seen.add(t.after);
  }
  const tail = next.slice(next.findLastIndex((t) => t.actionRef !== 'ACTION6') + 1);
  const repeatedPair =
    tail.length >= 4 &&
    tail.length % 2 === 0 &&
    ticket(tail[0]) !== ticket(tail[1]) &&
    tail.every((t, i) => ticket(t) === ticket(tail[i % 2]));
  const pause = events.find((r) => r.kind === 'pause' && index.has(r.source));
  const choices = new Map(events.filter((r) => r.kind === 'choice').map((r) => [r.source, r]));
  const decisions = tail.map((t) => choices.get(t.observationRef));
  const observed = (kind) => events.filter((r) => r.kind === kind && index.has(r.source));
  const blocked = observed('setupFailure');
  const contacts = observed('objectReturn');
  for (const r of [...blocked, ...contacts]) {
    const i = index.get(r.source) - 1;
    assert.equal(next[i].actionRef === 'ACTION6', r.kind === 'setupFailure');
    if (i + 1 < next.length) assert.equal(next[i + 1].observationRef, r.after);
  }
  const summary = {
    fromLevel: 1,
    firstLevelIdentical: true,
    totalCommands: total.actions,
    levelTwoCommands: next.length,
    levelsWon: total.levels,
    reason: total.reason,
    comparisons: readings.length,
    correct: readings.filter((r) => r.expected === r.actual).length,
    trace: createHash('sha256')
      .update('[' + next.map(ticket).join(',') + ']')
      .digest('hex'),
    frames: seen.size,
    rejectedPreparations: blocked.length,
    repeatedRejections: blocked.filter((r) => r.repeated).length,
    changedMarkAfterSelection: blocked.filter((r) => r.reachedActor && r.changedMark).length,
    firstChangedMarkAfterSelection: index.get(blocked.find((r) => r.reachedActor && r.changedMark)?.source),
    executedObjectTests: contacts.length,
    testsChangingMark: contacts.filter((r) => r.changed).length,
    lastNewFrame,
    clicks: next.filter((t) => t.actionRef === 'ACTION6').length,
    finalClicks: tail.length,
    finalClickFrames: new Set(tail.flatMap((t) => [t.frame, t.after])).size,
    repeatedPairs: repeatedPair ? tail.length / 2 : 0,
    ...(pause && {
      motionPaused: {
        command: index.get(pause.source),
        proposed: pause.proposed,
        inherited: pause.inherited,
        reflectors: pause.reflectors,
        gates: pause.gates,
      },
    }),
    finalDecisions: {
      observed: decisions.filter(Boolean).length,
      selectionsForContact: decisions.filter(
        (r) => r?.selected && r.contact && r.purpose === 'test_observed_object_interaction',
      ).length,
      repetitionAlreadyKnown: decisions.filter((r) => r?.attempted).length,
      onlySelectionAvailable: decisions.filter((r) => r?.alternatives === 1 && r.selected).length,
    },
    firstUseByRole: Object.fromEntries(
      [...new Set(readings.flatMap((r) => (r.offered.length === 1 ? [r.offered[0].model] : [])))].map((k) => [
        k,
        index.get(readings.find((r) => r.offered.length === 1 && r.offered[0].model === k).before),
      ]),
    ),
  };
  return { next, summary, contacts: contacts.map((r) => ({ at: index.get(r.source), changed: r.changed })) };
}
const current = nextStudy('next');
const previous = nextStudy('setup');
const commonPrefix = shared(current.next, previous.next);
const since = (study) => study.contacts.filter((c) => c.at > commonPrefix);
result.nextLevel = {
  ...current.summary,
  withoutSetupMemory: previous.summary,
  commonPrefix,
  objectTestsAfterPrefix: since(current).length,
  objectTestsChangingMarkAfterPrefix: since(current).filter((c) => c.changed).length,
  objectTestsWithoutMemoryAfterPrefix: since(previous).length,
};
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');

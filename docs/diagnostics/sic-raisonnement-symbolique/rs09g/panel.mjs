import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const d = (name) => new URL(name, import.meta.url);
const read = (name) => JSON.parse(readFileSync(d(name + '.json')));
const save = (name, data) => writeFileSync(d(name + '.json'), JSON.stringify(data, null, 2) + '\n');
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const pilot = readFileSync(d('../rs05y/niveaux.csv'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => line.split(','));
const before = read('../rs08d/resultat'),
  codebase = 'a00b6012a65a50f8f9dd916472b967b740b56862';
const codes = [...new Set(pilot.map((r) => r[0]))];
const sum = (items, key) => items.reduce((a, b) => a + key(b), 0);
const cost = (t) => t.actions + t.undo + t.reset;
const input = (folder, code) => join(folder, code === 'SS11' ? '09F/linked' : '09G/frozen', code);
const sizes = (items) =>
  Object.fromEntries(Object.entries(Object.groupBy(items, (x) => x)).map(([k, v]) => [k, v.length]));
const ids = Array.from({ length: 28 }, (_, i) => 'C' + String(i + 1).padStart(2, '0'));
const latest = {
  SS10: before.games.find((t) => t.code === 'SS10'),
  SS11: read('../rs09d/passages').summary,
  SS12: before.games.find((t) => t.code === 'SS12'),
  SS13: read('../rs08k/resultat').find((t) => t.code === 'SS13'),
  SS14: read('../rs08e/resultat'),
  SS15: read('../rs09e/resultats').find((t) => t.code === 'SS15'),
  PRSM: before.games.find((t) => t.code === 'PRSM'),
};
export function load(folder, code) {
  const prefix = input(folder, code),
    result = prefix + '-active.json';
  const { revision, mode, workers, reason, cap, levels, trace, tickets, credit, audit, relations, harness } =
    JSON.parse(readFileSync(result));
  assert.deepEqual([revision, mode, workers], [codebase, 'active', 1]);
  assert.ok(['target_levels_completed', 'level_action_budget'].includes(reason));
  assert.equal(
    audit.events.length,
    sum(levels, (t) => t.actions),
  );
  const events = readFileSync(prefix + '.actions', 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
  assert.deepEqual(events, audit.events);
  const bySource = new Map();
  for (const entry of audit.openings) {
    const set = bySource.get(entry.source) ?? new Set();
    assert.ok(!set.has(entry.id));
    set.add(entry.id);
    bySource.set(entry.source, set);
  }
  const coincident = events.flatMap((e) => e.questions);
  const perLevel = levels.map((l) => {
    const part = events.filter((t) => t.level === l.level);
    assert.equal(part.length, l.actions);
    const frames = part.map((t) => t.ref.split(':frame:')[1]);
    return {
      ...l,
      questions: sizes(part.flatMap((t) => t.questions)),
      opened: part.filter((t) => t.questions.length).length,
      continued: part.filter((t) => t.index > 0).length,
      frames: new Set(frames).size,
      strategies: sizes(part.map((t) => t.strategy)),
      readers: sizes(part.map((t) => t.family)),
    };
  });
  const coverage = ids.flatMap((id) => {
    const opened = audit.openings.filter((t) => t.id === id).length;
    const onTicket = coincident.filter((q) => q === id).length;
    const counts = relations.impact.counts[id];
    if (!opened && !onTicket && !counts?.read && !counts?.executed) return [];
    return [{ id, opened, onTicket, ...counts }];
  });
  const impact = {
    executed: relations.impact.executed,
    compared: relations.impact.compared,
    decisive: relations.impact.decisive,
  };
  return {
    code,
    revision,
    mode,
    workers,
    cap,
    credit,
    reason,
    trace,
    tickets,
    levels: perLevel,
    coverage,
    impact,
    digests: { receipt: sha(result), actions: sha(prefix + '.actions'), harness },
  };
}
export function compare(panel) {
  const rows = panel.map((run) => {
    const { code, levels } = run;
    assert.equal(run.revision, codebase);
    assert.equal(levels.filter((z) => z.won).length, run.credit);
    assert.equal(levels.at(-1).trace, run.trace);
    assert.equal(levels.at(-1).tickets, run.tickets);
    const reference = pilot.filter((r) => r[0] === code);
    assert.ok(reference.every((r) => Number(r[3]) === run.cap));
    const old = before.games.find((x) => x.code === code),
      recent = latest[code];
    const won = reference.filter((r) => r[9] === '1').map((r) => +r[4]);
    const kept = levels.filter((l) => l.won && won.includes(l.level));
    const count = levels.filter((l) => l.won && !won.includes(l.level));
    const missing = won.filter((i) => !levels[i - 1]?.won);
    const blocked = levels.find((l) => !l.won);
    const comparable = reference.filter((r) => kept.some((l) => l.level === +r[4]));
    const checks = levels.map((t) => {
      const prev = recent.levels[t.level - 1];
      return {
        level: t.level,
        trace: prev ? t.trace === prev.trace : null,
        tickets: prev ? t.tickets === prev.tickets : null,
      };
    });
    return {
      code,
      reference: won.length,
      commonBefore: old.levels.filter((l) => l.won).length,
      credit: run.credit,
      kept: kept.length,
      missing,
      extra: count.map((t) => t.level),
      costWon: sum(kept, cost) + sum(count, cost),
      costKept: sum(kept, cost),
      pilotSameLevels: sum(comparable, (r) => +r[8]),
      extraCost: sum(count, cost),
      attempt: blocked ? { level: blocked.level, cost: cost(blocked) } : null,
      controls: sum(levels, (z) => z.reset + z.undo),
      continued: sum(levels, (z) => z.continued),
      actions: sum(levels, (z) => z.actions),
      prior: recent.revision ?? before.revision,
      checks,
      duration: levels.at(-1).elapsedMs,
    };
  });
  const totals = {};
  for (const key of [
    'reference',
    'commonBefore',
    'kept',
    'credit',
    'costWon',
    'costKept',
    'pilotSameLevels',
    'extraCost',
    'actions',
    'controls',
    'continued',
    'duration',
  ])
    totals[key] = sum(rows, (r) => r[key]);
  const matrix = ids.map((id) => {
    const results = panel.flatMap((g) =>
      g.coverage.filter((t) => t.id === id).map((t) => ({ ...t, code: g.code })),
    );
    const row = { id };
    for (const key of ['opened', 'onTicket', 'read', 'proposed', 'executed', 'compared', 'decisive'])
      row[key] = {
        n: sum(results, (r) => r[key] ?? 0),
        games: results.filter((r) => r[key] > 0).map((r) => r.code),
      };
    return row;
  });
  return { rows, totals, matrix };
}
if (process.argv[1]?.endsWith('panel.mjs')) {
  const root = process.argv[2],
    available = root ? codes.filter((g) => existsSync(input(root, g) + '-active.json')) : codes;
  const results = root ? available.map((c) => load(root, c)) : read('sessions');
  const comparison = compare(results);
  console.table(
    comparison.rows.map((r) => [r.code, r.kept, r.extra.length, r.costWon, r.missing.join(','), r.duration]),
  );
  console.log(comparison.totals);
  if (available.length === codes.length) {
    assert.deepEqual(
      results.map((r) => r.code),
      codes,
    );
    assert.equal(comparison.totals.reference, 31);
    assert.equal(comparison.totals.commonBefore, 19);
    const fromF = results.find((r) => r.code === 'SS11');
    assert.equal(fromF.trace, read('../rs09f/linked').summary.trace);
    if (!root) {
      assert.deepEqual(comparison, read('comparaison'));
    } else {
      save('sessions', results);
      save('comparaison', comparison);
    }
    for (const field of ['opened', 'onTicket', 'read', 'proposed', 'executed', 'compared', 'decisive'])
      console.log(
        field,
        comparison.matrix
          .filter((r) => r[field].n)
          .map((t) => t.id)
          .join(' '),
      );
  }
}

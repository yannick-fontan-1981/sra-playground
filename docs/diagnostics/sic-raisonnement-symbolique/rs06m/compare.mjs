import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { execFileSync } from 'node:child_process';
import { sharedSources } from './sources.mjs';
import { coherences } from '../../../../src/sic/coherence-library.ts';
const [older, newer, out] = process.argv.slice(2);
const read = (path) =>
  readFileSync(path, 'utf8')
    .replace(/^\uFEFF/, '')
    .trim();
const data = (path) => JSON.parse(read(path));
const prior = data(new URL('../rs05p/catalogue.json', import.meta.url));
const revision = '06eee9b9aede30df9666006a39d6e04581a64dba';
const lots = JSON.parse(
  execFileSync(process.execPath, ['docs/diagnostics/sic-raisonnement-symbolique/rs05i/campaign.mjs'], {
    encoding: 'utf8',
  }),
).include;
assert.equal(lots.length, 27);
const sum = (a, f) => a.reduce((s, r) => s + f(r), 0);
const fields = ['read', 'proposed', 'executed', 'compared', 'decisive'];
const ids = Object.keys(coherences);
function group(dir, sha, lot) {
  const p = join(dir, 'rs05b-' + lot.label);
  assert.equal(read(join(p, 'source.sha')), sha);
  const rows = read(join(p, 'strict.jsonl')).split(/\r?\n/).map(JSON.parse);
  assert.deepEqual(
    rows.map((r) => r.code),
    lot.codes.split(','),
  );
  return rows;
}
function verifyRun(r) {
  assert.equal(r.mode, 'sic', r.code);
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.reason, 'target_levels_completed', r.code);
  assert.equal(r.actions, r.authority);
  assert.equal(r.actions, r.effects.length);
  assert.equal(r.levels, r.target);
  assert.equal(r.levelStats.length, r.levels);
  assert.equal(r.trace, r.levelStats.at(-1).prefixHash);
  assert.equal(
    sum(r.levelStats, (l) => l.actions),
    r.actions,
  );
  assert.equal(r.relations.mode, 'active');
  assert.equal(r.experiment.reuse.policy, 'complete');
  assert.equal(r.experiment.arm, 'complete');
  assert.equal(r.experiment.early, 'complet');
  assert.equal(r.viability.removed, false);
  for (const [i, l] of r.levelStats.entries()) {
    assert.ok(
      l.won && l.level === i + 1 && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs,
      r.code + '/' + l.level,
    );
  }
}
const byGame = [],
  sources = [],
  durations = [],
  levels = [],
  matrix = [],
  evidence = [],
  combos = new Map();
function inspect(b, r) {
  const { code, trace, relations, actions, recoveries } = r;
  verifyRun(b);
  verifyRun(r);
  sources.push(...sharedSources(r));
  assert.equal(b.trace, prior.rows.find((row) => row.code === code).prefix);
  assert.equal(b.code, code);
  assert.equal(r.target, b.target);
  assert.deepEqual(
    r.levelStats.map((l) => l.budget),
    b.levelStats.map((l) => l.budget),
  );
  const { counts, decisions, executed, compared, decisive, contrasts } = relations.impact;
  assert.deepEqual(Object.keys(counts), ids);
  assert.equal(decisions.length, executed);
  assert.equal(new Set(decisions.map((d) => d.revision)).size, executed);
  assert.equal(decisions.filter((d) => d.compared.length).length, compared);
  assert.equal(decisions.filter((d) => d.decisive.length).length, decisive);
  const trials = relations.proofs.filter((p) => p.inputTrial || p.contrast?.selected);
  for (const d of decisions) {
    const k = JSON.stringify(d.rules.toSorted());
    combos.set(k, (combos.get(k) ?? 0) + 1);
    assert.ok(d.rules.every((rule) => ids.includes(rule)));
    assert.ok(
      d.decisive.every((rule) => d.compared.includes(rule)) &&
        d.compared.every((rule) => d.rules.includes(rule)),
    );
    const receipts = relations.receipts.filter(
      (t) => t.applied && t.revision === d.revision && t.actual === d.command,
    );
    const p = trials.find((p) => p.revision === d.revision && p.command === d.command);
    assert.ok(p || receipts.length, code + '/' + d.revision);
    if (p) {
      const [id, xy] = r.effects[p.order - 1];
      const key = id === 6 ? 'ACTION6:' + xy.x + ',' + xy.y : 'ACTION' + id;
      assert.equal(p.command, key);
      assert.ok(p.at !== p.after);
    }
    if (d.compared.length) {
      const alternative = p.inputTrial?.without ?? { C13: p.contrast.comparison.action };
      if (p.inputTrial) assert.ok(p.dependencies.length > 0);
      for (const rule of d.compared) {
        assert.ok(Object.hasOwn(alternative, rule));
        assert.equal(d.decisive.includes(rule), alternative[rule] !== d.command);
      }
      evidence.push({
        code,
        level: p.level,
        order: p.order,
        index: p.index,
        command: p.command,
        credit: p.credit,
        from: p.dependencies.map((s) => s.from),
        alternative,
        changed: d.decisive,
      });
    }
  }
  for (const id of ids) {
    const c = counts[id];
    assert.ok(fields.every((f) => Number.isSafeInteger(c[f]) && c[f] >= 0));
    assert.ok(
      c.read >= c.proposed &&
        c.proposed >= c.executed &&
        c.executed >= c.compared &&
        c.compared >= c.decisive,
    );
    assert.equal(c.executed, decisions.filter((d) => d.rules.includes(id)).length);
    for (const k of ['compared', 'decisive'])
      assert.equal(c[k], decisions.filter((d) => d[k].includes(id)).length);
    matrix.push({ code, id, ...c });
  }
  for (const [i, l] of r.levelStats.entries()) {
    const old = b.levelStats[i];
    levels.push({
      code,
      level: l.level,
      previous: old.actions,
      current: l.actions,
      change: l.actions - old.actions,
      cap: l.budget.actions,
      ms: l.scoredMs,
      msCap: l.budget.activeTimeMs,
      samePrefix: l.prefixHash === old.prefixHash,
      hash: l.prefixHash,
    });
  }
  const equal = trace === b.trace;
  const changed = equal
    ? null
    : r.effects.findIndex((t, i) => !isDeepStrictEqual(t.slice(0, 6), b.effects[i]?.slice(0, 6)));
  byGame.push({
    code,
    levels: r.levels,
    previous: b.actions,
    current: actions,
    delta: actions - b.actions,
    reset: recoveries.reset,
    undo: recoveries.undo,
    priorReset: b.recoveries.reset,
    priorUndo: b.recoveries.undo,
    same: equal,
    firstChange: changed === null ? null : 1 + (changed < 0 ? Math.min(actions, b.actions) : changed),
    executed,
    compared,
    decisive,
    selectedContrasts: contrasts.selected,
    readableContrasts: contrasts.readable,
    fixed: contrasts.fixed,
    differsFromFixed: contrasts.differsFromFixed,
    hash: trace,
  });
}
for (const lot of lots) {
  const before = group(older, prior.after.head_sha, lot);
  if (!existsSync(join(newer, 'rs05b-' + lot.label, 'strict.jsonl')) && !out) continue;
  const after = group(newer, revision, lot);
  after.forEach((r, i) => inspect(before[i], r));
  const games = after.map((r) => ({ code: r.code, ms: sum(r.levelStats, (l) => l.ms) }));
  const longest = games.toSorted((a, b) => b.ms - a.ms)[0];
  durations.push({
    lot: lot.label,
    games: after.length,
    longest: longest.code,
    longestMs: longest.ms,
    totalMs: sum(games, (g) => g.ms),
  });
}
const totals = Object.fromEntries(
  [
    'levels',
    'previous',
    'current',
    'delta',
    'reset',
    'undo',
    'priorReset',
    'priorUndo',
    'executed',
    'compared',
    'decisive',
    'selectedContrasts',
    'readableContrasts',
    'fixed',
    'differsFromFixed',
  ].map((k) => [k, sum(byGame, (r) => r[k])]),
);
const changes = byGame
  .filter((r) => !r.same)
  .map(({ code, levels, previous, current, delta, firstChange }) => ({
    code,
    levels,
    previous,
    current,
    delta,
    firstChange,
  }));
const rules = ids.map((id) => {
  const a = matrix.filter((r) => r.id === id);
  return {
    id,
    label: coherences[id],
    ...Object.fromEntries(
      fields.flatMap((f) => [
        [f, sum(a, (r) => r[f])],
        [f + 'Games', a.filter((r) => r[f]).length],
      ]),
    ),
    affected: a
      .filter((c) => c.decisive)
      .map((t) => t.code)
      .sort()
      .join(' '),
  };
});
console.log({
  games: byGame.length,
  totals,
  changes,
  active: rules.filter((r) => r.executed).map((r) => r.id),
});
if (out) {
  assert.equal(new Set(byGame.map((t) => t.code)).size, 111);
  assert.equal(byGame.length, 111);
  assert.equal(levels.length, 720);
  assert.equal(matrix.length, 28 * 111);
  assert.equal(totals.previous, prior.summary.actions);
  const run = data(join(newer, 'run.json'));
  assert.equal(run.head_sha, revision);
  assert.equal(run.id, 49333966734);
  assert.equal(run.conclusion, 'success');
  const jobs = data(join(newer, 'jobs.json')).jobs;
  const replay = jobs
    .filter((j) => j.name.startsWith('SIC / '))
    .map((j) => j.steps.find((s) => s.name === 'Rejeu'));
  assert.equal(replay.length, lots.length);
  assert.ok(jobs.every((j) => j.conclusion === 'success'));
  const seconds = (t) => Date.parse(t) / 1000;
  const runningLots = durations.map((d) => {
    const j = jobs.find((j) => j.name === 'SIC / ' + d.lot);
    const s = j.steps.find((t) => t.name === 'Rejeu');
    return {
      ...d,
      start: seconds(s.started_at) - seconds(run.created_at),
      elapsed: seconds(s.completed_at) - seconds(s.started_at),
      end: seconds(j.completed_at) - seconds(run.created_at),
    };
  });
  const timing = {
    wall: Math.max(...jobs.map((j) => seconds(j.completed_at))) - seconds(run.created_at),
    replaySeconds: sum(replay, (s) => seconds(s.completed_at) - seconds(s.started_at)),
    peak: Math.max(
      ...replay.map(
        (s) => replay.filter((t) => t.started_at <= s.started_at && t.completed_at > s.started_at).length,
      ),
    ),
  };
  const levelChanges = {
    faster: levels.filter((l) => l.change < 0).length,
    saved: sum(levels, (l) => Math.max(-l.change, 0)),
    slower: levels.filter((l) => l.change > 0).length,
    extra: sum(levels, (l) => Math.max(l.change, 0)),
    equal: levels.filter((l) => l.change === 0).length,
  };
  assert.equal(levelChanges.extra - levelChanges.saved, totals.delta);
  const coverage = Object.fromEntries(
    fields.map((key) => [
      key,
      {
        games: new Set(matrix.filter((t) => t[key]).map((t) => t.code)).size,
        rules: rules.filter((t) => t[key]).map((t) => t.id),
      },
    ]),
  );
  assert.equal(evidence.length, totals.compared);
  assert.equal(evidence.filter((t) => t.changed.length).length, totals.decisive);
  const report = {
    sha: revision,
    run: run.id,
    reference: prior.after.id,
    timing,
    totals,
    levelChanges,
    coverage,
    changes,
    combinations: [...combos].map(([k, n]) => ({ rules: JSON.parse(k), commands: n })),
    rules,
    evidence,
  };
  const save = (name, s) => {
    const path = join(out, name);
    if (existsSync(path)) assert.equal(read(path), s.trim());
    else writeFileSync(path, s, { flag: 'wx' });
  };
  const csv = (name, rows) => {
    const escape = (value) => {
      const s = String(value ?? '');
      return /[,\n"]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
    };
    save(
      name,
      [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))]
        .map((line) => line.map(escape).join(','))
        .join('\n') + '\n',
    );
  };
  csv('niveaux.csv', levels);
  csv('jeux.csv', byGame);
  csv('sources.csv', sources);
  csv('lots.csv', runningLots);
  csv('coherences.csv', rules);
  csv('matrice.csv', matrix);
  save('resultats.json', JSON.stringify(report, null, 2) + '\n');
  console.log(timing);
}

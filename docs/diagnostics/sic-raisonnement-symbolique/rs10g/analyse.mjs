import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { command, inspect, sourceRevision } from './controle.mjs';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
const root = process.argv[2],
  output = process.argv.includes('--save');
export async function analyse({
  target='c921bd5569a656f7bb50f49e50c317a602824f98',
  runId=49504245457,
  baseline='06eee9b9aede30df9666006a39d6e04581a64dba',
  currentDir='10G',priorDir='06M',extraFiles=['witness'],directory=import.meta.url,
}={}){
const path = (name) => new URL(name, directory);
const read = (file) => readFileSync(file, 'utf8').trim().replaceAll('\r', '');
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const readData = (file) => JSON.parse(read(file));
const localData = (name) => readData(path(name + '.json'));
const save = (name, v) => writeFileSync(path(name + '.json'), JSON.stringify(v, null, 2) + '\n');
const labels = localData('../rs09j/inventaire');
const points = localData('points');
const methods = new Map(Object.values(points).flatMap((o) => o.items.map((i) => [i.label, i.p])));
const rules = Array.from({ length: 28 }, (_, i) => 'C' + String(i + 1).padStart(2, '0'));
const principles = Array.from({ length: 32 }, (_, i) => 'P' + String(i + 1).padStart(2, '0'));
const current = join(root, currentDir,'catalogue'),
  prior = join(root, priorDir,'catalogue');
const run = readData(join(current, 'run.json')),
  jobs = readData(join(current, 'jobs.json')).jobs;
assert.equal(run.id, runId);
assert.equal(run.head_sha, target);
const lots = JSON.parse(
  execFileSync(process.execPath, ['docs/diagnostics/sic-raisonnement-symbolique/rs05i/campaign.mjs'], {
    encoding: 'utf8',
  }),
).include;
assert.equal(lots.length, 27);
const sum = (arr, fn) => arr.reduce((n, v) => n + fn(v), 0);
const increment = (arr, k) => sum(arr, (x) => x[k]);
const unique = (arr) => [...new Set(arr)];
const ids = (arr, key) =>
  arr
    .filter((t) => t[key])
    .map((t) => t.code)
    .sort();
const tally = (arr, fn) =>
  Object.fromEntries(Object.entries(Object.groupBy(arr, fn)).map(([k, v]) => [k, v.length]));
const entries = (list, keys) =>
  Object.fromEntries(list.map((key) => [key, Object.fromEntries(keys.map((k) => [k, 0]))]));
const questionKeys = [
  'before',
  'targeted',
  'enumerated',
  'onReturn',
  'elsewhere',
  'read',
  'proposed',
  'executed',
  'linkedBefore',
  'compared',
  'decisive',
];
const opKeys = ['before', 'after', 'starts', 'active', 'joint', 'count'];
const games = [],
  questions = [],
  operations = [],
  coincidences = [],
  witnesses = [],
  comparisons = [],
  levels = [],
  durations = [],
  incomplete = [],
  provenance = [],
  differences = [];
const csv = (n, arr) => {
  const columns = Object.keys(arr[0]);
  const encode = (v) =>
    typeof v === 'string' && /[",\n]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : (v ?? '');
  writeFileSync(
    path(n + '.csv'),
    [columns.join(','), ...arr.map((x) => columns.map((k) => encode(x[k])).join(','))].join('\n') + '\n',
  );
};
function loadLot(dir, sha, lot) {
  const folder = join(dir, 'rs05b-' + lot.label);
  assert.equal(read(join(folder, 'source.sha')), sha);
  const file = join(folder, 'strict.jsonl');
  const rows = read(file).split('\n').map(JSON.parse);
  assert.deepEqual(
    rows.map((t) => t.code),
    lot.codes.split(','),
  );
  return { file, rows };
}
function testWitness(code, role, t, moment, q) {
  const { id, source, requested, terms } = q;
  const facts = terms.map((terms) => ({ source, terms }));
  const match = expectedCoherences(source, facts, id).next().value;
  assert.ok(match);
  let cuts = 0,
    changed = 0;
  for (const [i] of facts.entries()) {
    const left = facts.filter((_, j) => i !== j);
    const foreign = facts.map((f, j) => (i === j ? { ...f, source: 'other/' + source } : f));
    cuts += Number(!expectedCoherences(source, left, id).next().value);
    changed += Number(!expectedCoherences(source, foreign, id).next().value);
  }
  return {
    code,
    id,
    role,
    level: t.level,
    order: t.order,
    index: t.index,
    family: t.family,
    moment,
    requested,
    source,
    terms,
    probe: match.probe,
    forecasts: match.forecasts,
    cuts,
    changed,
  };
}
function parse(t, records) {
  const { code, actions, relations } = t;
  const c = entries(rules, questionKeys),
    p = entries(principles, opKeys),
    pairs = new Map(),
    example = new Set();
  const impact = relations.impact;
  const actual = new Map(impact.decisions.map((d) => [d.revision, d]));
  assert.equal(actual.size, impact.executed);
  const phases = new Map(relations.phases.map((d) => [d.revision, d]));
  const opinions = new Map(relations.proofs.map((d) => [d.revision, d]));
  const indexed = new Map(records.map((r) => [r.decisionRevision, r]).reverse());
  let starts = 0,
    scheduled = 0,
    broke = 0,
    creditStops = 0,
    advice = 0;
  const trials = [];
  for (const [i, r] of records.entries()) {
    const rev = sourceRevision(r.ref),
      d = actual.get(rev),
      ret = r.actual.outcome;
    const plan = indexed.get(r.decisionRevision);
    const consult = (moment, mode) => {
      const triggered = new Set();
      const filter = new Set();
      for (const q of moment.questions) {
        const role =
          mode === 'before' && q.source === r.ref
            ? 'before'
            : mode === 'after' && q.source === ret.observation_ref
              ? 'onReturn'
              : 'elsewhere';
        const type = q.requested ? 'targeted' : 'enumerated';
        const k = q.id + '.' + role;
        if (!filter.has(k)) c[q.id][role]++;
        filter.add(k);
        if (role === 'before') {
          triggered.add(q.id);
          if (!filter.has(k + type)) c[q.id][type]++;
          filter.add(k + type);
        }
        if (!example.has(k + type)) {
          example.add(k + type);
          witnesses.push(testWitness(code, role, r, mode, q));
        }
      }
      const active = new Set();
      for (const [label, n] of Object.entries(moment.functions)) {
        const id = methods.get(label);
        assert.ok(id, label);
        active.add(id);
        p[id].count += n;
      }
      for (const id of active) p[id][mode]++;
      return { triggered, active };
    };
    const prior = consult(r.before, 'before'),
      next = consult(r.after, 'after');
    for (const id of new Set([...prior.active, ...next.active])) p[id].active++;
    if (!r.index) {
      starts++;
      for (const id of prior.active) p[id].starts++;
      if (prior.triggered.size) advice++;
    }
    for (const s of [...r.before.stops, ...r.after.stops]) {
      if (!s.hasNextStep) continue;
      scheduled++;
      if (s.boundary) creditStops++;
      else if (s.sealRequested || s.matched === false || s.budgetReason) broke++;
    }
    const attached = d?.rules ?? [];
    const planQuestions = new Set(
      (plan?.before.questions ?? []).filter((q) => q.source === plan.ref).map((q) => q.id),
    );
    for (const id of attached) if (planQuestions.has(id)) c[id].linkedBefore++;
    for (const op of prior.active) {
      if (prior.triggered.size) p[op].joint++;
      for (const id of prior.triggered) {
        const k = op + id;
        let row = pairs.get(k);
        if (!row) {
          row = { code, op, id, same: 0, executed: 0, decisive: 0 };
          pairs.set(k, row);
        }
        row.same++;
        if (attached.includes(id)) row.executed++;
        if (d?.decisive.includes(id)) row.decisive++;
      }
    }
    if (!d) continue;
    const proof = opinions.get(rev),
      phase = phases.get(rev);
    const source = relations.receipts.find((s) => s.applied && s.revision === rev && s.actual === d.command);
    assert.ok(proof || phase || source, code + ' unexplained command ' + rev);
    assert.equal(d.command, command(t.effects[i]));
    if (d.compared.length) {
      const cut = proof?.inputTrial?.without ?? { C13: proof?.contrast?.comparison?.action };
      for (const id of d.compared) {
        assert.ok(cut[id]);
        assert.equal(d.decisive.includes(id), cut[id] !== d.command);
      }
      comparisons.push({
        code,
        level: r.level,
        order: i + 1,
        index: r.index,
        family: r.family,
        at: r.ref,
        chosen: d.command,
        cut,
        changed: d.decisive,
        result: d.result,
      });
    }
    trials.push({
      order: r.order,
      level: r.level,
      index: r.index,
      family: r.family,
      command: d.command,
      rules: d.rules,
      connected: d.rules.filter((id) => planQuestions.has(id)),
      source: phase ? 'phase' : source ? 'relation' : 'proof',
      result: d.result,
    });
  }
  for (const id of rules) {
    const counts = impact.counts[id];
    for (const field of ['executed', 'compared', 'decisive']) {
      const k = field === 'executed' ? 'rules' : field;
      assert.equal(counts[field], impact.decisions.filter((d) => d[k].includes(id)).length);
    }
    assert.ok(
      counts.read >= counts.proposed &&
        counts.executed >= counts.compared &&
        counts.compared >= counts.decisive,
    );
    questions.push({ code, id, ...c[id], ...counts });
  }
  for (const id of principles) operations.push({ code, id, ...p[id] });
  coincidences.push(...pairs.values());
  assert.equal(trials.length, impact.executed);
  provenance.push({ code, trials });
  return {
    actions,
    starts,
    advice,
    scheduled,
    broke,
    creditStops,
    executed: impact.executed,
    compared: impact.compared,
    decisive: impact.decisive,
  };
}
function verifyGame(b, t, file) {
  const { code } = t;
  assert.equal(code, b.code);
  assert.equal(t.mode, 'sic', code);
  assert.equal(t.parallelWorkers, 1);
  assert.equal(t.target, b.target);
  assert.equal(t.relations.mode, 'active');
  assert.equal(t.authority, t.actions);
  assert.deepEqual(
    t.levelStats.map((l) => l.budget),
    b.levelStats.slice(0, t.levelStats.length).map((l) => l.budget),
  );
  assert.equal(t.levels, t.levelStats.filter((l) => l.won).length);
  assert.equal(t.trace, t.levelStats.at(-1).prefixHash);
  assert.equal(increment(t.levelStats, 'actions'), t.actions);
  for (const [i, l] of t.levelStats.entries()) {
    const old = b.levelStats[i];
    assert.equal(l.level, i + 1);
    assert.ok(l.actions <= l.budget.actions);
    if (l.won) assert.ok(l.scoredMs <= l.budget.activeTimeMs);
    levels.push({
      code,
      level: i + 1,
      won: l.won,
      old: old.actions,
      now: l.actions,
      delta: l.won ? l.actions - old.actions : null,
      cap: l.budget.actions,
      ms: l.scoredMs,
      limit: l.budget.activeTimeMs,
      same: l.prefixHash === old.prefixHash,
      hash: l.prefixHash,
    });
  }
  const where = t.effects.findIndex(
    (e, i) => JSON.stringify(e.slice(0, 6)) !== JSON.stringify(b.effects[i]?.slice(0, 6)),
  );
  const first =
    where !== -1 ? where : b.effects.length !== t.effects.length ? Math.min(t.actions, b.actions) : -1;
  const same = t.trace === b.trace;
  if (same) assert.equal(first, -1);
  let k = 0,
    n = 0;
  for (const l of t.levelStats) {
    k++;
    if (first >= 0 && first < n + l.actions) break;
    n += l.actions;
  }
  return {
    code,
    levels: t.levels,
    oldLevels: b.levels,
    previous: b.actions,
    delta: t.levels === b.levels ? t.actions - b.actions : null,
    reset: t.recoveries.reset,
    undo: t.recoveries.undo,
    same,
    first: first < 0 ? null : first + 1,
    atLevel: first < 0 ? null : k,
    local: first < 0 ? null : first - n + 1,
    hash: t.trace,
    observation: digest(file + '.' + code + '.rs.gz'),
    frames: digest(file + '.' + code + '.frames.gz'),
  };
}
const extract = async (file, t) => {
  const { records } = await inspect(file, t);
  return parse(t, records);
};
for (const lot of lots) {
  const base = loadLot(prior, baseline, lot);
  const dest = join(current, 'rs05b-' + lot.label, 'strict.jsonl');
  if (!existsSync(dest)) {
    if (output) throw Error('lot ' + lot.label);
    continue;
  }
  const { file, rows } = loadLot(current, target, lot);
  const job = jobs.find((j) => j.name === 'SIC / ' + lot.label);
  const check = job?.steps.find((s) => s.name === 'Rejeu');
  durations.push({
    lot: lot.label,
    games: rows.length,
    sha256: digest(file),
    started: check?.started_at,
    finished: check?.completed_at,
    seconds: Math.round((Date.parse(check?.completed_at) - Date.parse(check?.started_at)) / 1000),
    result: job?.conclusion,
  });
  for (const [i, t] of rows.entries()) {
    if (t.reason !== 'target_levels_completed')
      incomplete.push({
        lot: lot.label,
        code: t.code,
        reason: t.reason ?? t.status,
        levels: t.levels,
        actions: t.actions,
      });
    if (!t.effects || !t.relations) continue;
    const row = verifyGame(base.rows[i], t, file);
    const { records } = await inspect(file, t);
    games.push({ ...row, ...parse(t, records) });
    if (!row.same) {
      const i = row.first - 1,
        b = base.rows.find((r) => r.code === t.code),
        ticket = records[i];
      const fields = ([id, xy, pixels, region, frames, level, strategy, family]) => ({
        id,
        xy,
        pixels,
        region,
        frames,
        level,
        strategy,
        family,
      });
      const context = (r) => r.effects.slice(Math.max(0, i - 1), i + 3).map(fields);
      const start = ticket ? records[i - ticket.index] : null;
      const before = start?.before;
      const local = ticket
        ? t.relations.impact.decisions.find((d) => d.revision === sourceRevision(ticket.ref))
        : null;
      differences.push({
        code: t.code,
        first: row.first,
        atLevel: row.atLevel,
        local: row.local,
        delta: row.delta,
        previous: context(b),
        now: context(t),
        start: start?.order,
        index: ticket?.index,
        questions: unique((before?.questions ?? []).filter((q) => q.source === start.ref).map((q) => q.id)),
        principles: unique(Object.keys(before?.functions ?? {}).map((f) => methods.get(f))),
        linked: local?.rules ?? [],
        decisive: local?.decisive ?? [],
      });
    }
  }
}
if (process.argv.includes('--check')) {
  assert.ok(!output, 'compléments hors catalogue');
  for (const label of extraFiles) {
    const file=join(root,currentDir,label+'.jsonl');
    for (const r of read(file).split('\n').map(JSON.parse)) {
      if (r.status==='harness_error' && !r.actions && !r.levelStats) {
        console.log('unavailable before first observation', r.code, r.message);
        continue;
      }
      console.log(r.code,await extract(file,r));
    }
  }
}
console.log({
  games: games.length,
  levels: levels.length,
  commands: increment(games, 'actions'),
  changes: games.filter((g) => !g.same).map((g) => [g.code, g.delta, g.atLevel]),
  incomplete,
});
const group = (values, raw, keys, names) =>
  values.map((id, i) => {
    const parts = raw.filter((x) => x.id === id);
    const quantity = Object.fromEntries(keys.map((k) => [k, increment(parts, k)]));
    const seen = Object.fromEntries(keys.map((k) => [k, ids(parts, k)]));
    return { id, name: names[i].nom ?? names[i].name, quantity, seen };
  });
const totals = group(rules, questions, questionKeys, labels.coherences);
const shared = group(principles, operations, opKeys, labels.principles);
const count = (xs, key) => xs.filter((t) => t.seen[key].length).length;
const results = {
  measured: games.length,
  levels: increment(games, 'levels'),
  actions: increment(games, 'actions'),
  previous: increment(games, 'previous'),
  previousLevels: increment(games, 'oldLevels'),
  reset: increment(games, 'reset'),
  undo: increment(games, 'undo'),
  same: games.filter((t) => t.same).length,
  starts: increment(games, 'starts'),
  advice: increment(games, 'advice'),
  issued: increment(games, 'executed'),
  compared: increment(games, 'compared'),
  decisive: increment(games, 'decisive'),
  scheduled: increment(games, 'scheduled'),
  broke: increment(games, 'broke'),
  creditStops: increment(games, 'creditStops'),
  witnessed: count(totals, 'before'),
  linked: count(totals, 'executed'),
  both: count(totals, 'linkedBefore'),
  withdrawn: count(totals, 'compared'),
  changes: count(totals, 'decisive'),
  consulted: count(shared, 'active'),
  calculating: count(shared, 'before'),
  reviewing: count(shared, 'after'),
  complete: games.filter((t) => t.levels === t.oldLevels).length,
  gamesWithQuestion: games.filter((t) => t.advice).length,
  withLink: games.filter((t) => t.executed).length,
  withChange: games.filter((t) => t.decisive).length,
};
if (games.length) console.log(results);
if (process.argv.includes('--preview')) {
  for (const t of totals) {
    const { before, onReturn, elsewhere, read, proposed, executed, linkedBefore, compared, decisive } =
      t.quantity;
    console.log(
      t.id,
      [before, onReturn, elsewhere, read, proposed, executed, linkedBefore, compared, decisive].join('/'),
    );
  }
  console.log(shared.map((x) => x.id + '=' + x.seen.active.length).join(' '));
  console.log(differences.map((t) => [t.code, t.start, t.index, t.questions, t.principles]));
}
if (output) {
  assert.equal(durations.length, 27);
  assert.equal(jobs.length, 29);
  assert.ok(run.conclusion && jobs.every((j) => j.completed_at));
  const seconds = (s) => Date.parse(s) / 1000;
  const time = {
    elapsed: Math.max(...jobs.map((j) => seconds(j.completed_at))) - seconds(run.created_at),
    total: increment(durations, 'seconds'),
    peak: Math.max(
      ...durations.map(
        (r) => durations.filter((t) => t.started <= r.started && t.finished > r.started).length,
      ),
    ),
    created: run.created_at,
    finished: jobs
      .map((j) => j.completed_at)
      .sort()
      .at(-1),
  };
  assert.equal(new Set(games.map((g) => g.code)).size, games.length);
  assert.equal(questions.length, 28 * games.length);
  assert.equal(operations.length, 32 * games.length);
  assert.equal(comparisons.length, results.compared);
  assert.equal(comparisons.filter((d) => d.changed.length).length, results.decisive);
  const fileReport = {
    target,
    baseline,
    runId,
    conclusion: run.conclusion,
    results,
    time,
    incomplete,
    completed: durations.filter((d) => d.result === 'success').length,
    totals,
    shared,
  };
  save('resultats', fileReport);
  const flat = (lines) =>
    lines.map((t) => ({
      id: t.id,
      name: t.name,
      ...t.quantity,
      ...Object.fromEntries(Object.entries(t.seen).map(([field, xs]) => ['games_' + field, xs.length])),
    }));
  csv('lots', durations);
  csv('jeux', games);
  csv('niveaux', levels);
  csv('coherences', flat(totals));
  csv('principes', flat(shared));
  csv('questions', questions);
  csv('appels', operations);
  csv('ensemble', coincidences);
  save('comparaisons', comparisons);
  save('ecarts', differences);
  const { gzipSync } = await import('node:zlib');
  writeFileSync(path('temoins.json.gz'), gzipSync(JSON.stringify(witnesses), { level: 9 }));
  writeFileSync(path('interventions.json.gz'), gzipSync(JSON.stringify(provenance), { level: 9 }));
  console.log(time);
}
return {results,totals,shared,differences};
}
if(import.meta.main)await analyse();

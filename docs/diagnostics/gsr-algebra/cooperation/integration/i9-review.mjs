// Independent execution check from public receipts. No imports from the live decision loop.
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import { audit, compareRuns } from './i2-review.mjs';
import { routes } from './i3b-audit.mjs';
import catalog from './catalog.json' with { type: 'json' };
import ledger from './I9-training.json' with { type: 'json' };
import memory from '../../../../../src/sic/gsa-goal-memory.json' with { type: 'json' };
const [root, out, source, ...flags] = process.argv.slice(2);
const partial = flags.includes('--partial'),
  strict = flags.includes('--strict') || flags.includes('--recent');
const prepared = flags.includes('--prepared');
const reference = flags.includes('--recent') ? 'base' : 'observe';
const files = new Map();
for (const f of readdirSync(root, { recursive: true }).filter((f) =>
  /\.(active|observe|base)\.json$/.test(f),
)) {
  const name = f.split(/[\\/]/).at(-1).slice(0, -5);
  assert(!files.has(name), name);
  files.set(name, join(root, f.slice(0, -5)));
}
const frame = (x) => x.split(':frame:')[1];
const sum = (a, fn) => a.reduce((s, x) => s + Number(fn(x)), 0);
function inspect(g, arm) {
  const run = load(files.get(g.code + '.' + arm), g, arm, true, undefined, source);
  const { r, meta } = run;
  const check = audit({ ...run, meta: { ...meta, arm: 'active' } }, true);
  const trace = routes({ ...run, meta: { ...meta, arm: 'active' } });
  assert.equal(meta.fold, ledger.index[g.code]);
  const { policy, rates } = memory.tables[meta.fold];
  const rec = new Map(),
    last = new Map(),
    pairs = new Map();
  let previous,
    level,
    n = 0,
    protectedSteps = 0;
  const attempts = [],
    conflicts = [],
    steps = [];
  function validate(y, x) {
    const k = y.command;
    const a = last.get(k);
    assert(a);
    const ctx = y.visits ? rec.get(y.evidence[1]) : null;
    if (ctx) {
      assert.equal(frame(ctx.source), frame(x.source));
      assert.equal(ctx.input, k);
    }
    const pair = pairs.get(previous + '/' + k);
    const role = (p) => (!p ? 'absent' : p.effect === a.effect ? 'support' : 'challenge');
    const key = [a.effect, role(ctx), role(pair)].join('/');
    const challenge = key.includes('challenge');
    const guess = challenge && arm !== 'base' ? policy[key][0] : a.effect;
    assert.equal(y.question, key);
    assert.equal(y.conflict, challenge);
    assert.deepEqual(y.evidence, [a.after, ctx?.after, pair?.after].filter(Boolean));
    assert.equal(y.prediction, guess);
    assert.equal(y.cell, (ctx ? 2 : 0) + Number(guess === 'change'));
    const [successes, opportunities, groups] = rates[y.cell];
    assert(groups >= 2);
    return successes / opportunities;
  }
  for (const [kind, x] of run.events) {
    if (kind === 'level') {
      level = x;
      previous = undefined;
      rec.clear();
      last.clear();
      pairs.clear();
      continue;
    }
    if (kind !== 'revision') continue;
    n++;
    const { choice: c } = x;
    const step = { n, level, cmd: x.input, feedback: x.effect, family: x.family, source: frame(x.source) };
    steps.push(step);
    if (x.index > 0) {
      protectedSteps++;
      assert(!c.goal && !c.analogy);
    }
    if (c.analogy) {
      validate(c.analogy, x);
      assert.equal(c.analogy.command, x.input);
      conflicts.push({
        ...step,
        expected: c.analogy.prediction,
        control: c.analogy.question.split('/')[0],
        question: c.analogy.question,
      });
    }
    if (c.goal) {
      const { active, original, proposed, horizon, margin, rejected } = c.goal;
      assert.equal(active, arm !== 'observe');
      if (strict || prepared) assert.equal(original.prediction, 'still');
      if (prepared) {
        assert.equal(typeof c.goal.experiment, 'boolean');
        if (c.goal.experiment) assert.notEqual(proposed.question.split('/')[2], 'absent');
      }
      assert.equal(horizon, 8);
      const before = validate(original, x),
        after = validate(proposed, x);
      assert.equal(after - before, margin);
      assert(margin > 0);
      assert(original.visits > 0 && proposed.visits === 0);
      assert.notEqual(rec.get(original.evidence[1]).matched, true);
      assert.notEqual(original.command, proposed.command);
      const played = active && !c.fallback && x.input === proposed.command;
      attempts.push({
        ...step,
        experiment: c.goal.experiment,
        original: original.command,
        proposed: proposed.command,
        prior: original.prediction,
        prediction: proposed.prediction,
        questions: [original.question, proposed.question],
        proof: [original, proposed].map((o) => o.evidence.map((k) => rec.get(k).n)),
        conflict: original.conflict || proposed.conflict,
        before,
        after,
        rejected,
        played,
        fallback: !!c.fallback,
      });
    }
    if (x.revision === 'boundary') {
      previous = undefined;
      rec.clear();
      last.clear();
      pairs.clear();
      continue;
    }
    const value = { ...x, n };
    rec.set(x.after, value);
    last.set(x.input, value);
    if (previous) pairs.set(previous + '/' + x.input, value);
    previous = x.input;
  }
  for (const a of attempts) {
    const next = steps.slice(a.n - 1, a.n + 7).filter((e) => e.level === a.level);
    a.credit = next.some((e) => e.feedback === 'credit');
    a.censored = !a.credit && next.length < 8;
    a.back = next.slice(1).some((e) => e.source === a.source);
  }
  assert.equal(n, check.linked);
  return {
    run,
    check,
    steps,
    public: {
      fold: meta.fold,
      actions: r.actions,
      incomplete: r.actions - n,
      pending: !!check.pending,
      credits: r.levels,
      visited: r.levelStats.length,
      ms: sum(r.levelStats, (l) => l.ms),
      reason: r.reason,
      trace: r.trace,
      hashes: meta.hashes,
      protectedSteps,
      standard: trace.votes.length,
      attempts,
      conflicts,
    },
  };
}
const games = [],
  levels = [],
  paired = [];
for (const g of catalog) {
  if (!files.has(g.code + '.active') || !files.has(g.code + '.' + reference)) {
    if (partial) for (const arm of ['active', reference]) if (files.has(g.code + '.' + arm)) inspect(g, arm);
    continue;
  }
  const a = inspect(g, 'active'),
    b = inspect(g, reference);
  const d = compareRuns(b.run, a.run, a.check);
  assert(d.comparable, g.code);
  const changed = d.changed;
  const votes = a.public.attempts;
  const before = (reference === 'base' ? votes.concat(b.public.attempts) : votes).find(
    (v) => v.n <= (changed ?? d.common),
  );
  if (changed) assert(before, 'unexplained first divergence ' + g.code);
  const first = changed ? [b.steps[changed - 1], a.steps[changed - 1]] : null;
  if (first) assert.equal(first[0].source, first[1].source);
  const row = {
    code: g.code,
    target: g.levels,
    sameStarts: a.run.starts.map((l, i) => l[2] === b.run.starts[i]?.[2]),
    costs: [a, b].map((t) => t.run.r.levelStats.map((x) => x.actions)),
    active: a.public,
    reference: b.public,
    delta: d.delta,
    timed: d.timed,
    changed,
    first,
    common: d.common,
  };
  games.push(row);
  for (let i = 0; i < g.levels; i++) {
    const x = a.run.r.levelStats[i],
      y = b.run.r.levelStats[i];
    const state = (l) => (!l ? 'unreached' : l.won ? 'won' : 'open');
    levels.push([
      g.code,
      i + 1,
      state(x),
      state(y),
      x?.actions,
      y?.actions,
      Number(!!x?.won) - Number(!!y?.won),
      d.timed,
    ]);
  }
  if (first) {
    const vote = votes.find((v) => v.n === changed && v.played);
    if (vote) {
      const ref = b.steps.slice(changed - 1, changed + 7).filter((s) => s.level === vote.level);
      const refCredit = ref.some((s) => s.feedback === 'credit');
      paired.push({
        code: g.code,
        level: vote.level,
        n: changed,
        from: first[0].cmd,
        to: first[1].cmd,
        compared: vote.original === first[0].cmd,
        credit: vote.credit,
        refCredit,
        censored: vote.censored || (!refCredit && ref.length < 8),
        timed: d.timed,
      });
    }
  }
}
const agg = (k) => {
  const list = games.map((g) => g[k]);
  const attempts = list.flatMap((r) => r.attempts),
    issued = attempts.filter((a) => a.played),
    conflicts = list.flatMap((r) => r.conflicts).filter((c) => c.feedback !== 'credit');
  return {
    actions: sum(list, (g) => g.actions),
    credits: sum(list, (g) => g.credits),
    complete: sum(games, (g) => g[k].credits === g.target),
    visited: sum(list, (g) => g.visited),
    ms: sum(list, (g) => g.ms),
    protectedSteps: sum(list, (g) => g.protectedSteps),
    incomplete: sum(list, (g) => g.incomplete),
    pending: sum(list, (g) => g.pending),
    standard: sum(list, (g) => g.standard),
    conflicts: conflicts.length,
    correct: sum(conflicts, (c) => c.feedback === c.expected),
    control: sum(conflicts, (c) => c.feedback === c.control),
    votes: attempts.length,
    issued: issued.length,
    conflictVotes: sum(issued, (v) => v.conflict),
    fallback: sum(attempts, (v) => v.fallback),
    visible: sum(issued, (v) => v.feedback === 'change'),
    credit8: sum(issued, (v) => v.credit),
    censored: sum(issued, (v) => v.censored),
  };
};
const summary = {
  games: games.length,
  levels: levels.length,
  active: agg('active'),
  reference: agg('reference'),
  changed: games.filter((g) => g.changed).map((g) => g.code),
  delta: games.filter((g) => g.delta).map((g) => [g.code, g.delta, g.timed]),
  timed: games.filter((g) => g.timed).map((g) => g.code),
  paired: paired.length,
};
if (!partial) {
  assert.equal(games.length, 137);
  assert.equal(files.size, strict ? 411 : 274);
  assert.equal(levels.length, 923);
}
console.log(JSON.stringify(summary));
writeFileSync(out + '.json', JSON.stringify({ source, reference, summary, paired, games }, null, 2) + '\n');
const csv = (file, rows) =>
  writeFileSync(out + file + '.csv', rows.map((row) => row.join(',')).join('\n') + '\n');
csv('-levels', [
  ['game', 'level', 'active', 'reference', 'active_actions', 'reference_actions', 'delta', 'timed'],
  ...levels,
]);
csv('', [
  [
    'game',
    'target',
    'credits',
    'reference',
    'delta',
    'actions',
    'reference_actions',
    'candidates',
    'issued',
    'first_change',
    'timed',
  ],
  ...games.map((g) => [
    g.code,
    g.target,
    g.active.credits,
    g.reference.credits,
    g.delta,
    g.active.actions,
    g.reference.actions,
    g.active.attempts.length,
    g.active.attempts.filter((v) => v.played).length,
    g.changed,
    g.timed,
  ]),
]);
csv('-votes', [
  [
    'game',
    'level',
    'n',
    'planned',
    'proposed',
    'issued',
    'priorP',
    'proposedP',
    'outcome',
    'credit8',
    'censored',
    'inConflict',
    'fallback',
  ],
  ...games.flatMap((g) =>
    g.active.attempts.map((v) => [
      g.code,
      v.level,
      v.n,
      v.original,
      v.proposed,
      v.cmd,
      v.before,
      v.after,
      v.feedback,
      v.credit,
      v.censored,
      v.conflict,
      v.fallback,
    ]),
  ),
]);

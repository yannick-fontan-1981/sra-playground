// Offline audit. Compare complete native commands and the hash of each
// return. Never import the pilot or substitute a later successful attempt.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const [root, out, edition = 'original'] = process.argv.slice(2);
assert(['original', 'axes'].includes(edition));
const extended = edition === 'axes';
const read = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const digest = (v) =>
  createHash('sha256')
    .update(typeof v === 'string' ? v : JSON.stringify(v))
    .digest('hex');
const sum = (rows, fn) => rows.reduce((n, v) => n + fn(v), 0);
const source = extended
  ? '4a10b2cde147998c718e4b6de706be74647e6d90'
  : '046ea999d5376887b0bdff196c4c32e830f04f6d';
const ref = read('docs/hid/HID-12/results.json').games;
const focus = read('docs/hid/HID-13/focus.json');
const priority = ['SS03', 'SS04', 'SS05'];
assert.deepEqual(focus.first, priority);
assert.deepEqual(
  [...focus.first, ...focus.blocked].sort(),
  ref
    .filter((g) => !g.runs.full.won)
    .map((g) => g.code)
    .sort(),
);
assert.equal(focus.blocked.length, 75);
assert.equal(ref.length, 137);
assert.equal(
  sum(ref, (g) => g.levels),
  923,
);
const names = ['base', 'first', 'blocked', 'full', 'fixed', 'fresh', 'reference', 'outside'];
const byCode = new Map(ref.map((g) => [g.code, g]));
const run = read(join(root, 'run.json')),
  jobs = read(join(root, 'jobs.json'));
assert.equal(run.headSha, source);
assert.equal(run.conclusion, 'success');
assert.equal(jobs.length, 3 + (names.length - 1) * 24 + (extended ? 24 : 0));
const times = jobs
  .flatMap((j) => {
    assert.equal(j.conclusion, 'success');
    return [
      [Date.parse(j.started_at), 1],
      [Date.parse(j.completed_at), -1],
    ];
  })
  .sort(([a, x], [b, y]) => a - b || x - y);
let peak = 0,
  n = 0;
for (const [, d] of times) peak = Math.max(peak, (n += d));
const phase = (prefix) => jobs.filter((j) => j.name.startsWith(prefix + ' ('));
const phases = ['transport', 'blocked', 'catalogue', ...(extended ? ['orientations'] : [])].map((name) => {
  const jobs = phase(name);
  return {
    name,
    batches: jobs.length,
    first: Math.min(...jobs.map((j) => Date.parse(j.started_at))),
    last: Math.max(...jobs.map((j) => Date.parse(j.completed_at))),
  };
});
for (let i = 1; i < phases.length; i++) assert(phases[i - 1].last <= phases[i].first, 'Run order');
const models = (key) =>
  ['08', '09'].map((stage) =>
    readFileSync('docs/hid/HID-' + stage + '/' + key + '.mjs', 'utf8').replaceAll('\r\n', '\n'),
  );
const games = ref.map(({ code, levels, group }) => ({
  code,
  levels,
  group,
  blocked: !byCode.get(code).runs.full.won,
  priority: priority.includes(code),
  runs: {},
}));
const index = new Map(games.map((g) => [g.code, g]));
const settings = new Map();
let receipts = 0;
for (const name of names) {
  const seen = new Set();
  const batches = name === 'first' ? priority : Array.from({ length: 24 }, (_, i) => i);
  for (const batch of batches) {
    const label = name === 'first' ? 'transport' : name === 'blocked' ? 'blocked' : 'catalogue';
    assert(jobs.some((j) => j.name === label + ' (' + name + ', ' + batch + ')'));
    const dir = join(root, 'revision-' + name + '-' + batch);
    const files = readdirSync(dir).filter((file) => file.endsWith('.json'));
    assert(files.length);
    for (const f of files) {
      const { receipt: r, sha256 } = read(join(dir, f)),
        s = r.summary;
      assert.equal(digest(r), sha256);
      receipts++;
      const g = index.get(r.code);
      assert.equal(f, g.code + '.json');
      assert(!seen.has(g.code));
      seen.add(g.code);
      assert.equal(r.arm, name);
      assert.equal(r.source, source);
      assert.equal(r.runner, source);
      assert.equal(r.batch, String(batch));
      assert.equal(r.group, g.group);
      if (name === 'first') assert.equal(batch, r.code);
      assert.equal(
        r.modelDigest,
        digest(models(['reference', 'outside'].includes(name) ? 'outside-' + g.group : 'E')),
      );
      assert.equal(s.mode, 'gsa-only');
      assert.equal(s.authority, 0);
      assert.equal(s.parallelWorkers, 1);
      assert.equal(s.code, 'anonymous');
      const fixed = [r.opening, r.seed, r.budgets, r.fold, r.node, r.levels];
      if (name === 'base') {
        settings.set(g.code, fixed);
        g.opening = r.opening;
        g.seed = r.seed;
        g.budgets = r.budgets;
        g.batch = r.batch;
        g.fold = r.fold;
        g.node = r.node;
      }
      assert.deepEqual(fixed, settings.get(g.code));
      if (name !== 'first') assert.equal(r.batch, g.batch);
      assert.equal(s.target, g.levels);
      assert.equal(s.actions, r.steps.length);
      assert.equal(r.state === 'WIN', s.levels === g.levels);
      assert.equal(s.levelStats.length, Math.min(s.levels + 1, g.levels));
      let count = 0;
      for (const [i, l] of s.levelStats.entries()) {
        assert.equal(l.level, i + 1);
        assert.equal(l.won, i < s.levels);
        assert.equal(l.budget.actions, r.budgets[i]);
        assert(l.actions <= l.budget.actions);
        for (let k = 0; k < l.actions; k++) assert.equal(r.steps[count++].level, i + 1);
      }
      assert.equal(count, s.actions);
      assert.equal(
        s.actions,
        sum(Object.values(r.methods), (v) => v),
      );
      const hash = digest(r.steps),
        evidence = digest(r.revisions);
      if (name === 'base') assert.equal(hash, byCode.get(r.code).runs.full.hash, r.code + ' HID-12');
      if (focus[name]) assert(focus[name].includes(r.code));
      if (name === 'full' && g.blocked) {
        const early = g.runs[g.priority ? 'first' : 'blocked'];
        assert.equal(hash, early.hash, r.code + ' native replication');
        assert.equal(evidence, early.evidence, r.code + ' decision replication');
      }
      const tests = r.revisions;
      if (['base', 'reference'].includes(name)) assert.equal(tests.length, 0);
      const ids = new Set();
      const counts = {};
      const actions = tests.map((p) => {
        const k = +p.ticket.split('/')[1] - 1,
          a = r.steps[k];
        assert(a && p.outcome && !ids.has(k));
        ids.add(k);
        const matches = (v, step) =>
          Array.isArray(v)
            ? step?.action === 6 && step.point.x === v[0] && step.point.y === v[1]
            : step?.action === v;
        assert(p.rule.endsWith('-revision') && p.forecast.length);
        counts[p.rule] = (counts[p.rule] ?? 0) + 1;
        assert(matches(p.forecast[0], a), r.code + ' ' + p.ticket);
        assert(['refuted', 'confirmed', 'credit'].includes(p.outcome));
        const success = a.level <= s.levels && r.steps[k + 1]?.level !== a.level;
        assert.equal(p.outcome === 'credit', success);
        const path = p.forecast.every(
          (id, i) => r.steps[k + i]?.level === a.level && matches(id, r.steps[k + i]),
        );
        const exact = path && a.level <= s.levels && r.steps[k + p.forecast.length]?.level !== a.level;
        const start = r.steps.findIndex((t) => t.level === a.level);
        assert(
          k - start + p.forecast.length <= r.budgets[a.level - 1],
          r.code + ' ' + p.ticket + ' exceeds budget',
        );
        return {
          step: k + 1,
          level: a.level,
          kind: p.rule.split('-')[0],
          length: p.forecast.length,
          matches: exact,
          prior: !!p.prior,
          probe: !!p.probe,
          outcome: p.outcome,
        };
      });
      assert.deepEqual(
        counts,
        Object.fromEntries(Object.entries(r.methods).filter(([key]) => key.endsWith('-revision'))),
      );
      const plans = s.levelStats.flatMap((l, i) => {
        const aa = actions.filter((p) => p.level === i + 1);
        if (!aa.length) return [];
        const start = r.steps.findIndex((t) => t.level === i + 1),
          initial = aa[0];
        const first = tests[actions.indexOf(initial)];
        if (name === 'fresh' && initial.step === start + 1) assert(!initial.prior);
        return [
          {
            level: i + 1,
            kind: initial.kind,
            objective: first.objective,
            firstStep: initial.step - start,
            prior: initial.prior,
            projected: initial.length,
            matched: initial.matches,
            forecast: first.forecast,
            revisions: aa.filter((t) => t.outcome === 'refuted').length,
            correct: aa.filter((t) => t.matches).length,
            actions: l.actions,
            issued: aa.length,
            won: l.won,
          },
        ];
      });
      g.runs[name] = {
        won: s.levels,
        reached: s.levelStats.length,
        steps: s.actions,
        hash,
        evidence,
        ms: sum(s.levelStats, (l) => l.ms),
        methods: r.methods,
        state: r.state,
        reason: s.reason,
        actions,
        plans,
        native: s.levelStats.map((l) => [l.actions, l.budget.actions]),
      };
    }
  }
  assert.equal(seen.size, focus[name]?.length ?? 137);
}
assert.equal(receipts, 900);
function compare(rows, name, base) {
  const a = (g) => g.runs[name],
    b = (g) => g.runs[base],
    delta = (g) => a(g).won - b(g).won;
  const greater = rows.filter((g) => delta(g) > 0),
    less = rows.filter((g) => delta(g) < 0);
  const tot = (k) => sum(rows, (g) => a(g)[k]);
  return {
    games: rows.length,
    won: tot('won'),
    before: sum(rows, (g) => b(g).won),
    reached: tot('reached'),
    complete: rows.filter((g) => a(g).won === g.levels).length,
    blocked: rows.filter((g) => !a(g).won).length,
    actions: tot('steps'),
    previous: sum(rows, (g) => b(g).steps),
    playMs: tot('ms'),
    gains: sum(greater, delta),
    losses: -sum(less, delta),
    better: greater.map((g) => g.code),
    worse: less.map((g) => g.code),
    different: rows.filter((g) => a(g).hash !== b(g).hash).map((g) => g.code),
    active: rows.filter((g) => a(g).actions.length).map((g) => g.code),

    decisions: sum(rows, (g) => a(g).actions.length),
    confirmed: sum(rows, (g) => a(g).actions.filter((t) => t.outcome === 'confirmed').length),
    refuted: sum(rows, (g) => a(g).actions.filter((t) => t.outcome === 'refuted').length),
    credited: sum(rows, (g) => a(g).actions.filter((t) => t.outcome === 'credit').length),
    fromOpening: sum(rows, (g) => a(g).plans.filter((p) => p.firstStep === 1 && p.matched).length),
  };
}
const reports = {};
for (const name of names)
  reports[name] = compare(
    focus[name] ? games.filter((g) => focus[name].includes(g.code)) : games,
    name,
    name === 'outside' ? 'reference' : 'base',
  );
reports.revision = compare(games, 'full', 'fixed');
reports.memory = compare(games, 'full', 'fresh');
reports.progressBefore = compare(
  games.filter((g) => !g.blocked),
  'full',
  'base',
);
reports.blockedBefore = compare(
  games.filter((g) => g.blocked),
  'full',
  'base',
);
const changes = {};
if (extended) {
  const original = read('docs/hid/HID-13/results.json');
  // The roster of the additional experiment was fixed before this run.
  const targets = original.summary.reports.full.better;
  assert.equal(targets.length, 12);
  for (const arm of ['control', 'treatment'])
    for (const key of targets) {
      assert(jobs.some((j) => j.name === 'orientations (' + arm + ', ' + key + ')'));
    }
  for (const name of names) {
    const result = (changes[name] = { trajectories: [], forecasts: [], levels: [] });
    for (const g of games) {
      const prior = original.games.find((v) => v.code === g.code);
      const current = g.runs[name],
        before = prior.runs[name];
      if (!current) {
        assert(!before);
        continue;
      }
      if (before.hash !== current.hash) result.trajectories.push(g.code);
      if (before.evidence !== current.evidence) result.forecasts.push(g.code);
      if (before.won !== current.won) result.levels.push([g.code, before.won, current.won]);
    }
  }
}
const summary = {
  source,
  ...(extended ? { changes } : {}),
  receipts,
  phases,
  url: run.url,
  wallSeconds: (Date.parse(run.updatedAt) - Date.parse(run.createdAt)) / 1000,
  peak,
  playMs: sum(names, (k) => reports[k].playMs),
  reports,
};
writeFileSync(out, JSON.stringify({ summary, games }) + '\n');
for (const [k, t] of Object.entries(reports))
  console.log(
    k,
    t.games,
    t.won,
    t.complete,
    t.gains,
    t.losses,
    t.better.join(),
    t.worse.join(),
    t.different.length,
  );

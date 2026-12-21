// Reconcile raw I1 artifacts. Run at repository root, Node 24.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { isDeepStrictEqual as same } from 'node:util';
import { deliveryBudgets, budgetList } from '../../../../../scripts/sic-active-receipts.mjs';
import catalog from './catalog.json' with { type: 'json' };

const source = '80da2b32803259bbd913dedc3aeb87eb66a71089';
const hash = (b) => createHash('sha256').update(b).digest('hex');
const inc = (o, k, n = 1) => (o[k] = (o[k] ?? 0) + n);
const total = (items, get) => items.reduce((s, x) => s + get(x), 0);
const lines = (s) => (s.trim() ? s.trim().split('\n').map(JSON.parse) : []);
const algebra = readdirSync('src/sic/algebra')
  .filter((x) => x.endsWith('.ts'))
  .map((x) => x.slice(0, -3))
  .sort();
const compact = (e) => [e[1].id, e[1].data ?? null];
const command = (x) => ['ACTION' + x[1].id, x[1].data ?? {}];
const position = (xs, ys, match = same) => {
  const i = xs.findIndex((x, i) => i >= ys.length || !match(x, ys[i]));
  return i >= 0 ? i + 1 : xs.length === ys.length ? null : xs.length + 1;
};
export function load(prefix, game, arm, control = false, remove, pinned = source, solo = false) {
  const meta = JSON.parse(readFileSync(prefix + '.json'));
  const { code, levels } = game;
  assert.deepEqual(
    [meta.code, meta.source, meta.arm, meta.seed, meta.limit, meta.remove],
    [code, pinned, arm, parseInt(hash('I1/' + code).slice(0, 8), 16), 'auto', remove],
  );
  assert.deepEqual(meta.modules, algebra);
  assert.deepEqual(meta.budgets, (control ? deliveryBudgets : budgetList)(code, levels));
  assert.equal(meta.hashes.length, 3);
  const [raw, ledger, log] = meta.hashes.map((digest, i) => {
    const b = gunzipSync(readFileSync(prefix + '.' + i + '.gz'));
    assert.equal(hash(b), digest, code + ' file ' + i);
    return b.toString();
  });
  const r = JSON.parse(raw),
    rows = lines(ledger),
    events = lines(log);
  assert.deepEqual([r.code, r.target, r.authority], [code, levels, solo ? 0 : r.actions]);
  assert(!['error', 'harness_error'].includes(r.status));
  if (solo)
    assert.deepEqual(
      [r.mode, r.parallelWorkers, ['active', 'base', 'observe', 'off'].includes(arm)],
      ['gsa-only', 1, true],
    );
  else if (r.mode) assert.deepEqual([r.mode, r.parallelWorkers, r.relations?.mode], ['sic', 1, 'active']);
  else assert(r.reason.includes('wall_time_budget'));
  assert(r.levelStats.length > 0);
  const starts = events.filter((e) => e[0] === 'level'),
    effects = events.filter((e) => e[0] === 'effect');
  assert.equal(starts.length, r.levelStats.length);
  assert.equal(effects.length, r.actions, code + ' applied');
  assert.equal(
    total(r.levelStats, (l) => l.actions),
    r.actions,
  );
  assert.equal(r.levels, r.levelStats.filter((l) => l.won).length);
  let n = 0;
  for (const [i, l] of r.levelStats.entries()) {
    assert.equal(l.level, i + 1);
    assert.equal(starts[i][1], l.level);
    assert.deepEqual(l.budget, meta.budgets[i]);
    assert(l.won || i === r.levelStats.length - 1);
    for (let k = 0; k < l.actions; k++, n++) {
      const e = effects[n];
      assert.equal(e[6], i + Number(l.won && k === l.actions - 1));
      if (r.effects)
        assert.deepEqual(
          [...compact(e), e[3], e[6]],
          [...r.effects[n].slice(0, 2), r.effects[n][7], r.effects[n][5]],
        );
    }
  }
  if (arm === 'plain')
    assert(!rows.length && !events.some((e) => ['ask', 'release', 'registered'].includes(e[0])));
  return { meta, r, rows, events, starts, effects };
}

export function measure(run) {
  const { rows, events, effects, r } = run;
  const registered = new Set(),
    loaded = new Set(),
    modules = {},
    functions = {},
    family = {},
    questions = new Map(),
    missing = [],
    tickets = new Map();
  let level,
    pending,
    n = 0,
    previous,
    tail = false,
    asked = 0,
    answers = 0,
    offers = 0,
    firstMismatch = null;
  const levels = r.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    ms: l.ms,
    budget: l.budget,
    methods: {},
    queries: 0,
    offers: 0,
    matched: 0,
    contradicted: 0,
    unclassified: 0,
    linked: 0,
  }));
  const fam = (f) => (family[f] ??= {});
  const calls = (counts) => {
    for (const [fn, c] of Object.entries(counts)) {
      inc(functions, fn, c);
      inc(modules, fn.split('/')[0], c);
    }
  };
  const gap = (kind, step = n + 1) => missing.push({ kind, step });
  const commands = [],
    unclassifiedReasons = {};
  const proposals = new Map(),
    repeated = [];
  const openings = new Map(),
    resets = [];
  const frame = (ref) => ref?.split(':frame:')[1];
  for (const e of events) {
    const [kind, a, b, c, d, id, status] = e;
    switch (kind) {
      case 'registered':
        for (const f of a) {
          registered.add(f);
          fam(f);
        }
        break;
      case 'loaded':
        loaded.add(a);
        break;
      case 'level':
        level = levels[a - 1];
        break;
      case 'ask':
        assert.equal(a, ++asked);
        questions.set(a, { f: b, ref: c, kind: d, group: id, entry: status });
        inc(fam(b), 'queries');
        level.queries++;
        break;
      case 'answer': {
        const q = questions.get(a);
        assert(q);
        questions.delete(a);
        answers++;
        inc(fam(q.f), 'microseconds', b);
        if (c) {
          offers++;
          level.offers++;
          inc(fam(q.f), 'offers');
          const key = q.f + '@' + q.ref;
          proposals.set(key, { ...q, query: a, candidates: [...(proposals.get(key)?.candidates ?? []), a] });
        }
        break;
      }
      case 'refused':
        inc(fam(a), 'refused');
        break;
      case 'release': {
        if (pending) gap('release replaced');
        pending = e;
        if (!tickets.has(b)) {
          const q = proposals.get(a + '@' + d);
          if (!q) gap('offer missing on issuing observation');
          if (q?.candidates.length > 1)
            repeated.push({ command: n + 1, ref: d, family: a, query: q.query, candidates: q.candidates });
          tickets.set(b, { family: a, index: c, question: q });
          inc(fam(a), 'tickets');
        }
        break;
      }
      case 'effect': {
        const row = rows[n],
          t = tickets.get(b);
        const check = missing.length;
        if (!row || row.n !== n + 1 || !pending || !t) gap('missing return or ticket');
        else {
          if (!registered.has(c)) gap('unregistered');
          if (!t.question) gap('no question');
          if (t.family !== c || t.index++ !== row.index || row.family !== c || row.ticket !== b)
            gap('ticket or offset');
          if (
            !same(
              [pending[1], pending[2], pending[3], pending[4], pending[6]],
              [c, b, row.index, row.ref, row.decision],
            )
          )
            gap('release');
          if (row.level !== level.level || !same(command(e), [row.action.action_ref, row.action.data ?? {}]))
            gap('action');
          if (row.credit !== e[6] - (effects[n - 1]?.[6] ?? 0)) gap('credit');
          if (!row.ref || !row.after) gap('observation');
          if (!openings.has(row.level)) openings.set(row.level, frame(row.ref));
          if (previous && previous.after !== row.ref) {
            const prev = Number(previous.after.match(/:revision:(\d+):/)?.[1]);
            const revision = Number(row.ref.match(/:revision:(\d+):/)?.[1]);
            if (
              previous.level === row.level &&
              revision === prev + 1 &&
              frame(row.ref) &&
              frame(row.ref) === openings.get(row.level) &&
              frame(previous.after) !== frame(row.ref) &&
              resets.length < (r.recoveries?.reset ?? 0)
            ) {
              resets.push({ beforeCommand: row.n, level: row.level, from: previous.after, to: row.ref });
            } else inc(level, 'discontinuities');
          }
          previous = row;
          calls(row.calls);
          const key =
            row.matched === true ? 'matched' : row.matched === false ? 'contradicted' : 'unclassified';
          const q = t.question;
          commands.push([
            row.n,
            row.level,
            row.ref,
            row.after,
            q?.query,
            q?.kind,
            q?.group,
            q?.entry,
            c,
            row.decision,
            b,
            row.index,
            a,
            row.matched,
            row.reason,
            row.credit,
            pending[7],
            pending[8],
          ]);
          if (row.matched == null) inc(unclassifiedReasons, row.reason ?? 'no_reason');
          inc(fam(c), key);
          inc(level, key);
          if (row.matched === false)
            firstMismatch ??= { command: n + 1, level: row.level, family: c, reason: row.reason };
          inc(level.methods, c);
          inc(fam(c), 'commands');
          inc(fam(c), 'credits', row.credit);
          if (check === missing.length) level.linked++;
        }
        pending = null;
        n++;
        break;
      }
      case 'tail':
        tail = true;
        calls(d);
        break;
      default:
        throw Error(kind);
    }
  }
  if (r.recoveries && (resets.length !== r.recoveries.reset || r.recoveries.undo)) gap('unverified recovery');
  if (rows.length > n) gap('extra returns');
  if (pending) gap('release without effect');
  for (const [f, x] of Object.entries(family)) assert(registered.has(f), f);
  for (const m of loaded) assert(algebra.includes(m));
  for (const m of Object.keys(modules)) assert(loaded.has(m));
  if (r.solverFamilies != null) assert.equal(registered.size, r.solverFamilies);
  if (r.relations) assert.equal(Object.keys(r.relations.impact.counts).length, 28);
  const last = rows.at(-1);
  return {
    levels,
    family,
    loaded: [...loaded],
    resets,
    repeated,
    commands,
    unclassifiedReasons,
    impact: r.relations?.impact ?? null,
    modules,
    functions,
    registered: registered.size,
    asked,
    answers,
    offers,
    tickets: tickets.size,
    missing,
    tail,
    firstMismatch,
    interrupted: [...questions.values()],
    last: last && {
      n: last.n,
      level: last.level,
      family: last.family,
      ticket: last.ticket,
      decision: last.decision,
      matched: last.matched,
      reason: last.reason,
    },
  };
}

// Compare ordered effects. Keep outcome, interruption and command divergence distinct.
export function compare(a, b) {
  const action = position(a.effects, b.effects, (x, y) => same(compact(x), compact(y)));
  const observation = position(a.effects, b.effects, (x, y) => same(x.slice(4, 7), y.slice(4, 7)));
  const owner = position(a.effects, b.effects, (x, y) => same(x.slice(2, 4), y.slice(2, 4)));
  const opening = position(a.starts, b.starts);
  const index = Math.min(action ?? Infinity, observation ?? Infinity, owner ?? Infinity);
  const first = Number.isFinite(index)
    ? { n: index, plain: a.effects[index - 1]?.slice(1, 4), meter: b.effects[index - 1]?.slice(1, 4) }
    : undefined;
  const terminal = same([a.r.levels, a.r.reason, a.r.status], [b.r.levels, b.r.reason, b.r.status]);
  return {
    action,
    observation,
    owner,
    opening,
    terminal,
    first,
    identical: !first && !opening && terminal && a.r.trace === b.r.trace,
  };
}
function historical(p, m) {
  const file = JSON.parse(gunzipSync(readFileSync(p.path)));
  const { origin, run } = file.packet ?? file;
  assert.equal(origin.sha, p.source);
  assert.equal(run.code, m.r.code);
  assert.equal(run.actions, run.authority);
  const common = Math.min(run.actions, m.r.actions);
  const first = position(run.effects.slice(0, common), m.effects.slice(0, common), (x, e) =>
    same(x.slice(0, 2), compact(e)),
  );
  const consistent = run.levelStats.every(
    (l, i) =>
      l.budget.actions === m.meta.budgets[i].actions &&
      l.budget.activeTimeMs === m.meta.budgets[i].activeTimeMs,
  );
  const prefixes = run.levelStats.map((l, i) =>
    l.prefixHash && m.r.levelStats[i]?.prefixHash ? l.prefixHash === m.r.levelStats[i].prefixHash : null,
  );
  return {
    source: p.source,
    consistent,
    target: run.target,
    levels: run.levels,
    actions: run.actions,
    common,
    first,
    firstLength: !first && run.actions !== m.r.actions ? common + 1 : null,
    prefixes,
  };
}
const brief = ({ r, meta }) => ({
  levels: r.levels,
  actions: r.actions,
  reason: r.reason,
  status: r.status,
  trace: r.trace,
  ms: total(r.levelStats, (l) => l.ms),
  started: meta.started,
  ended: meta.ended,
  hashes: meta.hashes,
});
export function summarize(game, plain, meter) {
  const { code, group, levels } = game;
  assert.deepEqual(plain.meta.budgets, meter.meta.budgets);
  assert.equal(plain.meta.version, meter.meta.version);
  const passive = compare(plain, meter);
  const audit = measure(meter);
  const witnesses = game.history.map((p) => historical(p, meter));
  const blocker =
    meter.r.levels < levels
      ? {
          level: meter.r.levelStats.at(-1).level,
          reason: meter.r.reason,
          last: audit.last,
          unfinished: audit.interrupted,
          terminal: meter.r.terminalDecisions?.slice(-4),
        }
      : null;
  return {
    code,
    group,
    levels,
    plain: brief(plain),
    meter: brief(meter),
    passive,
    witnesses,
    blocker,
    audit,
  };
}
export function aggregate(games) {
  const groups = {},
    family = {},
    coherences = {},
    unclassifiedReasons = {},
    modules = Object.fromEntries(algebra.map((m) => [m, { loaded: 0, games: 0, calls: 0 }]));
  const pending = [],
    risks = [];
  for (const g of games) {
    const a = g.audit;
    const cohort = (groups[g.group] ??= { games: 0, levels: 0, attempted: 0, credited: 0, blocked: 0 });
    cohort.games++;
    cohort.levels += g.levels;
    cohort.attempted += a.levels.length;
    cohort.credited += g.meter.levels;
    if (g.blocker) cohort.blocked++;
    for (const m of a.loaded) modules[m].loaded++;
    for (const [m, n] of Object.entries(a.modules)) {
      modules[m].games++;
      modules[m].calls += n;
    }
    for (const [f, entry] of Object.entries(a.family)) {
      const rec = (family[f] ??= { games: 0, queried: 0, chosen: 0 });
      rec.games++;
      if (entry.queries) rec.queried++;
      if (entry.commands) rec.chosen++;
      for (const [k, n] of Object.entries(entry)) inc(rec, k, n);
    }
    for (const [name, row] of Object.entries(a.impact?.counts ?? {})) {
      const counts = (coherences[name] ??= { reports: 0 });
      counts.reports++;
      for (const [key, n] of Object.entries(row)) inc(counts, key, n);
    }
    for (const [key, n] of Object.entries(a.unclassifiedReasons)) inc(unclassifiedReasons, key, n);
    const issues = [];
    if (!a.impact) issues.push('impact');
    if (a.levels.some((l) => l.discontinuities)) issues.push('continuity');
    if (!g.passive.identical) issues.push('passive');
    if (a.missing.length) issues.push('links');
    if (a.interrupted.length) issues.push('interrupted');
    if (!a.tail) issues.push('tail');
    if (g.witnesses.some((w) => !w.consistent)) issues.push('budgets');
    if (issues.length) pending.push({ code: g.code, issues });
    if (g.witnesses.some((w) => w.levels > g.meter.levels)) risks.push(g.code);
  }
  const sum = (fn) => total(games, fn),
    ls = games.flatMap((g) => g.audit.levels);
  const counts = {
    games: games.length,
    levels: sum((g) => g.levels),
    visited: ls.length,
    credits: sum((g) => g.meter.levels),
    stops: games.filter((g) => g.blocker).length,
    pairs: games.filter((g) => g.passive.identical).length,
    witnesses: sum((g) => g.witnesses.length),
    withHistory: games.filter((g) => g.witnesses.length).length,
    commands: sum((g) => g.meter.actions),
    impactReports: games.filter((g) => g.audit.impact).length,
    impactExecuted: sum((g) => g.audit.impact?.executed ?? 0),
    impactCompared: sum((g) => g.audit.impact?.compared ?? 0),
    impactDecisive: sum((g) => g.audit.impact?.decisive ?? 0),
    linked: total(ls, (l) => l.linked),
    matched: total(ls, (l) => l.matched),
    contradicted: total(ls, (l) => l.contradicted),
    unclassified: total(ls, (l) => l.unclassified),
    registered: Object.keys(family).length,
    queried: Object.values(family).filter((f) => f.queries).length,
    offered: Object.values(family).filter((f) => f.offers).length,
    chosen: Object.values(family).filter((f) => f.commands).length,
    consulted: sum((g) => g.audit.asked),
    answered: sum((g) => g.audit.answers),
    offers: sum((g) => g.audit.offers),
    tickets: sum((g) => g.audit.tickets),
    resets: sum((g) => g.audit.resets.length),
    loaded: Object.values(modules).filter((m) => m.loaded).length,
    called: Object.values(modules).filter((m) => m.calls).length,
    replayMs: sum((g) => g.plain.ms + g.meter.ms),
  };
  const missingCohorts = Object.entries(groups)
    .filter(([, v]) => !v.blocked || !v.credited)
    .map(([k]) => k);
  return {
    source,
    counts,
    groups,
    modules,
    family,
    coherences,
    unclassifiedReasons,
    pending,
    missingCohorts,
    risks,
  };
}
export function review(root, out, diagnostic = false) {
  const index = new Map();
  for (const file of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.json'))) {
    const path = join(root, file).slice(0, -5);
    const { arm, code, key } = JSON.parse(readFileSync(path + '.json'));
    const id = [code, arm, key === code ? 'control' : 'standard'].join('/');
    assert(!index.has(id), id);
    index.set(id, path);
  }
  const games = [],
    supplement = [],
    absent = [];
  for (const game of catalog) {
    const { code, levels } = game;
    const override = !same(deliveryBudgets(code, levels), budgetList(code, levels));
    for (const control of override ? [false, true] : [false]) {
      const paths = ['plain', 'meter'].map((arm) =>
        index.get([code, arm, control ? 'control' : 'standard'].join('/')),
      );
      if (paths.some((p) => !p)) {
        absent.push(code + (control ? '/control' : ''));
        continue;
      }
      const [plain, meter] = paths.map((p, i) => load(p, game, i ? 'meter' : 'plain', control));
      const summary = summarize(game, plain, meter);
      (override && !control ? supplement : games).push(summary);
    }
  }
  const report = {
    ...aggregate(games),
    absent,
    standardOverrides: supplement.map((g) => ({
      code: g.code,
      plain: g.plain,
      meter: g.meter,
      passive: g.passive,
    })),
  };
  const table = [
    [
      'game',
      'group',
      'level',
      'status',
      'commands',
      'linked',
      'ms',
      'queries',
      'offers',
      'confirmed',
      'contradicted',
      'unclassified',
      'methods',
      'passiveGame',
      'historicalWins',
      'budgetActions',
      'budgetMs',
    ],
  ];
  for (const g of games)
    for (let i = 0; i < g.levels; i++) {
      const l = g.audit.levels[i],
        b = deliveryBudgets(g.code, g.levels)[i];
      table.push([
        g.code,
        g.group,
        i + 1,
        l ? (l.won ? 'credited' : g.meter.reason) : 'unreached',
        l?.actions,
        l?.linked,
        l?.ms,
        l?.queries,
        l?.offers,
        l?.matched,
        l?.contradicted,
        l?.unclassified,
        l &&
          Object.entries(l.methods)
            .map(([f, n]) => f + '=' + n)
            .join('|'),
        g.passive.identical,
        g.witnesses.filter((w) => w.levels > i).length,
        b.actions,
        b.activeTimeMs,
      ]);
    }
  writeFileSync(out + '.csv', table.map((row) => row.join(',')).join('\n') + '\n');
  if (!diagnostic) {
    assert.deepEqual(absent, []);
    assert.equal(index.size, 280);
    assert.equal(games.length, 137);
  }
  writeFileSync(out + '.json', JSON.stringify(report, null, 2) + '\n');
  writeFileSync(out + '.json.gz', gzipSync(JSON.stringify({ games, supplement })));
  console.log(
    JSON.stringify({
      ...report.counts,
      absent: absent.length,
      pending: report.pending.length,
      missingCohorts: report.missingCohorts,
    }),
  );
  return report;
}
if (import.meta.main) {
  const report = review(process.argv[2], process.argv[3], process.argv[4] === '--diagnostic');
  if (
    report.absent.length ||
    report.pending.length ||
    report.missingCohorts.length ||
    report.counts.commands !== report.counts.linked
  )
    process.exitCode = 1;
}

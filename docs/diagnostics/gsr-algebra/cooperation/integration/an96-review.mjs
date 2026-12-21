import { version } from './an96-versions.mjs';
import { experiment } from './a11-pairs.mjs';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import catalog from './catalog.json' with { type: 'json' };
import { account } from './an120-account.mjs';
import { inventory } from '../../../../../src/gsa/live.mjs';
import { routing } from '../../../../../src/sic/gsa-catalog.mjs';
import patterns from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };
const [folder, archive, out, phase = 'AN96'] = process.argv.slice(2);
const { matched, sha, baseline = 'AN56' } = version(phase);
const prior = (await import('./' + baseline + '.json', { with: { type: 'json' } })).default;
const model = baseline === 'AN228b';
const ontology = model || baseline === 'AN216b';
const roles = ontology || baseline === 'AN204';
const world = roles || baseline === 'AN192';
const tree = world || baseline === 'AN168b';
const meaning = tree || baseline === 'AN144';
const investigating = meaning || baseline === 'AN120c';
const expectations =
  investigating || baseline === 'AN96c' ? account(investigating, meaning, tree, world, roles, ontology, model) : undefined;
const protocols = new Map();
for (const dir of [archive, folder]) {
  const files = readdirSync(dir, { recursive: true }).filter((f) =>
    (dir === archive ? /\.active\.json$/ : /\.(active|observe|base)\.json$/).test(f),
  );
  assert.equal(files.length, 137 * (dir === archive ? 1 : 3));
  for (const file of files) {
    const { code, fold, seed, limit, budgets } = JSON.parse(readFileSync(join(dir, file)));
    const protocol = { fold, seed, limit, budgets };
    if (dir === archive) protocols.set(code, protocol);
    else assert.deepEqual(protocol, protocols.get(code), code + ' protocol');
  }
}
const original = experiment(archive, prior.source, true, ['active']).active;
const counts = Object.fromEntries(
  inventory.map((q) => [
    q.id,
    {
      id: q.id,
      name: routing.queries.find((x) => x.id === q.id).goal,
      method: q.method,
      requires: q.required,
      compatible: 0,
      routed: 0,
      forecastOrReview: 0,
      before: 0,
      feedback: 0,
      games: new Set(),
      victoriousLevels: new Set(),
      divergences: 0,
    },
  ]),
);
const coherence = Object.fromEntries(patterns.map((p) => [p.id, 0]));
const byLevel = new Map();
const inc = (o, k) => (o[k] = (o[k] ?? 0) + 1);
const summary = {
  won: 0,
  stopped: 0,
  unreached: 0,
  added: 0,
  lost: 0,
  activeOverLocal: 0,
  localOverActive: 0,
  winningGames: 0,
  beyondTeacher: 0,
  sameOriginAdded: 0,
  sameOriginLost: 0,
  differentCommands: 0,
  changedGames: 0,
  withCalls: 0,
  forecasts: 0,
  hits: 0,
  terminalForecasts: 0,
};
// Public frame hashes (not hashes of the surrounding animation, controls and state).
const frame = (ref) => {
  assert.match(ref, /:frame:[a-f0-9]{16}$/);
  return ref.slice(-16);
};
const online = new Map();
const tests = {};
const accuracy = {};
const terms = {};
const addTrial = (map, name, outcome) => {
  const record = (map[name] ??= {});
  inc(record, outcome);
};
const inspect = ({ arm, code, level, v, result, pre, post }) => {
  expectations?.accept({ arm, code, level, v, result });
  if (arm !== 'active') {
    if (expectations) return;
    if (matched && arm === 'observe') {
      assert(v.library?.calls && result.validation);
      assert.equal(v.library.fired.length, 0);
      assert(!v.library.calls.includes('E5-14'));
    } else assert(!v.library?.calls && !result.validation);
    return;
  }
  const key = code + '/' + level;
  if (!byLevel.has(key)) byLevel.set(key, []);
  const l = v.library,
    ret = result.validation;
  assert(ret && l && Array.isArray(l.calls));
  const image = frame(v.source),
    after = frame(result.after);
  assert.equal(ret.outcome, result.outcome === 'credit' ? 'credit' : image === after ? 'still' : 'change');
  if (image === after && pre !== post) inc(summary, 'distinctPacketSameImage');
  // Independent reconstruction of the control/local/pair predictors and the verification.
  if (!online.has(key)) online.set(key, { observed: new Map() });
  const m = online.get(key);
  const keys = [[v.command], ['local', image, v.command]];
  if (m.previous) keys.push(['pair', m.previous, v.command]);
  const experts = keys.flatMap((k, i) => {
    const guess = m.observed.get(JSON.stringify(k));
    return guess ? [{ id: ['control', 'local', 'pair'][i], guess }] : [];
  });
  if (!experts.length) assert.equal(l.expected, undefined);
  else {
    const guesses = new Set(experts.map((x) => x.guess));
    if (guesses.size === 1) assert.equal(l.expected, experts[0].guess);
    if (ret.outcome === 'credit') assert.equal(ret.verification.outside, true);
    else
      assert.deepEqual(
        [...ret.verification.survivors].sort(),
        experts
          .filter((e) => e.guess === ret.outcome)
          .map((e) => e.id)
          .sort(),
      );
  }
  for (const k of keys) m.observed.set(JSON.stringify(k), ret.outcome);
  m.previous = v.command;
  addTrial(tests, v.strategy, result.outcome);
  if (l.program) addTrial(terms, l.program, result.outcome);
  if (l.expected) addTrial(accuracy, l.expected, ret.outcome);
  const before = l.calls.concat(l.review);
  if (expectations) ret.review.push(...(ret.agenda.calls ?? []));
  const rules = [...new Set([...l.fired, ...(l.agenda?.fired ?? [])])];
  byLevel.get(key).push({ before, after: ret.review, program: l.program, coherence: rules });
  for (const id of l.calls) counts[id].routed++;
  for (const id of l.review) counts[id].forecastOrReview++;
  for (const id of l.eligible) counts[id].compatible++;
  for (const id of rules) {
    assert(id in coherence);
    inc(coherence, id);
  }
  for (const [stage, ids] of [
    ['before', before],
    ['feedback', ret.review],
  ])
    for (const id of ids) {
      counts[id][stage]++;
      counts[id].games.add(code);
    }
  if (before.length) summary.withCalls++;
  if (l.expected) {
    if (ret.outcome === 'credit') summary.terminalForecasts++;
    else {
      summary.forecasts++;
      if (l.expected === ret.outcome) summary.hits++;
    }
  }
};
const { source, base, observe, active } = experiment(
  folder,
  sha,
  true,
  ['base', 'observe', 'active'],
  inspect,
);
const games = [],
  levels = [];
function compare(a, b) {
  if (!a || !b || a.start !== b.start) return null;
  for (let j = 0; j < Math.min(a.trace.length, b.trace.length); j++) {
    if (a.trace[j][0] !== b.trace[j][0])
      return {
        step: j + 1,
        from: a.trace[j][2],
        to: b.trace[j][2],
        original: a.trace[j][0],
        command: b.trace[j][0],
      };
    assert.equal(a.trace[j][1], b.trace[j][1], 'different public return after identical prefix');
  }
  return null;
}
for (const [i, { code, levels: target }] of catalog.entries()) {
  const ref = base.games[i],
    local = observe.games[i],
    now = active.games[i];
  assert.deepEqual(ref, original.games[i], code);
  if (world) assert.deepEqual(local, ref, code + ' shadow altered behavior');
  assert.equal(now.attempts[0].start, ref.attempts[0].start);
  assert.equal(now.attempts[0].start, local.attempts[0].start);
  let firstDifference = null;
  const methods = {},
    ids = new Set();
  for (let level = 1; level <= target; level++) {
    const a = ref.attempts[level - 1],
      b = now.attempts[level - 1],
      c = local.attempts[level - 1];
    const row = prior.levels.find((x) => x.code === code && x.level === level);
    const was = !!a?.won,
      won = !!b?.won,
      localWon = !!c?.won;
    const status = !b ? 'unreached' : won ? 'won' : 'stopped';
    const key = code + '/' + level,
      records = byLevel.get(key) ?? [];
    const operations = [...new Set(records.flatMap((x) => x.before.concat(x.after)))].sort();
    for (const id of operations) {
      ids.add(id);
      if (won) counts[id].victoriousLevels.add(key);
    }
    const sameStart = !!(a && b && a.start === b.start);
    if (won && !was) {
      summary.added++;
      if (sameStart) summary.sameOriginAdded++;
    }
    if (was && !won) {
      summary.lost++;
      if (sameStart) summary.sameOriginLost++;
    }
    if (won && !localWon) summary.activeOverLocal++;
    if (localWon && !won) summary.localOverActive++;
    if (won && !row.teacher) summary.beyondTeacher++;
    summary[status]++;
    const difference = compare(a, b),
      localDifference = compare(c, b);
    if (difference && !firstDifference) firstDifference = { level, ...difference };
    if (localDifference) {
      if (investigating) assert(records[localDifference.step - 1].before.includes('P01'));
      else if (expectations) assert(records[localDifference.step - 1].before.includes('P07'));
      else if (matched)
        assert(records[localDifference.step - 1].before.includes('E5-14'), 'difference outside ranking');
      localDifference.before = [...new Set(records[localDifference.step - 1].before)];
      for (const id of localDifference.before) counts[id].divergences++;
      summary.differentCommands++;
    }
    for (const [name, n] of Object.entries(b?.used ?? {})) methods[name] = (methods[name] ?? 0) + n;
    levels.push({
      code,
      level,
      teacher: row.teacher,
      base: was,
      localWon,
      status,
      baseActions: a?.actions,
      localActions: c?.actions,
      actions: b?.actions,
      sameStart,
      sameLocalStart: !!(b && c && b.start === c.start),
      difference,
      localDifference,
      methods: b?.used,
      outcomes: b?.outcomes,
      operations,
      programs: [...new Set(records.map((x) => x.program).filter(Boolean))],
      coherence: [...new Set(records.flatMap((x) => x.coherence))],
    });
  }
  if (now.won) summary.winningGames++;
  if (firstDifference) summary.changedGames++;
  games.push({
    code,
    target,
    teacher: prior.games[i].teacher,
    base: ref.won,
    local: local.won,
    won: now.won,
    delta: now.won - ref.won,
    activeOverLocal: now.won - local.won,
    operations: [...ids].sort(),
    methods,
    firstDifference,
    reason: now.reason,
  });
}
assert.equal(games.length, 137);
assert.equal(levels.length, 923);
assert.equal(summary.won, active.summary.won);
assert.equal(summary.won + summary.stopped, active.summary.attempted);
assert.equal(summary.won - base.summary.won, summary.added - summary.lost);
assert.equal(summary.won - observe.summary.won, summary.activeOverLocal - summary.localOverActive);
delete base.games;
delete active.games;
delete observe.games;
const capabilities = Object.values(counts).map((x) => ({
  ...x,
  games: x.games.size,
  victoriousLevels: x.victoriousLevels.size,
}));
assert.equal(capabilities.length, 443);
summary.executed = capabilities.filter((x) => x.games).length;
summary.before = capabilities.filter((x) => x.before).length;
summary.divergenceAssociations = capabilities.filter((x) => x.divergences).length;
summary.nativeGames = games.filter((x) => x.operations.length).length;
const save = (name, data) => writeFileSync(join(out, phase + name), data);
save(
  '.json',
  JSON.stringify(
    {
      source,
      base,
      observe,
      active,
      summary,
      coherence,
      games,
      levels,
      capabilities,
      ...(phase === 'AN96c' || expectations ? { tests, terms, accuracy } : {}),
      ...(expectations ? { agenda: expectations.finish(active.summary.actions) } : {}),
    },
    null,
    2,
  ) + '\n',
);
const extra = expectations ? expectations.finish(active.summary.actions) : null;
for (const [rows, suffix] of [
  ...(extra
    ? [
        [extra.coverage, 'coherences'],
        [extra.panel, 'attention'],
        ...(extra.meaning ? [[extra.meaning.panel, 'meaning']] : []),
      ]
    : []),
  [games, 'games'],
  [levels, 'levels'],
  [capabilities, 'capabilities'],
]) {
  const keys = Object.keys(rows[0]);
  const cell = (v) =>
    '"' + (typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')).replaceAll('"', '""') + '"';
  save(
    '-' + suffix + '.csv',
    [keys.join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\n') + '\n',
  );
}
console.log(
  summary,
  base.summary,
  observe.summary,
  active.summary,
  games.filter((g) => g.delta || g.activeOverLocal).map((x) => [x.code, x.delta, x.activeOverLocal]),
);

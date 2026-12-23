import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const cat = (n) => [0, 1, 2].flatMap((j) => unpack(n + '-' + j));
const base = cat('AN576-protected'),
  historic = cat('AN597'),
  cal = unpack('AN505');
const replay = read('AN612-replay.json');
const key = (r) => r.events.map((e) => e.i).join('/');
const registry = new Map();
for (const r of replay.checks) {
  const commands = cal.find((t) => t.code === r.code).commands;
  assert.ok(r.completed > 0);
  const path = r.commands
    .map((c) => commands.findIndex((v) => JSON.stringify(c) === JSON.stringify(v)))
    .join('/');
  for (const t of r.trials) {
    const id = [r.code, t.prefix, t.arm, t.trial ?? t.first].join('/');
    assert.ok(!registry.has(id));
    registry.set(id, path);
  }
}
function check(code, prefix, arm, j, r) {
  assert.ok(r.events.length <= 8);
  assert.equal(
    r.events.some((e) => e.pass),
    r.pass,
  );
  if (!r.pass) return;
  const id = [code, prefix, arm, j].join('/');
  assert.equal(registry.get(id), key(r));
  registry.delete(id);
}
const prior = (code) => base.find((b) => b.code === code).branches.protected;
const count = (a, p) => a.filter(p).length;
const terminal = (code, r) =>
  r.pass &&
  !prior(code)
    .slice(0, 2)
    .flatMap((t) => t.events)
    .some((e) => e.state === r.events.at(-1).state && e.i === r.events.at(-1).i);
const local = cat('AN605').flatMap((g) => g.cases.map((c) => ({ ...c, code: g.code })));
for (const g of cat('AN612-local'))
  for (const c of g.cases) {
    const original = local.find((t) => t.code === g.code && t.first === c.first);
    original.branches.guarded = c.branches.guarded;
  }
const alternatives = {};
for (const arm of Object.keys(local[0].branches)) {
  const runs = local.map((g) => g.branches[arm]);
  for (const [j, r] of runs.entries()) check(local[j].code, 'AN605-', arm, local[j].first, r);
  const used = (r) => r.events.some((e) => e.decision.kind === 'program');
  const wins = count(runs, (r) => r.pass);
  alternatives[arm] = {
    tests: runs.length,
    wins,
    novel: count(runs, (r) => r.novel),
    distinct: new Set(runs.flatMap((r, j) => (r.novel ? [local[j].code + ':' + key(r)] : []))).size,
    newEnd: count(runs, (r, j) => terminal(local[j].code, r)),
    programs: count(runs, used),
    programWins: count(runs, (r) => used(r) && r.pass),
    additions: local
      .filter((g) => g.branches[arm].pass && !g.branches.graph.pass)
      .map((g) => [g.code, g.first]),
    regressions: local
      .filter((g) => !g.branches[arm].pass && g.branches.graph.pass)
      .map((g) => [g.code, g.first]),
  };
}
const campaigns = {};
const openings = {};
for (const name of [
  'AN610',
  'AN611',
  'AN612-fixed',
  'AN612-new',
  'AN612-control-fixed',
  'AN612-control-new',
]) {
  const data = cat(name);
  assert.equal(data.length, 137);
  assert.equal(new Set(data.map((g) => g.code)).size, 137);
  assert.equal(
    count(data, (g) => g.split !== 'development'),
    35,
  );
  openings[name] = data.map((g) => g.first);
  if (name.startsWith('AN612-control-')) {
    const pair = cat(name.replace('control-', ''));
    for (const [j, g] of data.entries()) {
      assert.deepEqual(g.branches.mechanical, pair[j].branches.mechanical);
      if (!g.solved) assert.deepEqual(g.branches.guarded, g.branches.mechanical);
    }
  }
  const arms = {};
  campaigns[name] = arms;
  for (const arm of Object.keys(data[0].branches)) {
    const records = data.map((g) => g.branches[arm]);
    const games = [],
      added = [],
      regressions = [],
      improved = [],
      changed = [],
      newEnds = [],
      routes = [];
    let reserve = 0,
      passes = 0,
      invocations = 0,
      overrides = 0,
      foreign = 0;
    for (const [j, g] of data.entries()) {
      const runs = records[j],
        prev = prior(g.code);
      assert.equal(g.code, base[j].code);
      assert.equal(runs.length, 3);
      assert.deepEqual(runs.slice(0, 2), prev.slice(0, 2));
      assert.equal(runs[2].events[0].i, g.first);
      if (name === 'AN610' && arm === 'amplitude')
        assert.deepEqual(
          runs[2].events.map((e) => [e.i, e.after]),
          historic[j].branches.amplitude[2].events.map((e) => [e.i, e.after]),
        );
      for (const [t, r] of runs.entries()) {
        check(g.code, name + '-', arm, t + 1, r);
        if (r.pass) passes++;
      }
      const third = runs[2];
      const success = runs.some((r) => r.pass);
      if (success) {
        games.push(g.code);
        if (g.split !== 'development') reserve++;
      }
      if (success && !prev.some((r) => r.pass)) added.push(g.code);
      if (prev[2].pass && !third.pass) regressions.push(g.code);
      if (!prev[2].pass && third.pass) improved.push(g.code);
      if (g.solved && third.pass && !prev.slice(0, 2).some((r) => key(r) === key(third))) routes.push(g.code);
      if (g.solved && terminal(g.code, third)) newEnds.push(g.code);
      const triggers = third.events.filter(
        (e) => e.evidence?.plan && ['launch', 'continue', 'program'].includes(e.evidence.kind),
      );
      const transfers = triggers.filter((e) => e.evidence.fold != null);
      if (transfers.length) foreign++;
      assert.ok(transfers.every((e) => e.evidence.fold !== g.fold));
      invocations += triggers.length;
      overrides += count(triggers, (e) => e.i !== e.evidence.baseline);
      const control = g.branches.amplitude ?? g.branches.mechanical;
      if (key(third) !== key(control[2])) changed.push(g.code);
    }
    arms[arm] = {
      games: games.length,
      passes,
      reserve,
      added,
      improved,
      regressions,
      routes,
      newEnds,
      invocations,
      overrides,
      foreign,
      changed: changed.length,
    };
  }
}
assert.equal(registry.size, 0);
const edits = unpack('AN606').map((g) => ({
  code: g.code,
  path: g.path,
  removable: g.controls.filter((c) => c.drop).map((c) => c.j),
  alternateEnds: count(g.controls.at(-1).other, (t) => t.pass),
}));
const different = count(openings.AN610, (v, j) => v !== openings.AN611[j]);
const unseen = count(openings['AN612-new'], (v, j) => v !== openings.AN610[j] && v !== openings.AN611[j]);
publish('AN612.json', { alternatives, campaigns, different, unseen, edits, replay: replay.stats });
console.log('AN612', replay.stats, different, unseen);

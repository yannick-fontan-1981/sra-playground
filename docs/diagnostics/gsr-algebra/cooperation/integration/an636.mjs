import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { phaseRules } from '../../../../../src/gsa/phase-transfer.mjs';
const cat = (n) => [0, 1, 2].flatMap((j) => unpack('AN' + n + '-' + j));
const count = (xs, f) => xs.filter(f).length;
const trajectory = (runs) => runs.map((r) => r.events.map((e) => [e.i, e.after]));
const role = cat('631-role'),
  chain = cat('631-chain'),
  audit = cat(632),
  sources = cat(628),
  samples = unpack('AN633');
const pairs = sources.flatMap((g) => g.pairs);
const codes = role.map((r) => r.code);
assert.equal(new Set(codes).size, 137);
function summarize(rows) {
  assert.deepEqual(
    rows.map((r) => r.code),
    codes,
  );
  const successes = (k) => rows.filter((g) => g.branches[k].at(-1).pass).map((g) => g.code);
  const base = successes('local'),
    out = {};
  for (const k of Object.keys(rows[0].branches)) {
    const won = successes(k),
      events = rows.flatMap((g) => g.branches[k].flatMap((r) => r.events));
    out[k] = {
      won,
      held: count(rows, (g) => g.split !== 'development' && won.includes(g.code)),
      gained: won.filter((c) => !base.includes(c)),
      lost: base.filter((c) => !won.includes(c)),
      changed: count(rows, (g) => hash(trajectory(g.branches[k])) !== hash(trajectory(g.branches.local))),
      calls: events.length,
      directed: count(events, (e) => e.instruction),
      overrides: count(events, (e) => e.instruction && e.i !== e.baseline),
    };
  }
  return out;
}
function forecast(rows) {
  const links = rows.flatMap((g) => g.v?.links ?? []);
  return {
    plans: count(rows, (g) => g.p),
    first: count(rows, (g) => g.v?.first),
    confirmed: rows.filter((g) => g.v?.confirmed).map((g) => g.code),
    located: count(links, (l) => l.hit !== null),
    hit: count(links, (l) => l.hit),
    arms: summarize(rows),
  };
}
const refs = new Map([...role, ...chain].filter((g) => g.p).map((g) => [g.seal + g.code, g.p]));
assert.equal(audit.length, [...role, ...chain].filter((g) => g.p).length);
for (const g of audit) assert.ok(refs.has(g.seal + g.code));
const matches = audit.filter((g) => g.duration);
const initial = cat(622),
  replica = cat(623);
const series = [false, true].map((repeat) => {
  const phase = cat(repeat ? 635 : 634),
    cycle = cat(repeat ? '636-alt' : '636-local'),
    prior = repeat ? replica : initial;
  const replay = read('AN636-replay' + (repeat ? '-alt' : '') + '.json');
  assert.equal(replay.receipts, hash({ phase, cycle, ...(repeat ? {} : { chain, role }) }));
  assert.equal(replay.games, 137);
  const typeOnly = [];
  for (const [j, g] of phase.entries()) {
    const h = cycle[j],
      old = prior[j];
    assert.equal(g.code, old.code);
    assert.deepEqual(g.branches.local, h.branches.local);
    assert.deepEqual(trajectory(g.branches.local), trajectory(old.branches.repair));
    if (g.plan) assert.notEqual(g.plan.rule.fold, g.fold);
    // Post-hoc action-class filter applied to existing local trajectories.
    const a = h.plan && old.commands[h.plan.a].id,
      b = h.plan && old.commands[h.plan.b].id;
    const selected = a > 4 && a !== 6 && b <= 4;
    typeOnly.push({
      ...h,
      branches: { local: h.branches.local, typed: selected ? h.branches.cycle : h.branches.local },
    });
  }
  const releases = phase
    .filter((g) => g.plan)
    .map((g) => {
      const { rule, a, b } = g.plan;
      const events = g.branches.phase.at(-1).events;
      const check = replay.interventions.find((r) => r.code === g.code);
      assert.equal(check.a, a);
      assert.equal(check.b, b);
      const last = events.at(-1);
      assert.equal(last.i, b);
      assert.ok(check.rows[events.length - 1].winning.includes(b) === last.pass);
      return {
        code: g.code,
        source: rule.fold,
        sourcePeriod: rule.period,
        targetPeriod: last.instruction.period,
        path: events.map((e) => e.i),
        pass: last.pass,
      };
    });
  return {
    releases,
    paths: replay.wins.length,
    cyclePlans: count(cycle, (g) => g.plan),
    ...summarize(phase),
    cycle: summarize(cycle).cycle,
    typed: summarize(typeOnly).typed,
  };
});
const result = {
  games: codes.length,
  held: count(role, (g) => g.split !== 'development'),
  source: {
    games: sources.length,
    calls: sources.reduce((n, g) => n + g.calls, 0),
    pairs: pairs.length,
    multiple: count(pairs, (p) => p.links.length > 1),
    enabled: count(pairs, (p) => p.links[0].mode === 'enabled'),
  },
  chain: forecast(chain),
  role: forecast(role),
  controls: {
    pairs: audit.length,
    eligible: count(audit, (g) => g.links[0].eligible),
    supported: matches.map((g) => g.code),
    sameMode: count(matches, (g) => g.links[0].mode === refs.get(g.seal + g.code).predictions[0].mode),
    multiple: count(matches, (g) => g.duration > 1),
  },
  doses: {
    calls: samples.reduce((n, g) => n + g.calls, 0),
    rules: phaseRules(samples, -1).map(({ fold, period, phase }) => ({ fold, period, phase })),
  },
  changedMenus: count(replica, (g, j) => hash(g.commands) !== hash(initial[j].commands)),
  changedRoots: replica
    .filter((g, j) => g.branches.repair[0].events[0].state !== initial[j].branches.repair[0].events[0].state)
    .map((g) => g.code),
  series,
};
publish('AN636.json', result);
export default result;

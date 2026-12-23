import assert from 'node:assert/strict';
import { start, step, progress, digest, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { contrastOf, nominate } from '../../../../../src/gsa/cold-analogy.mjs';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const series = [620, 622, 623].map(cat),
  forks = cat(621),
  sources = cat(614);
const count = (a, f) => a.filter(f).length;
const sum = (a, f) => a.reduce((s, g) => s + f(g), 0);
const won = (g, k) => g.branches[k].at(-1).pass;
const route = (r) => r.events.map((e) => e.i).join('/');
const path = (a) => a.map(route).join('|');
const reports = [],
  checks = [],
  changes = { scenes: 0, menus: 0, distinct: 0 };
// Some native backends initialise their seed at module import. A new
// process per series prevents an earlier module instance from leaking.
import { fork } from 'node:child_process';
const worker = process.argv.includes('--worker');
if (!worker) {
  const parts = await Promise.all(
    series.map(
      (_, j) =>
        new Promise((resolve, reject) => {
          const p = fork(new URL(import.meta.url), ['--worker', String(j)], { windowsHide: true });
          let result;
          p.once('message', (m) => {
            result = m;
          });
          p.once('error', reject);
          p.once('exit', (code) => {
            if (code !== 0 || !result) reject(Error('replay series ' + j));
            else resolve(result);
          });
        }),
    ),
  );
  for (const part of parts) {
    reports.push(part.report);
    checks.push(...part.checks);
  }
  Object.assign(changes, parts[2].changes);
}
for (const [idx, data] of series.entries()) {
  if (!worker || idx !== Number(process.argv.at(-1))) continue;
  assert.equal(data.length, 137);
  assert.equal(new Set(data.map((g) => g.code)).size, 137);
  assert.equal(
    count(data, (g) => g.split !== 'development'),
    35,
  );
  const arms = Object.keys(data[0].branches);
  for (const [j, g] of data.entries()) {
    const original = series[0][j];
    assert.equal(g.code, original.code);
    if (idx === 1) assert.deepEqual(g.branches.local, original.branches.solo);
    const s = await start(g.code, 1, idx === 2 ? 'AN623/v1/' : undefined);
    assert.deepEqual(g.commands, s.commands);
    const book = nominate(sources, g.fold, s.b.frame, s.commands, idx > 0);
    assert.equal(hash(book), g.seal);
    if (idx === 2) {
      const scene = s.root !== original.branches.solo[0].events[0].state;
      const menu = hash(s.commands) !== hash(original.commands);
      changes.scenes += Number(scene);
      changes.menus += Number(menu);
      changes.distinct += Number(menu || scene);
    }
    const shared = g.branches.local.slice(0, 2),
      p = g.plan;
    const matched = idx
      ? shared.length === 2
        ? (book[shared.map((r) => r.events[0].i).join('/')] ?? null)
        : null
      : book;
    assert.deepEqual(matched, p);
    assert.deepEqual(g.prediction, contrastOf(p, shared));
    if (p) assert.notEqual(g.fold, p.fold);
    const unique = new Map();
    for (const arm of arms) {
      const runs = g.branches[arm];
      if (arm !== 'solo') assert.deepEqual(runs.slice(0, 2), shared);
      assert.ok(runs.length <= 3 && (runs.length === 3 || runs.at(-1).pass));
      assert.ok(!runs.slice(0, -1).some((r) => r.pass));
      for (const r of runs) {
        assert.ok(r.events.length <= 8);
        assert.equal(
          r.pass,
          r.events.some((e) => e.pass),
        );
        assert.equal(r.events[0].state, s.root);
        if (!r.pass) continue;
        const k = route(r);
        if (!unique.has(k)) unique.set(k, { events: r.events, arms: [] });
        unique.get(k).arms.push(arm);
      }
    }
    for (const [key, r] of unique) {
      let b = s.b,
        d;
      for (const e of r.events) {
        assert.equal(digest(b), e.state);
        assert.ok(comparable(s.b, b));
        const c = s.commands[e.i];
        assert.ok(b.availableActionIds.includes(c.id));
        if (!d) {
          const launch = await s.run(c);
          d = launch.d;
          b = launch.end;
        } else b = await step(d, c);
        assert.equal(e.after, digest(b));
      }
      assert.ok(progress(s.b, b) && b.levelsCompleted > 0);
      checks.push({
        series: [620, 622, 623][idx],
        code: g.code,
        key,
        arms: r.arms,
        completed: b.levelsCompleted,
      });
    }
  }
  const result = {};
  for (const k of arms) {
    const winners = data.filter((g) => won(g, k));
    const vs = idx ? 'local' : 'solo';
    result[k] = {
      won: winners.length,
      reserve: count(winners, (g) => g.split !== 'development'),
      codes: winners.map((g) => g.code),
      added: winners.filter((g) => !won(g, vs)).map((g) => g.code),
      lost: data.filter((g) => won(g, vs) && !won(g, k)).map((g) => g.code),
      first: [1, 2, 3].map((t) => count(winners, (g) => g.branches[k].length === t)),
      moves: sum(data, (g) => sum(g.branches[k], (r) => r.events.length)),
      changed: count(data, (g) => path(g.branches[k]) !== path(g.branches.local)),
      changedVsDirect: count(data, (g) => path(g.branches[k]) !== path(g.branches.direct)),
    };
  }
  const decisions = Object.fromEntries(
    ['supported', 'opposed', 'inconclusive', 'missing', 'unbound'].map((v) => [
      v,
      count(data, (g) => g.prediction.verdict === v),
    ]),
  );
  reports.push({
    series: [620, 622, 623][idx],
    result,
    decisions,
    repairs: data.filter((g) => g.repair?.length).map((g) => g.code),
  });
}
if (worker) {
  process.send({ report: reports[0], checks, changes });
  process.disconnect();
} else {
  const audit = {};
  for (const t of forks) {
    const g = series[0].find((g) => g.code === t.code);
    assert.equal(g.seal, t.seal);
    const label = g.prediction.verdict;
    const row = (audit[label] ??= { pairs: 0, primary: 0, other: 0, primaryNext: [0, 0], otherNext: [0, 0] });
    row.pairs++;
    row.primary += Number(t.a.pass);
    row.other += Number(t.b.pass);
    for (const [k, r] of [t.a, t.b].entries()) {
      const event = g.branches.local[k]?.events[t.j];
      if (event && r.events[t.j]) assert.equal(event.after, r.events[t.j].after);
      const next = k ? row.otherNext : row.primaryNext;
      for (const e of r.events)
        if (e.match !== null) {
          next[0] += Number(e.match);
          next[1]++;
        }
    }
  }
  publish('AN624-replay.json', checks);
  const out = {
    reports,
    changes,
    audit,
    sourceCalls: sum(sources, (s) => s.calls),
    auditCalls: sum(forks, (t) => t.a.events.length + t.b.events.length),
    replays: checks.length,
  };
  publish('AN624.json', out);
  console.log(out.changes, checks.length);
}

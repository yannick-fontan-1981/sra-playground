// Pass the trace directory once to archive. No arguments verifies and
// reconstructs every total without running a player or consulting the network.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const dir = process.argv[2],
  url = (f) => new URL(f, import.meta.url);
const archive = url('I1B-I3B.json.gz'),
  summary = url('I1B-I3B.json');
const read = (n) => readFileSync(join(dir, n), 'utf8').trim().split('\n').map(JSON.parse);
const hash = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');
const control = ['AMZE', 'LOGI', 'HANO', 'SMLP', 'SKBN', 'SS01'];
const drop = ['SS01', 'AMZE', 'LOGI'];
const runs = [
  'measure',
  'plain',
  'remove',
  'retry',
  'handover',
  'meter5',
  'meter6',
  'normalB',
  'i3b-start',
  'i3b-six',
];
const names = [
  ...control.map((c) => 'measure.' + c),
  ...drop.map((c) => 'remove.' + c),
  'retry.SKBN',
  'handover.SKBN',
  'meter5.DIM5',
  'meter6.DIM6',
];
const data = dir
  ? {
      runs: Object.fromEntries(runs.map((n) => [n, read(n)])),
      meters: Object.fromEntries(names.map((n) => [n, read(n + '.meter')])),
      pairs: [5, 6].map((i) => read('seriesB' + i)[0]),
    }
  : JSON.parse(gunzipSync(readFileSync(archive)));
const get = (r, c) => data.runs[r].find((v) => v.code === c);
const command = (x) => [x.action.action_ref, x.action.data ?? {}];
const cmd = (v) => ['ACTION' + v[0], v[1] ?? {}];
const add = (table, key, n = 1) => (table[key] = (table[key] ?? 0) + n);
const families = {},
  modules = {};
function meter(name) {
  const [test, code] = name.split('.');
  const rows = data.meters[name],
    r = get(test, code);
  assert.equal(r.actions, rows.length);
  assert.equal(r.authority, r.actions);
  assert.equal(
    r.levels,
    rows.reduce((s, x) => s + x.credit, 0),
  );
  let ticket, offset;
  const base = ['meter5', 'meter6', 'measure'].includes(test);
  for (const [i, x] of rows.entries()) {
    assert.equal(x.n, i + 1);
    if (i) assert.equal(x.ref, rows[i - 1].after);
    if (ticket !== x.ticket) {
      ticket = x.ticket;
      offset = 0;
      assert(x.proposals.some((p) => p.family === x.family && !p.withdrawn));
    }
    assert.equal(x.index, offset++);
    if (r.effects) assert.deepEqual(command(x), cmd(r.effects[i]));
    if (!base) continue;
    const entry = (k) =>
      (families[k] ??= {
        asked: 0,
        offered: 0,
        refused: 0,
        tickets: 0,
        commands: 0,
        confirmed: 0,
        contradicted: 0,
        other: 0,
      });
    for (const [key, n] of Object.entries(x.queries)) entry(key).asked += n;
    for (const p of x.proposals) entry(p.family).offered++;
    for (const f of x.refusals) entry(f.family).refused++;
    const selected = entry(x.family);
    if (!x.index) selected.tickets++;
    selected.commands++;
    selected[x.matched === true ? 'confirmed' : x.matched === false ? 'contradicted' : 'other']++;
    for (const [fn, n] of Object.entries(x.calls)) add(modules, fn.split('/')[0], n);
  }
  return {
    name,
    levels: r.levels,
    commands: r.actions,
    tickets: rows.filter((x) => !x.index).length,
    withdrawals: rows.flatMap((x) => x.proposals).filter((p) => p.withdrawn).length,
    recovered: rows.filter((x) => x.recovered).length,
    firstRecovery: rows.find((x) => x.recovered)?.n ?? null,
    actionsByLevel: r.levelStats.map((l) => l.actions),
    reason: r.reason,
  };
}
const measured = names.map(meter);
for (const c of control) {
  const a = get('plain', c),
    b = get('measure', c);
  assert(a.levels === 1 && b.levels === 1 && a.levelStats[0].prefixHash);
  assert.equal(a.levelStats[0].prefixHash, b.levelStats[0].prefixHash);
  assert.deepEqual(a.effects.map(cmd), b.effects.map(cmd));
}
function compare(code, test) {
  const left = data.meters['measure.' + code],
    right = data.meters[test + '.' + code];
  const initial = (r) => r.ref.split(':frame:').at(-1);
  assert.equal(initial(left[0]), initial(right[0]));
  let i = 0;
  while (i < Math.min(left.length, right.length) && hash(command(left[i])) === hash(command(right[i]))) {
    assert.equal(initial({ ref: left[i].after }), initial({ ref: right[i].after }));
    i++;
  }
  const a = get('measure', code),
    b = get(test, code);
  assert.deepEqual(a.levelStats[0].budget, b.levelStats[0].budget);
  return {
    code,
    test,
    change: i === left.length && left.length === right.length ? null : i + 1,
    commands: [left.length, right.length],
    delta: b.levels - a.levels,
    methods: [left, right].map((rows) => [...new Set(rows.map((x) => x.family))]),
  };
}
const alternatives = [...drop.map((c) => compare(c, 'remove')), compare('SKBN', 'retry')];
const paired = data.pairs.map(({ code, arms }) => {
  const a = arms.active,
    b = arms['fixed-contact'],
    r = get('normalB', code);
  assert.deepEqual(a.log[0], b.log[0]);
  assert.deepEqual(
    a.stats.slice(0, 2).map((x) => x.budget),
    b.stats.map((x) => x.budget),
  );
  assert.equal(a.actions, a.authority);
  assert.equal(a.records, a.actions);
  assert.equal(a.stops, 0);
  assert.equal(b.authority, b.actions);
  assert.equal(a.log.at(-1).credits, a.levels);
  assert.equal(b.log.at(-1).credits, b.levels);
  assert.equal(a.levels, r.levels);
  const metered = data.meters['meter' + code.at(-1) + '.' + code];
  assert.deepEqual(r.effects.map(cmd), metered.slice(0, r.actions).map(command));
  assert.deepEqual(
    r.effects.map((x) => x[0]),
    a.log.slice(1).map((x) => x.action),
  );
  let i = 1;
  while (
    i <= Math.min(a.actions, b.actions) &&
    a.log[i].action === b.log[i].action &&
    hash(a.log[i].data ?? null) === hash(b.log[i].data ?? null)
  ) {
    assert.equal(a.log[i].frame, b.log[i].frame);
    i++;
  }
  assert(i > a.stats[0].actions);
  return {
    code,
    active: a.stats,
    fixed: b.stats,
    delta: a.levels - b.levels,
    changeInSecondLevel: i - a.stats[0].actions,
    choices: [a.log[i].action, b.log[i].action],
    trial: metered.find((x) => x.trial)?.trial,
    unchangedCommands: r.actions,
  };
});
const selected = Object.values(families);
const totals = {
  families: selected.length,
  offering: selected.filter((x) => x.offered).length,
  used: selected.filter((x) => x.commands).length,
};
for (const field of Object.keys(selected[0])) totals[field] = selected.reduce((n, x) => n + x[field], 0);
const report = { totals, paired, alternatives, measured, modules, families };
if (dir) {
  writeFileSync(archive, gzipSync(JSON.stringify(data), { level: 9 }));
  writeFileSync(summary, JSON.stringify(report, null, 2) + '\n');
} else assert.deepEqual(report, JSON.parse(readFileSync(summary)));
console.log(totals, modules);

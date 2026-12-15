// Group only receipts made on the same frozen pilot. Comparisons use the
// per-level prefixes of both public effects and native plans.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const local = (f) => new URL(f, import.meta.url);
const base = read(local('../rs05k4/native.json')).records;
const control = read(local('continuity.json'));
assert.equal(base.length, 7);
const rows = [],
  csv = [
    'jeu,niveau,crédit_K4,crédit_L,plafond,actions,undo,reprise,gestes,cumul,trajectoire_identique,tickets_identiques',
  ];
const revision = '6f8eaae17406aaad34c3b1bd06b5f615ea7ee03e';
for (const { code, candidate: b, harness } of base) {
  const g = read(join(process.argv[2], code + '-observe.json'));
  const a = g.maintenance;
  assert.equal(g.revision, revision);
  assert.equal(g.harness, harness);
  assert.equal(g.code, code);
  assert.equal(g.workers, 1);
  assert.equal(g.mode, 'observe');
  assert.equal(a.arm, 'complete');
  assert.equal(g.cap, b.cap);
  assert.equal(g.credit, g.levels.filter((l) => l.won).length);
  assert.equal(g.levels.length, Math.min(g.credit + 1, g.target));
  assert.equal(g.trace, g.levels.at(-1).trace);
  assert.equal(g.tickets, g.levels.at(-1).tickets);
  assert.ok(['target_levels_completed', 'level_action_budget'].includes(g.reason));
  let cost = 0,
    creditedCost = 0;
  const first = g.levels.find(
    (l) => l.trace !== b.levels[l.level - 1]?.trace || l.tickets !== b.levels[l.level - 1]?.tickets,
  );
  for (const [i, l] of g.levels.entries()) {
    const prev = b.levels[i];
    assert.equal(l.level, i + 1);
    assert.equal(a.tickets.filter((t) => t.level === l.level).length, l.actions);
    assert.ok(l.actions <= g.cap);
    const total = l.actions + l.undo + l.reset;
    cost += total;
    if (l.won) creditedCost = cost;
    csv.push(
      [
        code,
        l.level,
        prev ? Number(prev.won) : '',
        Number(l.won),
        g.cap,
        l.actions,
        l.undo,
        l.reset,
        total,
        cost,
        prev ? Number(prev.trace === l.trace) : '',
        prev ? Number(prev.tickets === l.tickets) : '',
      ].join(','),
    );
  }
  if (code === 'SS11') {
    assert.equal(first.level, 7);
    assert.equal(creditedCost, 258);
    assert.equal(g.credit, 7);
    assert.equal(b.credit, 6);
    assert.deepEqual(a.tickets.slice(0, 258), control.tickets);
    assert.deepEqual(a.cases, [control.trace]);
    assert.deepEqual(a.returns, control.returns);
  } else {
    assert.ok(!first, code);
    assert.equal(g.credit, b.credit);
    assert.equal(a.cases.length, 0);
  }
  rows.push({
    code,
    harness,
    cap: g.cap,
    base: b.credit,
    credit: g.credit,
    creditedCost,
    firstDifference: first?.level ?? null,
    reason: g.reason,
    readings: a.readings,
    proposals: a.cases.length,
    peakKiB: g.peakKiB,
    levels: g.levels,
  });
}
const sum = (k) => rows.reduce((s, r) => s + r[k], 0);
console.table(
  rows.map(({ code, base, credit, creditedCost, firstDifference }) => ({
    code,
    base,
    credit,
    creditedCost,
    firstDifference,
  })),
);
writeFileSync(
  local('levels.json'),
  JSON.stringify({ revision, base: sum('base'), credits: sum('credit'), rows }, null, 2) + '\n',
);
writeFileSync(local('niveaux.csv'), csv.join('\n') + '\n');

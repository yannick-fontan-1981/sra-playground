import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const [dir, mode] = process.argv.slice(2);
const read = (name) => readFileSync(join(dir, name), 'utf8').trim();
const files = (name) =>
  existsSync(join(dir, name + '.jsonl'))
    ? read(name + '.jsonl')
        .split(/\r?\n/)
        .map(JSON.parse)
    : [];
const hash = (data) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const observed = ['observe0', 'observe1', 'comb', 'final', 'observe'].flatMap(files);
const complete = (code) =>
  observed.findLast((x) => x.code === code && x.reason === 'target_levels_completed');
const base = complete('LP85'),
  cuts = [];
const cmd = ([id, point]) => (id === 6 ? 'ACTION6:' + point.x + ',' + point.y : 'ACTION' + id);
const stats = (r) => ({ wallMs: r.levelStats.reduce((n, l) => n + l.ms, 0), peakKiB: r.audit.peakKiB });
const budgets = (r) => r.levelStats.map((l) => l.budget);
const validate = (r) => {
  assert.equal(r.mode, 'sic');
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.audit.tickets.length, r.actions);
  assert.equal(r.authority, r.actions);
  assert.ok(
    r.levelStats.every((l) => l.won && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs),
  );
};
validate(base);
assert.deepEqual(
  base.relations.proofs.map((p) => p.order),
  [143, 145, 146],
);
const offset = base.levelStats.slice(0, -1).reduce((s, l) => s + l.actions, 0);
for (const [i, p] of base.relations.proofs.entries()) {
  const n = p.order;
  const d = p.dependencies[[0, 17, 34][i]];
  assert.equal(p.dependencies.length, 35);
  assert.equal(new Set(p.dependencies.map((d) => d.from)).size, 35);
  assert.equal(d.withProof, null);
  assert.equal(d.withoutProof, d.source.command);
  if (mode === 'prepare') {
    writeFileSync(join(dir, n + '.json'), JSON.stringify({ at: p.at, ...d.source }));
    continue;
  }
  const [alt] = files('cut' + n);
  validate(alt);
  assert.deepEqual(JSON.parse(read(n + '.json')), { at: p.at, ...d.source });
  assert.equal(alt.code, base.code);
  assert.equal(alt.audit.removed, 1);
  assert.equal(alt.levels, base.levels);
  assert.deepEqual(budgets(alt), budgets(base));
  assert.deepEqual(alt.effects.slice(0, n - 1), base.effects.slice(0, n - 1));
  assert.equal(
    alt.audit.tickets.findIndex((t, j) => t !== base.audit.tickets[j]),
    n - 1,
  );
  assert.equal(cmd(alt.effects[n - 1]), d.withoutProof);
  assert.equal(alt.effects[n - 1][7], d.reader);
  assert.notEqual(p.command, d.withoutProof);
  cuts.push({
    order: n,
    gesture: n - offset,
    level: p.level,
    at: p.at,
    removed: d,
    actual: p.command,
    family: p.family,
    alternate: cmd(alt.effects[n - 1]),
    delta: alt.actions - base.actions,
    priorTickets: hash(alt.audit.tickets.slice(0, n - 1)),
    alternateTrace: alt.trace,
  });
}
if (mode === 'prepare') process.exit(0);
const games = [];
for (const ref of files('sic')) {
  const o = complete(ref.code);
  validate(ref);
  validate(o);
  assert.equal(o.relations.mode, 'observe');
  assert.deepEqual(budgets(o), budgets(ref));
  assert.equal(o.trace, ref.trace);
  assert.deepEqual(o.effects, ref.effects);
  assert.deepEqual(o.audit.tickets, ref.audit.tickets);
  const rows = o.relations.proofs;
  assert.deepEqual(
    o.audit.voices,
    rows.map((r) => [r.order, r.dependencies.length, r.after]),
  );
  for (const row of rows) {
    assert.equal(cmd(o.effects[row.order - 1]), row.command);
    for (const d of row.dependencies) {
      assert.ok(d.from < row.order);
      assert.equal(cmd(o.effects[d.from - 1]), d.source.command);
      if (row.experiments.length) {
        assert.equal(d.withoutProof, null);
        assert.deepEqual(d.supported, ['C08', 'C11', 'C13', 'C24', 'C25']);
        assert.deepEqual(d.independent, ['C01', 'C02']);
        assert.equal(row.experiments[0].attributed, false);
        assert.equal(row.experiments[0].action, row.command);
        assert.equal(row.effects[0].verdict, row.credit ? 'credit' : 'confirmed');
      }
    }
  }
  assert.equal(rows.length, { COMB: 79, TEQU: 5, LP85: 3, FITE: 0 }[o.code]);
  games.push({
    code: o.code,
    levels: o.levels,
    actions: o.actions,
    trace: o.trace,
    tickets: hash(o.audit.tickets),
    sic: stats(ref),
    observe: stats(o),
    readings: rows.length,
    distinctRoots: new Set(rows.flatMap((p) => p.dependencies.map((d) => d.from))).size,
    confirmed: rows.filter((p) => p.effects.some((e) => e.verdict === 'confirmed')).length,
    terminal: rows.filter((p) => p.credit).length,
    sample: rows.find((p) => p.experiments.length),
  });
}
assert.equal(new Set(games.map((g) => g.code)).size, 4);
const transfer = JSON.parse(read('transfer.json'));
assert.equal(transfer.length, 2);
for (const t of transfer)
  assert.deepEqual(
    t.runs.map((r) => r.path.length),
    [2, 2, 4],
  );
const failed = observed
  .filter((r) => r.reason !== 'target_levels_completed')
  .map(({ code, reason, actions, levels }) => ({ code, reason, actions, levels }));
const physical = JSON.parse(read('physical.json'));
assert.deepEqual(
  physical.map((x) => x.credits),
  [1, 1, 0],
);
console.log(JSON.stringify({ games, cuts, transfer, physical, failed }, null, 2));

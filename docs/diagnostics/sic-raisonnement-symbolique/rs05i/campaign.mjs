import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { coherences } from '../../../../src/sic/coherence-library.ts';
import { EXPERIMENTAL_GAMES } from '../../../../src/games/playground-catalog.ts';
const matrix = JSON.parse(
  execFileSync(process.execPath, ['docs/diagnostics/sic-raisonnement-symbolique/rs05b/campagne.mjs'], {
    encoding: 'utf8',
  }),
);
const extra = EXPERIMENTAL_GAMES.filter((g) => ['RLAI', 'RSRV'].includes(g.code));
assert.deepEqual(
  extra.map((g) => [g.code, g.levels]),
  [
    ['RLAI', 6],
    ['RSRV', 6],
  ],
);
matrix.include.push({ codes: extra.map((g) => g.code).join(','), label: 'signal' });
const roster = matrix.include.flatMap((l) => l.codes.split(','));
assert.equal(roster.length, 111);
assert.equal(new Set(roster).size, 111);
const [path, label, sha] = process.argv.slice(2);
if (!path) {
  console.log(JSON.stringify(matrix));
  process.exit(0);
}
const all = label === 'all',
  selection = all ? matrix.include : matrix.include.filter((l) => l.label === label);
assert.ok(selection.length);
const keys = Object.keys(coherences);
assert.equal(keys.length, 28);
const report = [];
for (const lot of selection) {
  const folder = all ? path + '/rs05b-' + lot.label : path;
  assert.equal(readFileSync(folder + '/source.sha', 'utf8').trim(), sha);
  const rows = readFileSync(folder + '/strict.jsonl', 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => JSON.parse(l));
  assert.deepEqual(
    rows.map((r) => r.code),
    lot.codes.split(','),
  );
  for (const r of rows) {
    const { code, actions, levels, audit, levelStats } = r;
    assert.equal(r.reason, 'target_levels_completed', code + ' ' + r.message);
    assert.equal(r.mode, 'sic');
    assert.equal(r.parallelWorkers, 1);
    assert.equal(actions, r.authority);
    assert.equal(audit.returns, actions);
    assert.equal(levelStats.length, levels);
    for (const id of [...Object.keys(audit.checks), ...Object.keys(audit.tickets)])
      assert.ok(keys.includes(id));
    if (lot.label === 'signal') {
      assert.equal(levels, 6);
      assert.ok(audit.tickets.C13 && audit.information.length);
      levelStats.forEach((l, i) => {
        assert.equal(l.budget.actions, 80);
        assert.equal(l.budget.activeTimeMs, 90000);
        assert.ok(l.won && l.level === i + 1 && l.actions <= 80 && l.scoredMs <= 90000);
      });
    }
    const decisive = {};
    const orders = new Set();
    for (const d of audit.decisions) {
      assert.ok(d.order >= 1 && d.order <= actions && !orders.has(d.order));
      orders.add(d.order);
      assert.ok(d.actual && d.without.none && d.without.H);
      for (const id of d.changes) decisive[id] = (decisive[id] ?? 0) + 1;
    }
    report.push({
      decisive,
      code,
      actions,
      levels,
      trace: r.trace,
      perLevel: levelStats.map((l) => l.actions),
      ...audit,
    });
  }
}
if (all) {
  assert.equal(report.length, 111);
  assert.equal(
    report.reduce((n, r) => n + r.levels, 0),
    720,
  );
  const coverage = Object.fromEntries(
    keys.map((id) => [
      id,
      Object.fromEntries(
        ['checks', 'positive', 'tickets', 'decisive'].map((field) => [
          field,
          report.filter((r) => r[field][id]).map((r) => r.code),
        ]),
      ),
    ]),
  );
  writeFileSync('audit.json', JSON.stringify({ sha, coverage, report }, null, 2) + '\n');
  const matrix = [
    'code,levels,actions,' + keys.join(','),
    ...report.map((r) =>
      [
        r.code,
        r.levels,
        r.actions,
        ...keys.map((id) =>
          [r.checks[id] ?? 0, r.positive[id] ?? 0, r.tickets[id] ?? 0, r.decisive[id] ?? 0].join('/'),
        ),
      ].join(','),
    ),
  ];
  writeFileSync('audit.csv', matrix.join('\n') + '\n');
  console.log(coverage);
}

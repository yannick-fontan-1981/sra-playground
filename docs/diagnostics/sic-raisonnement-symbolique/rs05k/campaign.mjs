import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { coherences } from '../../../../src/sic/coherence-library.ts';
import { rules } from '../../../../src/sic/relation-hypotheses.ts';
const prior = JSON.parse(readFileSync(new URL('../rs05i/audit.json', import.meta.url)));
const matched = JSON.parse(readFileSync(new URL('../rs05j/report.json', import.meta.url)));
const inventory = JSON.parse(
  execFileSync(process.execPath, ['docs/diagnostics/sic-raisonnement-symbolique/rs05i/campaign.mjs'], {
    encoding: 'utf8',
  }),
);
const [path, label, sha] = process.argv.slice(2);
const all = label === 'all';
const lots = inventory.include.filter((l) => all || l.label === label);
assert.ok(lots.length);
const games = [];
for (const lot of lots) {
  const dir = all ? path + '/rs05b-' + lot.label : path;
  assert.equal(readFileSync(dir + '/source.sha', 'utf8').trim(), sha);
  const rows = readFileSync(dir + '/strict.jsonl', 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => JSON.parse(l));
  assert.deepEqual(
    rows.map((r) => r.code),
    lot.codes.split(','),
  );
  for (const r of rows) {
    const { code, relations, actions, levels, levelStats, trace } = r;
    const refJ = matched.games.find((g) => g.code === code);
    const base = refJ?.run ?? prior.report.find((g) => g.code === code);
    assert.equal(r.reason, 'target_levels_completed', code + ' ' + r.reason + ' ' + r.message);
    assert.equal(r.mode, 'sic');
    assert.equal(r.parallelWorkers, 1);
    assert.equal(r.authority, actions);
    assert.equal(levels, base.levels);
    assert.equal(levelStats.length, levels);
    assert.equal(relations.mode, 'active');
    assert.deepEqual(Object.keys(relations.counts), rules);
    assert.ok(relations.scanned > 0);
    assert.equal(trace, levelStats.at(-1).prefixHash);
    for (const [i, l] of levelStats.entries()) {
      assert.ok(
        l.won && l.level === i + 1 && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs,
      );
      if (lot.label === 'signal') {
        assert.equal(l.budget.actions, 80);
        assert.equal(l.budget.activeTimeMs, 90000);
      }
    }
    for (const receipt of relations.receipts) {
      if (receipt.applied) assert.equal(receipt.action, receipt.actual);
      for (const id of receipt.rules) assert.ok(rules.includes(id));
    }
    games.push({
      code,
      trace,
      levels,
      actions,
      perLevel: levelStats.map((l) => l.actions),
      ms: levelStats.reduce((n, l) => n + l.ms, 0),
      reference: refJ?.source ?? prior.sha,
      original: base.actions,
      ...(r.viability && { viability: r.viability }),
      same: base.trace === trace,
      relations,
    });
  }
}
if (all) {
  assert.equal(games.length, 111);
  assert.equal(new Set(games.map((g) => g.code)).size, 111);
  assert.equal(
    games.reduce((n, g) => n + g.levels, 0),
    720,
  );
  const ids = Object.keys(coherences);
  const cells = games.map((g) =>
    [
      g.code,
      g.levels,
      g.actions,
      g.original,
      g.same,
      ...ids.map((id) => {
        const c = g.relations.counts[id];
        return c ? [c.activated, c.proposed, c.applied, c.confirmed, c.contradicted].join('/') : '';
      }),
    ].join(','),
  );
  writeFileSync(
    'matrix.csv',
    ['game,levels,actions,baseline,sameTrace,' + ids.join(','), ...cells].join('\n') + '\n',
  );
  writeFileSync('report.json', JSON.stringify({ sha, rules, games }, null, 2) + '\n');
  console.log(
    'changed',
    games.filter((g) => !g.same).map((g) => [g.code, g.actions - g.original]),
  );
}

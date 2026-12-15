import assert from 'node:assert/strict';
import { traceReadings } from '../../../../src/sic/inner-voice-lineage.ts';
import { independentPredictionSupport } from '../../../../src/sic/independent-prediction.ts';
import { decisions } from './transferts.mjs';
import { read, save } from './archive.mjs';
const hypothesis = 'observed_local_rewrite';
const projected = read('parcours').map((t) => {
  assert.deepEqual(t.current, t.prior);
  assert.equal(t.current.levels.filter((t) => t.won).length, 6);
  assert.equal(
    t.current.levels.reduce((a, b) => a + b.actions, 0),
    t.actions,
  );
  const gates = { reuse: 0, tests: 0, uses: 0, cuts: 0, changed: 0, aliases: 0, first: null };
  for (const d of t.trials) {
    const rows = d.prior.map((p) => {
      const ref = d.at.split(':revision:')[0] + ':revision:' + (p.previous + 1) + ':frame:' + p.frame;
      return {
        address: p.point.join(','),
        ref,
        source: ref,
        expected: p.expected,
        actual: p.expected,
        hypotheses: [hypothesis],
      };
    });
    function support(list, without) {
      return independentPredictionSupport([hypothesis], list, d.at, without)[0];
    }
    const reuse = (ms) => ms.length >= 2 && ms.some((m) => m.expected === d.expected);
    const s = support(rows);
    assert.deepEqual(s.matches, rows);
    assert.deepEqual(s.lineage.shared, []);
    const active = reuse(s.matches);
    assert.equal(active, d.strategy === 'apply_local_repair');
    if (active) gates.reuse++;
    else gates.tests++;
    gates.uses += rows.length;
    for (const m of rows) {
      const copy = { ...m, address: 'duplicate address', ref: 'copy' };
      for (const list of [
        [copy, ...rows],
        [...rows, copy],
      ]) {
        const edited = support(list);
        assert.deepEqual(edited.matches, rows);
        assert.deepEqual(edited.lineage.shared, [m.source]);
        const withdrawn = support(list, m.source);
        assert.deepEqual(
          withdrawn.matches,
          rows.filter((p) => p !== m),
        );
      }
      if (!active && reuse([...rows, copy])) gates.aliases++;
      gates.cuts++;
      if (active && !reuse(support(rows, m.source).matches)) {
        gates.changed++;
        gates.first ??= {
          level: d.level,
          order: d.order,
          removed: d.prior[rows.indexOf(m)].previous,
          prior: d.prior.map((p) => p.previous),
        };
      }
    }
  }
  for (const d of t.decisions) {
    const uses = d.chosen.support.map((claim) => ({ claim, source: d.at }));
    assert.equal(uses.length, 2);
    assert.equal(t.commands[d.order - 1], d.command);
    assert.ok(d.common.includes(d.command));
    assert.deepEqual(traceReadings(d.at, uses), d.chosen.lineage);
    assert.deepEqual(d.chosen.lineage.shared, [d.at]);
    const cut = traceReadings(d.at, uses, d.at);
    assert.equal(cut.evidence.length, 0);
    assert.deepEqual(cut.unresolved, d.chosen.support);
  }
  assert.equal(t.C15, t.decisions.filter((d) => d.chosen.question?.id === 'C15').length);
  return {
    code: t.code,
    actions: t.actions,
    ...(t.trials.length ? gates : { agreements: t.decisions.length, c15: t.C15 }),
  };
});
const measures = { projected, transfers: await decisions() };
if (process.argv.includes('--write')) save('mesures', measures);
else assert.deepEqual(measures, read('mesures'));
console.log(JSON.stringify(projected));

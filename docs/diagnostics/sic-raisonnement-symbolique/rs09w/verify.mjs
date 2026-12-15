import assert from 'node:assert/strict';
import { read } from './archive.mjs';
import { forecastCorrection, reviewCorrection, without } from './lecteur.mjs';
for (const run of read('parcours')) {
  const { code, decisions } = run;
  assert.deepEqual(run.current, run.prior);
  const tally = { C27: 0, C10: 0, C18: 0, noTime: 0, fixed: 0 };
  const episodes = new Map();
  const grouped = [];
  for (const { order, level, p, result, readings } of decisions) {
    assert.deepEqual(forecastCorrection(p), result);
    for (const id of ['C27', 'C10', 'C18']) {
      const cut = without(p, id);
      assert.equal(!cut, id === 'C27' || !!result.gaps.length);
      tally[id] += Number(!cut);
    }
    assert.equal(forecastCorrection({ ...p, remaining: p.changes.length - 1 }), null);
    tally.noTime++;
    const fixed = forecastCorrection({ ...p, fixed: result.held });
    assert.equal(!fixed, !!result.gaps.length);
    tally.fixed += Number(!fixed);
    assert.equal(readings.length, result.gaps.length);
    for (const [i, { role, left, due, reading }] of readings.entries()) {
      const g = result.gaps[i];
      const tick = due - order + 1;
      assert.deepEqual([role, left, tick], [g.role, order + g.left - 1, g.due]);
      const review = reviewCorrection(result, tick, reading);
      const id = [level, role, left, due].join('/');
      if (episodes.has(id)) assert.deepEqual(episodes.get(id), review !== null);
      episodes.set(id, review !== null);
      if (reading) {
        assert.ok(review.restored.includes(role));
        assert.equal(review.matched, true);
        // Equal totals, with a measured relation replaced by another.
        const replaced = reading.present.map((t) => (t === role ? 'foreign' : t));
        assert.deepEqual(reviewCorrection(result, tick, { ...reading, present: replaced }).lost, [role]);
      } else assert.equal(review, null);
    }
    grouped[level] ??= { plans: 0, temporary: 0 };
    grouped[level].plans++;
    grouped[level].temporary += Number(!!readings.length);
  }
  console.log(code, decisions.length, tally, Object.fromEntries(episodes), grouped.slice(1));
}

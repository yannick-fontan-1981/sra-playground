import assert from 'node:assert/strict';
import { read } from './archive.mjs';
import { observeRepairs, resumeRepairs, without } from './lecteur.mjs';
import { pairPreparations, comparePair } from '../../../../src/sic/inner-voice-paired-test.ts';

function comparison(a, b, factor, outcome) {
  const preparation = (row) => ({
    witness: 'occupancy/' + row.role,
    settings: { prefix: row.prefix, release: row.arm[0], repair: row.arm[1] },
  });
  const measured = (row) => ({ ...preparation(row), ref: row.id, result: String(row[outcome]) });
  const pair = pairPreparations('read', factor, preparation(a), preparation(b));
  assert.ok(pair);
  if (a[outcome] == null || b[outcome] == null) return;
  return comparePair(pair, measured(a), measured(b));
}
for (const run of read('parcours')) {
  const { code, decisions, memory, controls } = run;
  assert.deepEqual(run.prior, run.current);
  const prior = read('../rs09w/parcours').find((t) => t.code === code);
  assert.deepEqual(prior.current, run.current);
  const episodes = [];
  for (const { order, level, args, result } of memory) {
    const [m, e, plan, tick] = args;
    assert.deepEqual(observeRepairs(...args), result);
    if (m?.open.length) {
      const last = memory.find((t) => t.order === order - 1);
      assert.deepEqual(last.result.next, m);
    }
    assert.deepEqual(result.unknown, []);
    assert.deepEqual(result.missed, []);
    assert.equal(without(observeRepairs, args, 'C11').opened.length, 0);
    if (e.boundary) {
      assert.equal(e.change.frame, 0);
      const blind = observeRepairs(m, { ...e, change: { ...e.change, frame: undefined } }, plan, tick);
      assert.deepEqual(blind.restored, []);
      assert.equal(blind.unknown.length, result.restored.length);
    }
    for (const d of result.opened) {
      assert.equal(d.created, e.after);
      assert.equal(d.before, e.before);
      assert.equal(e.change.prior.includes(d.role), true);
      assert.equal(e.change.present.includes(d.role), false);
      const due = order + d.remaining;
      const closed = memory.filter((t) =>
        t.result.restored.some((u) => u.created === d.created && u.role === d.role),
      );
      assert.equal(closed.length, 1);
      assert.equal(closed[0].order, due);
      const finish = closed[0].args[1];
      assert.ok(finish.change.present.includes(d.role));
      assert.ok(!finish.change.prior.includes(d.role));
      const next = decisions.find((t) => t.order > order);
      assert.ok(next.result.uses.some((u) => u.created === d.created && u.at + next.order - 1 === due));
      const variants = controls.filter((k) => k.left === order && k.role === d.role && k.due === due);
      assert.deepEqual(
        variants.map((k) => k.arm),
        ['00', '01', '10'],
      );
      const [none, repair, release] = variants;
      const active = { ...none, arm: '11', id: finish.after, intermediate: false, atDue: true, won: true };
      assert.equal(comparison(none, release, 'release', 'intermediate').different, true);
      assert.equal(comparison(repair, active, 'release', 'intermediate').different, true);
      assert.equal(comparison(release, active, 'repair', 'atDue').different, true);
      assert.equal(comparison(release, active, 'repair', 'won').different, true);
      assert.equal(
        variants.some((t) => t.won),
        false,
      );
      episodes.push({
        level,
        left: order,
        role: d.role,
        due,
        frame: finish.change.frame,
        withoutEither: none.atDue,
        repairAlone: repair.atDue,
        localInteraction: comparison(none, repair, 'repair', 'atDue')?.different === false,
      });
    }
  }
  for (const { args, result, order, proof } of decisions) {
    const [m, p] = args;
    assert.deepEqual(resumeRepairs(...args), result);
    assert.equal(without(resumeRepairs, args, 'C28'), null);
    assert.equal(m.source, p.source);
    for (const use of result.uses) {
      assert.ok(proof.includes(use.created) && proof.includes(use.before));
      assert.equal(use.at, use.remaining);
      const expired = {
        ...m,
        open: m.open.map((d) => (d.role === use.role ? { ...d, remaining: d.remaining - 1 } : d)),
      };
      assert.equal(resumeRepairs(expired, p), null);
      assert.ok(episodes.some((t) => t.due === order + use.at - 1 && t.role === use.role));
    }
    assert.deepEqual(resumeRepairs(null, p)?.uses, []);
  }
  assert.equal(episodes.length * 3, controls.length);
  console.log(
    code,
    decisions.length,
    decisions.reduce((n, d) => n + d.result.uses.length, 0),
    memory.length,
  );
  console.table(episodes);
}

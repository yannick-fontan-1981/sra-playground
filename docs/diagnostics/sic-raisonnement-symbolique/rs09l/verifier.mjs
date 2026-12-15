import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url)));
const [joint, marker] = read('parcours'),
  cut = read('retrait'),
  local = read('transferts'),
  history = read('avant');
for (const run of [joint, marker]) {
  assert.deepEqual(run.current, run.prior);
  assert.equal(run.revision, cut.revision);
  assert.equal(run.mode, 'sic');
  assert.equal(run.parallelWorkers, 1);
  assert.deepEqual(run.recoveries, { reset: 0, undo: 0 });
  assert.equal(run.reason, 'target_levels_completed');
  assert.equal(
    run.actions,
    run.current.levels.reduce((n, l) => n + l.actions, 0),
  );
  assert.equal(run.commands.length, run.actions);
  assert.equal(run.rows.length, run.C12.read);
  assert.equal(run.interventions.length, run.C12.executed);
  assert.equal(run.C12.decisive, 0);
  const chosen = run.rows.filter((p) => p.phase === 'intervention');
  assert.deepEqual(
    chosen.map((p) => p.order),
    run.interventions.map((p) => p.order),
  );
  for (const r of run.rows) {
    assert.equal(r.command, run.commands[r.order - 1]);
    assert.ok(r.at.includes(':revision:' + r.order + ':'));
    assert.equal(r.transition.length, 2);
    assert.deepEqual(r.transition[0].slice(0, 4), r.transition[1].slice(0, 4));
    assert.notEqual(r.transition[0][4], r.transition[1][4]);
    if (r.contact) {
      const { turns } = r.contact,
        n = r.positions.length;
      assert.equal(r.phase, turns ? 'preparation' : 'intervention');
      assert.deepEqual(r.positions[(r.position + 1) % n], r.contact.next ?? r.contact.markerNext);
      for (const k of [0, 1]) assert.deepEqual(r.positions[(r.position + turns + k) % n], r.to);
      if (turns) {
        const next = run.rows.find((p) => p.order === r.order + 1);
        assert.equal(next.origin, r.origin);
        assert.equal(next.contact.turns, turns - 1);
        assert.deepEqual(next.counter, r.counter);
      }
    } else assert.equal(r.phase, r.edit ? 'preparation' : 'intervention');
  }
}
assert.deepEqual([joint.actions, joint.rows.length, marker.actions, marker.rows.length], [59, 24, 271, 31]);
assert.deepEqual(
  joint.interventions.map((t) => t.order),
  [37, 44, 50, 59],
);
assert.ok(joint.interventions.every((t) => t.effects[0][5] === t.level));
assert.deepEqual(
  marker.interventions.map((t) => t.order),
  [136, 189, 241, 270],
);
for (const t of marker.interventions) {
  assert.equal(t.effects.length, 2);
  assert.deepEqual(
    t.effects.map((e) => e[0]),
    [5, 5],
  );
  assert.equal(t.effects[0][5], t.level - 1);
  assert.equal(t.effects[1][5], t.level - Number(t.order === 241));
}
assert.deepEqual(
  [cut.levels, cut.actions, cut.commonPrefix, cut.firstDifference, cut.reason],
  [3, 142, 131, 132, 'level_action_budget'],
);
assert.equal(cut.normal[1][0], 2);
assert.equal(cut.withdrawn[1][0], 5);
assert.equal(cut.cuts[0].at, marker.rows[0].origin);
assert.equal(cut.firstDifference, marker.rows[0].order);
assert.equal(cut.C12.executed, 0);
for (const [i, l] of cut.levelStats.slice(0, 3).entries())
  assert.equal(l.hash, marker.current.levels[i].hash);
assert.equal(cut.levelStats.at(-1).limit, cut.levelStats.at(-1).actions);
assert.equal(local.length, 3);
for (const [i, x] of local.entries()) {
  assert.deepEqual(
    x.active.map((r) => r.contact.turns),
    [14, 0, 7, 0],
  );
  assert.deepEqual(x.diffs, i ? [37, 51, 80] : [51, 80]);
  assert.equal(x.active[0].contact.delay.elapsed, 8);
  assert.equal(x.active[0].delay.neutral, 9);
  assert.deepEqual(x.active[0].delay.shifts, [10, 14, 8, 12, 6]);
  for (const r of x.active) {
    const real = marker.rows.find((p) => p.level === 6 && p.gesture === r.g);
    assert.equal(r.contact.turns, real.contact.turns);
    assert.equal(+r.source.split('/')[1] + 191, +real.origin.split(':revision:')[1].split(':')[0]);
    if (!i) assert.deepEqual(r.contact, real.contact);
  }
}
assert.deepEqual(history[36].at, history[44].at);
assert.deepEqual(
  history.slice(36, 45).map((r) => r.at),
  history
    .slice(36, 45)
    .map((r) => r.at)
    .reverse(),
);
assert.deepEqual(
  [51, 52, 80, 81].map((g) => history[g - 1].actual),
  ['prepared', 'acquired', 'prepared', 'credit'],
);
assert.ok(history.slice(67, 72).every((r) => r.learning && !r.predicted));
console.log(
  '12 niveaux, 330 commandes, 47 préparations, 8 interventions, 3 présentations, 1 retrait natif validés.',
);

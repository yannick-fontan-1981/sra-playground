import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const revision = '5c145501e48d7764737f6575fe994249804c401d';
const doc = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
const read = (f) => readFileSync(join(process.argv[2], f), 'utf8');
const events = (tag) =>
  read(tag + '/start/SS15.actions')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const groups = doc('contrastes.json');
const [nine] = read('08T/start/SS09.jsonl').trim().split(/\r?\n/).map(JSON.parse);
const other = groups.find((g) => g.code === nine.code);
assert.equal(other.trials.filter((t) => t.next).length, 1);
const prev = doc('../rs08s/resultat.json').find((g) => g.code === 'SS15');
const current = JSON.parse(read('08T/start/SS15-active.json'));
assert.equal(current.revision, revision);
assert.equal(current.workers, 1);
assert.equal(current.mode, 'active');
assert.equal(current.target, 4);
assert.equal(current.cap, 240);
const a = events('08S'),
  b = events('08T');
assert.deepEqual(b, current.audit.events);
const use = groups.find((g) => g.code === current.code).trials;
const active = use.filter((t) => t.use !== 'no-use');
assert.deepEqual(
  active.map((t) => t.use),
  Array(4).fill('calibration'),
);
for (const t of active) {
  const k = b.findIndex((e) => e.ref === t.at);
  assert.equal(b[k].action.id, 6);
  assert.deepEqual(b[k].action.data, t.action.data);
  assert.ok(b[k].questions.includes('C13'));
  assert.equal(b[k + 1].strategy, 'calibrate_actor_action');
  assert.ok(b[k + 1].questions.includes('C09'));
}
const select = (t) => t?.strategy === 'verify_controller_for_cooperative_coverage';
const levels = current.levels.map((l, i) => {
  const past = prev.levels[i],
    before = a.filter((t) => t.level === l.level),
    e = b.filter((t) => t.level === l.level);
  assert.equal(l.actions, e.length);
  assert.equal(l.reset + l.undo, 0);
  if (i < 3) {
    assert.deepEqual(e, before);
    for (const k of ['tickets', 'trace', 'actions', 'won']) assert.equal(l[k], past[k]);
  } else {
    assert.equal(
      e.findIndex((t, k) => JSON.stringify(t.action) !== JSON.stringify(before[k].action)),
      55,
    );
    assert.deepEqual(
      e.slice(0, 56).map((t) => t.ref),
      before.slice(0, 56).map((t) => t.ref),
    );
    assert.equal(e[54].strategy, 'test_reachable_object_contact');
    assert.ok(select(before[54]) && select(before[55]));
    assert.equal(e[55].action.id, 2);
    assert.equal(e.filter(select).length, active.length);
  }
  for (const [k, t] of e.entries()) {
    assert.ok(t.ref && t.digest && t.plan && t.index < 16);
    if (t.index) {
      assert.equal(e[k - 1].index + 1, t.index);
      assert.equal(e[k - 1].plan, t.plan);
    }
  }
  const repeats =
    e.length - new Set(e.map((t) => JSON.stringify([t.ref.split(':frame:')[1], t.action]))).size;
  const returns = e.filter(
    (t, k) => select(t) && select(e[k + 1]) && e[k + 2]?.ref.slice(-16) === t.ref.slice(-16),
  ).length;
  return {
    ...l,
    cap: current.cap,
    selections: e.filter(select).length,
    returns,
    repeats,
    continued: e.filter((t) => t.index).length,
    previous: {
      actions: past.actions,
      continued: past.continued,
      returns: past.returns.length,
      selections: past.selections,
      repeats: past.repeats,
    },
  };
});
assert.equal(levels.length, 4);
let elapsedMs = 0;
const runs = [
  { code: current.code, revision, baseline: prev.revision, credit: current.credit, levels },
  {
    code: nine.code,
    revision,
    baseline: '06M',
    credit: nine.levels,
    series: nine.series,
    levels: nine.levelStats.map((l) => {
      elapsedMs += l.ms;
      return {
        level: l.level,
        actions: l.actions,
        cap: l.budget.actions,
        won: l.won,
        trace: l.prefixHash,
        elapsedMs,
        reset: 0,
        undo: 0,
      };
    }),
  },
];
console.log(levels.at(-1));
writeFileSync(new URL('resultat.json', import.meta.url), JSON.stringify(runs, null, 2) + '\n');

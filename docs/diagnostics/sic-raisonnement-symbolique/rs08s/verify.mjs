import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const revision = '0992723b9743c7f067b34c6e7124e5d3156ba2d4';
const file = (n) => new URL(n, import.meta.url);
const doc = (n) => JSON.parse(readFileSync(file(n)));
const read = (p) => readFileSync(join(process.argv[2], p), 'utf8');
const lines = (p) => read(p).trim().split(/\r?\n/).map(JSON.parse);
const start = '08S/start/';
const { room, controllers } = doc('contrastes.json');
const games = [];
const [up] = lines(start + 'UPST.jsonl'),
  [previous] = lines('08R/start/UPST.jsonl');
const old = lines('06M/catalogue/rs05b-21/strict.jsonl').find((g) => g.code === 'UPST');
assert.equal(up.parallelWorkers, 1);
assert.equal(up.authority, 71);
assert.equal(up.levels, 6);
assert.equal(up.target, 6);
assert.equal(up.mode, 'sic');
assert.equal(up.relations.mode, 'active');
assert.deepEqual(up.recoveries, { reset: 0, undo: 0 });
assert.deepEqual(up.series, old.series);
assert.deepEqual(up.series, []);
assert.equal(up.actions, old.actions);
assert.deepEqual(previous.effects, old.effects.slice(0, previous.actions));
assert.equal(up.effects.length, up.actions);
for (const [i, row] of up.effects.entries()) {
  if (i !== 17) assert.deepEqual(row, old.effects[i]);
  else {
    assert.deepEqual(row.slice(0, -1), old.effects[i].slice(0, -1));
    assert.equal(row.at(-1), 3);
    assert.equal(old.effects[i].at(-1), 2);
    assert.equal(row.at(-1), room.refs.length);
    assert.deepEqual([row[1].x, row[1].y], room.point);
  }
}
let elapsedMs = 0;
games.push({
  code: up.code,
  revision,
  baseline: '06M',
  credit: up.levels,
  levels: up.levelStats.map((l, i) => {
    const ref = old.levelStats[i];
    assert.equal(l.prefixHash, ref.prefixHash);
    assert.equal(l.actions, ref.actions);
    assert.ok(l.won && l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs);
    elapsedMs += l.ms;
    return {
      level: l.level,
      won: true,
      actions: l.actions,
      cap: l.budget.actions,
      continued: 0,
      reset: 0,
      undo: 0,
      trace: l.prefixHash,
      elapsedMs,
    };
  }),
});
const prior = doc('../rs08r/resultat.json').find((g) => g.code === 'SS15');
const r = JSON.parse(read(start + 'SS15-active.json'));
assert.equal(r.revision, revision);
assert.equal(r.workers, 1);
assert.equal(r.mode, 'active');
assert.equal(r.target, 4);
assert.equal(r.cap, prior.cap);
const commands = (dir) => lines(dir + 'SS15.actions');
const oldRun = commands('08R/start/'),
  newRun = commands(start);
assert.deepEqual(newRun, r.audit.events);
function measure(events) {
  const pairs = events.map((t) => JSON.stringify([t.ref.split(':frame:')[1], t.action]));
  const select = (t) => t?.strategy === 'verify_controller_for_cooperative_coverage';
  const returns = events.flatMap((t, i) =>
    select(t) && select(events[i + 1]) && events[i + 2]?.ref.split(':frame:')[1] === t.ref.split(':frame:')[1]
      ? [i + 1]
      : [],
  );
  const continued = events.filter((t) => t.index).length;
  return {
    continued,
    repeats: pairs.length - new Set(pairs).size,
    selections: events.filter(select).length,
    returns,
  };
}
const levels = r.levels.map((l, i) => {
  const before = prior.levels[i],
    byLevel = (t) => t.level === l.level;
  const a = oldRun.filter(byLevel),
    b = newRun.filter(byLevel);
  assert.equal(b.length, l.actions);
  for (const [j, t] of b.entries()) {
    assert.ok(t.ref && t.digest && t.plan && t.index < 16);
    if (t.index) {
      assert.equal(b[j - 1].plan, t.plan);
      assert.equal(b[j - 1].index + 1, t.index);
    }
  }
  if (i < 3) {
    assert.deepEqual(a, b);
    for (const key of ['trace', 'tickets', 'won', 'actions', 'undo', 'reset'])
      assert.equal(l[key], before[key]);
  } else {
    assert.deepEqual(a.slice(0, 47), b.slice(0, 47));
    assert.equal(a[47].action.id, 6);
    assert.equal(b[47].action.id, 1);
    for (const t of controllers) {
      assert.equal(b[t.gesture - 1].ref, t.access.after);
      assert.equal(b[t.gesture - 2].ref, t.access.before);
    }
  }
  return { ...l, cap: r.cap, ...measure(b), previous: measure(a) };
});
assert.equal(levels.length, 4);
assert.equal(r.credit, levels.filter((t) => t.won).length);
games.push({ code: r.code, revision, baseline: prior.revision, credit: r.credit, levels });
for (const game of games)
  console.log(
    game.code,
    game.credit,
    game.levels.map((t) => [t.actions, t.continued, t.repeats, t.selections, t.returns?.length]),
  );
writeFileSync(file('resultat.json'), JSON.stringify(games, null, 2) + '\n');

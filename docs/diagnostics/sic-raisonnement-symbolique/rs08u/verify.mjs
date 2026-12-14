import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { visibleGate } from '../../../../src/sic/motion-transfer.ts';
import { tile } from '../../../../src/sic/motion-corner.ts';
const dir = process.argv[2],
  name = 'SS15';
const read = (tag, file) => readFileSync(join(dir, '08' + tag, 'start', name + file), 'utf8');
const log = (tag, suffix = '') =>
  read(tag, '.actions' + suffix)
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const docs = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
const save = (file, x) => writeFileSync(new URL(file, import.meta.url), JSON.stringify(x, null, 2) + '\n');
const contrast = docs('contrastes.json'),
  { trial, response } = contrast.at(-1);
const prior = docs('../rs08t/resultat.json').find((t) => t.code === name);
const audit = log('U', '.contact');
const final = audit.filter((t) => t.kind === 'decision').at(-1);
const { study: m } = final,
  gate = m.gates.find((g) => g.cell === trial.gate);
assert.equal(final.o.revision, 210);
assert.ok(!final.sequence);
assert.deepEqual(
  gate.group.samples.slice(-3).map((s) => s.gate),
  ['open', 'closed', 'open'],
);
assert.equal(gate.group.live.length, 2);
const decision = audit.find((t) => t.kind === 'guard' && t.ref === response.after);
assert.ok([response.source, response.after].every((r) => decision.refs.includes(r)));
const { link } = trial;
const supports = [...link.preserved, link.gap.cell];
const intervals = [];
for (const tag of ['S', 'T', 'U']) {
  const run = JSON.parse(read(tag, '-active.json')),
    events = log(tag);
  const host = createGameDispatcher(async () => {
    throw Error('unexpected backend');
  });
  let board = await host.dispatch({ type: 'load', code: run.code, level: 1 });
  const sha = createHash('sha256'),
    changes = [],
    arrivals = [];
  const shape = (rows, cell) => link.mask.every((i) => tile(m, rows, cell)[i] === link.body.pixels[i]);
  for (const level of run.levels) {
    const legs = events.filter((t) => t.level === level.level);
    assert.equal(legs.length, level.actions);
    assert.equal(level.reset + level.undo, 0);
    for (const [i, event] of legs.entries()) {
      const a = event.action,
        first = board.frame;
      board = await host.dispatch({ type: 'action', actionId: a.id, data: a.data });
      sha.update(
        JSON.stringify([a, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) +
          '\n',
      );
      if (level.level !== 4 || board.level !== 4) continue;
      const after = board.frame;
      if (
        shape(first, link.body.cell) &&
        !shape(first, link.gap.cell) &&
        !shape(after, link.body.cell) &&
        shape(after, link.gap.cell)
      ) {
        const sequence = board.frames.map((x) => ({
          pivot: shape(x, link.body.cell),
          gap: shape(x, link.gap.cell),
          contact: tile(m, x, link.control.cell),
          open: visibleGate(m, gate, x),
        }));
        arrivals.push({
          gesture: i + 1,
          action: a,
          sequence,
          sites: supports.map((cell) => [cell, tile(m, after, cell)]),
        });
      }
      const old = visibleGate(m, gate, first),
        current = visibleGate(m, gate, after);
      if (current !== old) changes.push({ gesture: i + 1, old, current });
    }
    assert.equal(sha.copy().digest('hex'), level.trace);
  }
  assert.equal(arrivals.length, 1);
  if (tag === 'U') {
    const series = arrivals[0].sequence;
    const fallback = events.filter((e) => e.level === 4)[65];
    assert.equal(fallback.ref, final.o.observation_ref);
    assert.equal(fallback.strategy, 'calibrate_actor_action');
    assert.ok(m.verified.includes('ACTION' + fallback.action.id));
    assert.ok(link.preserved.includes(m.position.state.actors[m.position.active]));
    assert.equal(arrivals[0].gesture, 56);
    assert.equal(
      series.findIndex((t) => t.gap),
      response.trace.index,
    );
    assert.equal(
      series.findIndex((t) => t.open),
      response.trace.index + 1,
    );
    assert.deepEqual(
      changes.map((t) => [t.gesture, t.current]),
      [
        [56, true],
        [62, false],
        [65, true],
        [66, false],
      ],
    );
  } else assert.ok(!changes.some((t) => t.current));
  intervals.push({ tag, arrivals, changes });
}
// Optimistic path if every known gate stays open and bodies can be
// ignored. This counts wet cells on a path, not the number of loads needed.
const wet = new Set(m.water),
  floor = new Set(m.floor);
const frontier = m.position.state.actors.map((start) => {
  const costs = new Map([[start, 0]]),
    queue = [start],
    parents = new Map();
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    for (const d of [1, -1, 64, -64]) {
      const q = p + d,
        v = costs.get(p) + Number(wet.has(q));
      if (!(floor.has(q) || wet.has(q)) || v >= (costs.get(q) ?? Infinity)) continue;
      costs.set(q, v);
      parents.set(q, p);
      queue.push(q);
    }
  }
  return {
    start,
    paths: m.goals.map((goal) => {
      const water = [];
      for (let n = goal; n !== start && parents.has(n); n = parents.get(n)) if (wet.has(n)) water.push(n);
      return { goal, cost: costs.get(goal) ?? null, water: water.reverse() };
    }),
  };
});
const run = JSON.parse(read('U', '-active.json')),
  events = log('U'),
  old = log('T');
assert.equal(run.revision, '9b7720ef69a0ce8db1c3e7d78d0a326eca2ebc72');
assert.equal(run.mode, 'active');
assert.equal(run.workers, 1);
// Native target is the full game. Only the four entered levels are compared.
assert.equal(run.target, 8);
assert.equal(run.credit, 3);
assert.equal(run.reason, 'level_action_budget');
assert.equal(run.cap, 240);
assert.equal(run.levels.length, 4);
assert.deepEqual(events, run.audit.events);
const levels = run.levels.map((l, i) => {
  const current = events.filter((t) => t.level === l.level),
    previous = old.filter((t) => t.level === l.level);
  if (i < 3) {
    assert.deepEqual(current, previous);
    for (const k of ['actions', 'tickets', 'trace', 'won']) assert.equal(l[k], prior.levels[i][k]);
  } else {
    assert.equal(
      current.findIndex((t, j) => JSON.stringify(t.action) !== JSON.stringify(previous[j]?.action)),
      46,
    );
    assert.deepEqual(
      current.slice(0, 47).map((t) => t.ref),
      previous.slice(0, 47).map((t) => t.ref),
    );
    for (const t of contrast) assert.ok(t.cuts.every((c) => current[t.gesture - 1].questions.includes(c)));
  }
  for (const [k, e] of current.entries()) {
    assert.ok(e.ref && e.digest && e.plan && e.index < 16);
    if (e.index) {
      assert.equal(current[k - 1].plan, e.plan);
      assert.equal(current[k - 1].index + 1, e.index);
    }
  }
  const repeats =
    current.length - new Set(current.map((t) => JSON.stringify([t.ref.split(':frame:')[1], t.action]))).size;
  return {
    ...l,
    cap: run.cap,
    repeats,
    continued: current.filter((t) => t.index).length,
    previous: {
      actions: prior.levels[i].actions,
      repeats: prior.levels[i].repeats,
      continued: prior.levels[i].continued,
    },
  };
});
save('effets.json', {
  fallback: {
    gesture: 66,
    event: events.filter((e) => e.level === 4)[65],
    verified: m.verified,
    directions: m.controls,
    proofs: m.directions,
  },
  intervals,
  frontier,
  samples: gate.group.samples,
  remaining: gate.group.live,
});
save('resultat.json', [
  { code: name, revision: run.revision, baseline: prior.revision, credit: run.credit, levels },
]);
console.log(
  levels.at(-1),
  JSON.stringify(frontier),
  intervals.map((t) => t.changes.length),
);

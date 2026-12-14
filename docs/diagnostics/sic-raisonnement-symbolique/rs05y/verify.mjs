import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { tiles } from '../rs05o/observe.mjs';
const local = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const prior = local('../rs05v/receipts.json').find((r) => r.code === 'SS13');
const base = local('../rs05o/receipts.json').runs.find((r) => r.code === prior.code && r.label === 'joint');
const prefix = [...base.executed, ...prior.orders];
const source = process.argv[2];
const read = (path) => JSON.parse(readFileSync(source + '/' + path + '.json'));
const normalise = (e) =>
  e.executed.map((t) => [t.before.split(':').at(-1), t.after.split(':').at(-1), t.action, t.result, t.index]);
function collect() {
  const { code, revision, cap, workers, credit, levels, experiment, maintenance, reason, peakKiB } =
    read('complete/SS13-observe');
  assert.equal(revision, 'af2e5e8d7931100e29862c1d2543d8016ac4d029');
  assert.equal(workers, 1);
  assert.equal(cap, 240);
  const orders = [];
  for (const [j, d] of experiment.decisions.entries()) {
    const t = maintenance.tickets[j];
    assert.deepEqual([t.level, t.ref, t.i, t.plan, t.action], [d.level, d.ref, d.index, d.plan, d.action]);
    assert.ok(d.digest);
    const tuple = [d.ref, d.action, d.index, d.credit];
    if (j < prefix.length) assert.deepEqual(tuple, prefix[j]);
    else orders.push(tuple);
  }
  const e = experiment.reuse.episodes.find((e) => e.at === orders[0][0]);
  const old = local('../rs05x/orders.json')[code][0];
  const delta = { at: prefix.length + 1, old, new: orders[0][1], ref: orders[0][0] };
  assert.notDeepEqual(delta.old, delta.new);
  const current = read('final-complete').episode;
  for (const control of [current, read('final-direct').episode]) {
    assert.deepEqual(normalise(control), normalise(e));
    assert.deepEqual(
      control.plans.map((p) => p.projections),
      e.plans.map((p) => p.projections),
    );
  }
  const controls = ['complete', 'flip', 'direct', 'hide', 'stable', 'noJoint', 'noTransfer'].map((mode) => {
    const { episode, ...summary } = read('final-' + mode);
    return { ...summary, refutation: episode?.refutation, actions: episode?.executed.map((t) => t.action) };
  });
  const changes = ['flip', 'revised-flip', 'weighted-flip'].map((label) => {
    const { steps, stop, credit, episode } = read(label);
    return { label, steps, stop, credit, executed: episode.executed.map((t) => t.action) };
  });
  return {
    code,
    revision,
    cap,
    credit,
    levels,
    reason,
    peakKiB,
    delta,
    orders,
    episode: e,
    revisionStages: current.stages,
    controls,
    changes,
  };
}
const r = source ? collect() : local('receipts.json')[0];
const { levels, episode: e, controls, revisionStages: stages, orders } = r;
assert.equal(r.credit, 5);
assert.equal(prefix.length, 275);
for (const [i, l] of prior.levels.slice(0, prior.credit).entries())
  for (const k of ['actions', 'trace', 'tickets', 'reset', 'undo']) assert.equal(levels[i][k], l[k]);
const game = createGameDispatcher(async () => {
  throw Error('backend');
});
let board = await game.dispatch({ type: 'load', code: r.code, level: 1 });
const hash = createHash('sha256'),
  series = [];
const { shape, distinct } = local('../rs05w/next.json').find((s) => s.code === r.code);
const mirror = distinct.find((t) => t.diagonal);
const [trial, held, transfer, cross] = stages;
assert.deepEqual(
  stages.map((t) => t.count),
  [5, 1, 16, 16],
);
assert.deepEqual(
  trial.hypotheses.map((h) => h.id),
  ['C23', 'C13'],
);
assert.equal(trial.selection.selected, 'toward-release');
assert.ok(trial.selection.scored.some((s) => s.cost < trial.count && !s.viable));
assert.equal(held.read.remaining, 4);
assert.deepEqual(held.revision.remaining, ['joint']);
assert.equal(held.revision.verdicts.fixed, 'contradicted');
assert.deepEqual(
  controls.map((t) => [t.steps, t.credit]),
  [
    [38, 5],
    [38, 5],
    [38, 5],
    [5, 4],
    [5, 4],
    [0, 4],
    [6, 4],
  ],
);
assert.deepEqual(controls[4].refutation.remaining, ['fixed']);
assert.deepEqual(controls[0].actions, controls[2].actions);
const stamp = (a) =>
  hash.update(
    JSON.stringify([a, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) + '\n',
  );
const all = [...prefix, ...orders];
assert.equal(
  levels.reduce((sum, t) => sum + t.actions, 0),
  all.length,
);
assert.ok(levels.every((t) => !t.reset && !t.undo));
let fixed, priorView, loadPoses, pattern;
const traversals = new Set();
const sample = (m, p) => shape.mask.map((i) => m.get(p).cells[i]).join(',');
const locs = (m) =>
  [...m]
    .filter(([, t]) => t.actor >= 0)
    .sort((a, b) => a[1].actor - b[1].actor)
    .map(([n]) => n);
for (const [i, [ref, a, k, won]] of all.entries()) {
  const level = board.level,
    j = i - prefix.length;
  assert.ok(ref.endsWith(':frame:' + (await publicFrameHash(board.frame))));
  if (!j) {
    priorView = tiles(board.frame, shape);
    fixed = priorView.get(trial.subject).cells;
    loadPoses = e.initial.loads.map((p) => sample(priorView, p)).sort();
    assert.equal(new Set(loadPoses).size, 2);
    pattern = mirror.n;
    assert.deepEqual(priorView.get(pattern).cells, mirror.cells);
  }
  board = await game.dispatch({ type: 'action', actionId: a.id, data: a.data });
  stamp(a);
  assert.equal(won, board.levelsCompleted === level);
  if (won || i === all.length - 1) assert.equal(hash.copy().digest('hex'), levels[level - 1].trace);
  if (level !== prior.credit + 1) continue;
  if (k === 0) series.push(0);
  assert.equal(k, series.at(-1));
  series[series.length - 1]++;
  const t = e.executed[j];
  assert.equal(t.before, ref);
  assert.ok(t.after.endsWith(':frame:' + (await publicFrameHash(board.frame))));
  assert.equal(t.action.action_ref, 'ACTION' + a.id);
  if (a.id === 6) assert.deepEqual(t.action.data, a.data);
  assert.equal(t.result, won ? 'credit' : 'match');
  assert.deepEqual(controls[0].actions[j], t.action);
  const map = tiles(board.frame, shape);
  if (!won) {
    const projection = e.plans.flatMap((p) => p.projections)[j];
    const [actors, loads] = projection[2].split('|').map((a) => (a ? a.split(',').map(Number) : []));
    assert.deepEqual(locs(map), actors);
    assert.deepEqual(loads.map((q) => sample(map, q)).sort(), loadPoses);
    const occupied = trial.inputs.map((q) => Number(actors.includes(q) || loads.includes(q))).join('');
    assert.equal(occupied, j < 4 ? '10' : '11');
    for (const [i, p] of actors.entries()) if (p === trial.subject) traversals.add(i);
    if (j >= 4 && !actors.includes(trial.subject))
      assert.deepEqual(map.get(trial.subject).cells, held.opened);
    if (j === 21) {
      const index = projection[0],
        from = locs(priorView)[index],
        to = actors[index];
      assert.notEqual(from % 64, to % 64);
      assert.notEqual(from >> 6, to >> 6);
      assert.notDeepEqual(
        map.get(pattern).cells,
        local('../rs05w/next.json')
          .find((v) => v.code === r.code)
          .distinct.find((z) => z.diagonal).cells,
      );
    }
  }
  priorView = map;
  if (j < 4) assert.deepEqual(map.get(trial.subject).cells, fixed);
  if (j === 4) {
    assert.notDeepEqual(held.opened, fixed);
    assert.deepEqual(map.get(trial.subject).cells, held.opened);
  }
  if (j === 5) for (const n of trial.inputs) assert.ok(map.get(n).actor < 0);
  if (j === 21) assert.equal(t.action.action_ref, transfer.operator);
}
assert.equal(traversals.size, 2);
assert.equal(e.stop, 'credit');
assert.equal(e.executed.length, 38);
for (const phase of e.stages) {
  const head = e.plans.find((p) => p.start === phase.start);
  assert.ok(head && head.ref === phase.ref);
  for (const ref of phase.refs ?? []) assert.ok(head.refs.includes(ref));
}
assert.ok(e.plans.every((p) => p.count >= 1 && p.count <= 16 && p.projections.length === p.count));
assert.deepEqual(
  e.plans.map((p) => p.count),
  series,
);
assert.ok(e.plans.find((p) => p.start === cross.start).refs.includes(e.executed[4].after));
if (source) console.log(JSON.stringify([{ ...r, series }]));
else {
  assert.deepEqual(series, r.series);
  console.log(
    r.code,
    r.credit,
    r.levels.map((t) => t.actions),
    series.length,
    38 - series.length,
  );
}

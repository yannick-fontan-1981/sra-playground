// node measure.mjs <directory of raw receipts> to capture, no argument to verify.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

import { createDim2Backend } from '../../../../../src/games/dim2/backend.ts';
import { createDim3Backend } from '../../../../../src/games/dim3/backend.ts';
import { createDim4Backend } from '../../../../../src/games/dim4/backend.ts';
import { gridTracking, focus } from '../../../../../src/sic/algebra/grid-tracking.ts';
import { gridPermanence } from '../../../../../src/sic/algebra/grid-permanence.ts';
import { beforeI3 } from './before-i3.mjs';
const control = beforeI3();
const { advance, confirms, readBoard } = await import('../../../../../src/sic/context-board.ts');
control.deregister();

// Replay winning receipts on a fresh campaign, including focus and blocked probes.
// The test knows the public controls. The native player had to infer them.
function replay(code, log) {
  const game = { DIM2: createDim2Backend, DIM3: createDim3Backend, DIM4: createDim4Backend }[code]();
  let state = readBoard(game.dispatch({ type: 'load', code, level: 1 }).frame);
  assert(state);
  const pushes = [], mounts = [];
  for (let i = 1; i < log.length; i++) {
    const actionId = log[i].action;
    const actual = game.dispatch({ type: 'action', actionId });
    const actor = state.active;
    assert(actionId >= 1 && actionId <= 5);
    const next = actionId === 5 ? { ...state, active: (actor + 1) % state.positions.length }
      : advance(state, { actor, axis: [-64,64,-1,1][actionId-1] }) ?? state;
    assert.equal(actual.levelsCompleted, Number(i === log.length - 1));
    if (!actual.levelsCompleted) assert(confirms(next, actual.frame), code + ' at ' + i);
    if (next.cells !== state.cells) pushes.push([actor, next.positions[actor]]);
    if (state.positions[actor] !== next.positions[actor] &&
        state.positions.includes(next.positions[actor])) mounts.push(i);
    state = next;
  }
  return { pushes: pushes.length, pushOrder: digest(pushes), mounts };
}

const dir = process.argv[2];
// Each stream is kept separately. Do not mix the chronological scout with the paired trials.
const archive = new URL('I1-I2.json.gz', import.meta.url);
const file = new URL('I1-I2.json', import.meta.url);
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const load = name => readFileSync(join(dir, name), 'utf8').trim();
const ids = ['pair2', 'pair3', 'pair4', 'role4', 'pair5', 'pair6'];
// Shadow only. A single moving track is a candidate, never a role permission.
function perception({ records, frames }) {
  assert.equal(records.length, frames.length);
  const tracking = gridTracking(), memory = gridPermanence();
  let parsed = 0, changed = 0, focusOnly = 0, focusWithMemory = 0;
  let last, previous;
  for (const [i, frame] of frames.entries()) {
    assert(records[i].ref.endsWith(':frame:' + digest(frame).slice(0,16)));
    if (readBoard(frame)) parsed++;
    const next = tracking.locate(frame), retained = memory.locate(frame);
    if (i && digest(frame) !== digest(frames[i-1])) {
      changed++;
      if (focus(last, next)) focusOnly++;
      if (focus(previous, retained)) focusWithMemory++;
    }
    last = next;
    previous = retained;
  }
  return { frames: frames.length, parsed, changed, focusOnly, focusWithMemory };
}

const evidence = dir ? {
  observations: Object.fromEntries(['first-active.DIM4', 'base.DIM5', 'base.DIM6'].map(name =>
    [name, JSON.parse(gunzipSync(readFileSync(join(dir, name + '.observations.gz'))))])),
  scout: load('base').split('\n').map(row => JSON.parse(row)),
  direct: JSON.parse(load('first-active')),
  pairs: ids.map(id => JSON.parse(load(id))),
} : JSON.parse(gunzipSync(readFileSync(archive)));
const { scout, direct, pairs } = evidence;
assert.deepEqual(scout.map(r => r.code), ['DIM6','DIM5','DIM4','DIM2','DIM3','DIMS']);
assert.equal(direct.levels, 1);
assert.equal(direct.authority, direct.actions);
assert.equal(direct.effects.length, direct.actions);

function compare({ code, start, arms }, i) {
  const [first, second] = Object.keys(arms);
  assert.equal(code, 'DIM' + ids[i].at(-1));
  assert.equal(first, i < 2 ? 'only' : 'active');
  assert.equal(second, ids[i] === 'role4' ? 'no-support' : 'withdraw');
  const a = arms[first], b = arms[second];
  assert.deepEqual(a.budget, b.budget);
  assert.deepEqual(a.log[0], b.log[0]);
  const command = r => [r.action, r.data];
  let k = 1;
  while (k < Math.min(a.log.length, b.log.length) &&
         digest(command(a.log[k])) === digest(command(b.log[k]))) {
    assert.equal(a.log[k].frame, b.log[k].frame);
    k++;
  }
  const divergence = a.log[k] && b.log[k] ? {
    at: k, before: a.log[k-1].frame, choices: [a.log[k].action, b.log[k].action],
    effects: [a.log[k].frame, b.log[k].frame],
  } : null;
  function audit(r) {
    assert.equal(r.log.length, r.authority + 1);
    assert.equal(r.authority, r.actions);
    assert.equal(r.levels, r.log.at(-1).credits);
    const records = r.events.filter(e => e.stage === 'record');
    assert.equal(records.length, r.records);
    assert.equal(new Set(records.map(e => e.at)).size, r.records);
    for (const e of records) {
      assert(e.aligned && e.at <= e.reconciledAt);
      assert(r.log[e.at].ticket);
      assert.equal(r.log[e.at].ticket, r.log[e.reconciledAt].ticket);
      assert.equal(r.log.findIndex(row => row.ticket === r.log[e.at].ticket) + e.index, e.at);
      assert.equal(e.action, 'ACTION' + r.log[e.at].action);
      assert(e.ref.endsWith(':frame:' + r.log[e.at-1].frame.slice(0,16)));
      assert(e.after.endsWith(':frame:' + r.log[e.at].frame.slice(0,16)));
    }
    const attempts = r.events.filter(e => e.stage === 'search');
    const stance = records.filter(e => e.method === 'stance').length;
    assert.equal(stance, r.stance);
    return { replay: r.levels ? replay(code, r.log) : undefined, levels: r.levels, reason: r.reason, actions: r.actions, searches: attempts.length,
      firstPlan: attempts[0]?.alternative, roleReceipts: records.length, stance,
      stops: records.filter(e => e.stopped).length, probes: records.filter(e => e.motion.probe).length,
      predictedPushes: records.filter(e => e.motion.push).length, commandsHash: digest(r.log.slice(1).map(command)) };
  }
  if (code === 'DIM4') {
    assert.deepEqual(a.log.slice(1).map(row => row.action), direct.effects.map(row => row[0]));
    assert.equal(a.stance, direct.actions);
    assert.equal(a.levels, 1);
  }
  return { code, start, budget: a.budget, [first]: audit(a), [second]: audit(b),
    divergence, creditDelta: a.levels - b.levels };
}

const comparisons = pairs.map(compare);
const credited = new Set(), lost = new Set(), alternative = new Set(), unused = new Set();
for (const row of comparisons) {
  const key = row.code + '/L1';
  if (row.active && row.withdraw) {
    if (row.creditDelta > 0) credited.add(key);
    if (row.creditDelta < 0) lost.add(key);
    if (!row.active.searches) unused.add(key);
  }
  if (row.only?.levels && row.withdraw?.levels && row.divergence &&
      row.only.replay.pushOrder !== row.withdraw.replay.pushOrder) alternative.add(key);
}
const report = {
  shadow: Object.fromEntries(Object.entries(evidence.observations).map(([key, dataset]) => [key, perception(dataset)])),
  comparisonsByLevel: {
    additionalCredits: [...credited], losses: [...lost],
    distinctWinningRoutes: [...alternative], deliverySearchNotCalled: [...unused],
  },
  engine: '8155616efdccf99ae3113368571b239ead8c56c0',
  scout: scout.map(r => {
    assert.equal(r.actions, r.authority);
    assert.equal(r.levelStats.filter(x => x.won).length, r.levels);
    return { code: r.code, levels: r.levels, reason: r.reason,
      actionsByLevel: r.levelStats.map(l => l.actions), lastBudget: r.levelStats.at(-1).budget };
  }),
  uninstrumented: { code: direct.code, levels: direct.levels, actions: direct.actions,
    ms: direct.levelStats[0].ms, usage: direct.usage },
  pairs: comparisons,
};
if (dir) {
  writeFileSync(archive, gzipSync(JSON.stringify(evidence), { level: 9 }));
  writeFileSync(file, JSON.stringify(report, null, 2) + '\n');
} else assert.deepEqual(JSON.parse(JSON.stringify(report)), JSON.parse(readFileSync(file)));
console.table(report.pairs.map(p => ({ code: p.code, change: p.divergence?.at, credit: p.creditDelta })));

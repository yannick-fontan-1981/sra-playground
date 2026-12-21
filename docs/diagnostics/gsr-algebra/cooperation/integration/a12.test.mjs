import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../../src/logos-engine/v6-native-observer.ts';
import { Team, AxisMemory } from '../../../../../src/gsa/team.ts';
import { Grip } from '../../../../../src/gsa/grip.ts';
import { bestFirst } from '../../../../../src/gsa/best-first.ts';

test('a cheaper prefix can reopen a joint state, a cutoff returns no proof', () => {
  const graph = {
    a: [
      ['b', 4],
      ['c', 1],
    ],
    c: [['b', 1]],
    b: [['d', 1]],
    d: [],
  };
  const run = (n) =>
    bestFirst(
      'a',
      (x) => x,
      () => 0,
      (x) => x === 'd',
      (x) => graph[x].map(([pose, price]) => ({ step: pose, pose, price })),
      3,
      n,
    );
  assert.deepEqual(run(6), ['c', 'b', 'd']);
  assert.equal(run(1), undefined);
});
for (const [role, a, b] of [
  ['cross-blue', 1, 4],
  ['hook-red', 3, 1],
  ['ring-green', 4, 2],
]) {
  test('rebind only the identified role and correct one contradictory axis ' + role, () => {
    const m = new AxisMemory();
    const defaults = m.bind(role);
    const cmd = 'ACTION' + a,
      axis = defaults[b - 1].axis;
    m.observe(role, cmd, axis, 'one', 'one');
    assert.deepEqual(m.bind(role), defaults);
    m.observe(role, cmd, axis, 'one', 'two');
    assert.equal(m.bind(role)[b - 1].action, cmd);
    assert.deepEqual(m.bind('unidentified'), defaults);
    const spare = defaults.find((x) => x.action !== cmd && x.axis !== axis);
    m.observe(role, spare.action, spare.axis, 'two', 'three');
    m.observe(role, cmd, defaults[a - 1].axis, 'three', 'four');
    assert.deepEqual(m.bind(role), defaults);
  });
}
async function replay(code, offset, shift, mode, limit) {
  const game = createGameDispatcher(async () => {
    throw Error('legacy');
  });
  let b = await game.dispatch({ type: 'load', code, level: 1 });
  const tally = {},
    driver = mode === 'handles' ? new Grip() : new Team();
  async function see(revision) {
    const rows = b.frame.map((r) => r.map((_, i) => (r[(i + 64 - offset) % 64] + shift) % 16));
    const o = await measureNativeObservation(
      {
        frame_rows: rows,
        frame_hash: await publicFrameHash(rows),
        level: b.level,
        levels_completed: b.levelsCompleted,
        state: b.state,
        available_action_refs: b.availableActionIds.map((i) => 'ACTION' + i),
      },
      revision,
      'isolated',
    );
    return { rows, o, left: limit - revision + 1 };
  }
  let board = await see(1);
  for (let i = 1; i <= limit; i++) {
    const v = await driver.predict(board);
    assert(v, code + ' lost its forecast at ' + i);
    const c = v.command,
      id = +c.action_ref.slice(6);
    const data = id === 6 ? { x: (c.data.x - offset + 64) % 64, y: c.data.y } : undefined;
    assert(b.availableActionIds.includes(id));
    b = await game.dispatch({ type: 'action', actionId: id, data });
    if (b.levelsCompleted) return { actions: i, tally };
    board = await see(i + 1);
    const matched = await v.test(board);
    const result = matched ? v.rule : 'revised';
    tally[result] = (tally[result] ?? 0) + 1;
  }
  assert.fail('no credit');
}
for (const [code, offset, shift, limit] of [
  ['SS06', 0, 0, 42],
  ['SS14', 0, 0, 80],
  ['SS07', 1, 2, 71],
  ['SS12', -1, 4, 80],
]) {
  test('joint objective, pressure and transfer ' + code, async () => {
    const { tally } = await replay(code, offset, shift, 'team', limit);
    assert(tally['team-select'] && tally['team-push'] && tally['team-transfer']);
  });
}
test('held contacts and a teleported body on HDL2', async () => {
  const { tally } = await replay('HDL2', 0, 0, 'handles', 80);
  assert(tally['grip-contact'] && tally['grip-select'] && tally['grip-transfer']);
});

// Diagnostic for the proposal only. Does not issue SIC tickets or confer credit.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { tiles } from './observe.mjs';
import { replay } from './inspect.mjs';
import { route } from './route.mjs';
const [dir, code = 'SS13', name = 'start'] = process.argv.slice(2);
const { at, visible: v, ref } = replay(dir, code, name),
  { shape, model } = v;
const host = createGameDispatcher(async () => {
  throw Error('backend');
});
let board = await host.dispatch({ type: 'load', code, level: 1 });
const send = async (action) =>
  (board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data }));
for (const t of JSON.parse(readFileSync(dir + '/' + code + '.json')).slice(0, at - 1)) await send(t.action);
assert.ok(ref.endsWith(await publicFrameHash(board.frame)));
const choice = route(model, v.start, v.initial.active, 240, { weight: 2 });
const goal = board.level;
let active = v.initial.active,
  spent = 0;
for (const [j, t] of choice.line.entries()) {
  if (t.actor !== active) {
    const a = t.before.actors[t.actor],
      p = shape.pitch,
      k = (p - 1) / 2;
    await send({
      id: 6,
      data: { x: shape.phase[0] + (a % 64) * p + k, y: shape.phase[1] + (a >> 6) * p + k },
    });
    spent++;
    active = t.actor;
  }
  const prior = board.frame;
  await send({ id: Number(t.action.slice(6)) });
  spent++;
  if (board.levelsCompleted >= goal) break;
  const cells = tiles(board.frame, shape);
  const match = t.after.actors.every((n, i) => cells.get(n)?.actor === i);
  if (!match || t.before.loads.join() !== t.after.loads.join()) {
    console.log(
      j + 1,
      match,
      t.action,
      t.before.actors,
      t.after.actors,
      [...cells]
        .filter(([n, c]) => c.actor >= 0 || t.after.loads.includes(n) || t.before.loads.includes(n))
        .map(([n, c]) => [n, c.cells.map((v) => v.toString(16)).join('')]),
    );
  }
  if (!match) break;
}
console.log({ spent, proposed: choice.cost, ended: board.levelsCompleted });

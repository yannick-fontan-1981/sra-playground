import { readFileSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import assert from 'node:assert/strict';
const [input] = process.argv.slice(2),
  r = JSON.parse(readFileSync(input));
const game = createGameDispatcher(async () => {
  throw Error('backend');
});
let b = await game.dispatch({ type: 'load', code: r.code, level: 1 });
const changes = [];
for (const [i, t] of r.experiment.decisions.entries()) {
  const frame = b.frame;
  assert.ok(t.ref.endsWith(await publicFrameHash(frame)));
  b = await game.dispatch({ type: 'action', actionId: t.action.id, data: t.action.data });
  const changesHere = [];
  for (const [y, line] of frame.entries())
    for (const [x, p] of line.entries()) if (p !== b.frame[y][x]) changesHere.push([x, y, p, b.frame[y][x]]);
  changes.push({
    i: i + 1,
    ref: t.ref,
    l: t.level,
    action: t.action,
    strategy: t.strategy,
    first: r.experiment.decisions[i - 1]?.level !== t.level ? frame : undefined,
    diff: t.credit ? [] : changesHere,
    credit: t.credit,
  });
}
console.log(JSON.stringify(changes));

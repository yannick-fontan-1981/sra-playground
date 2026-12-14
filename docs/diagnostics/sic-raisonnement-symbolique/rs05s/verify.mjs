import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import './native.mjs';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const baseline = read('targeted.json'),
  active = read('active.json');
const pilot = baseline.find((g) => g.code === 'HOLE');
assert.equal(active.authority, 76);
assert.equal(active.choices.length, 1);
assert.deepEqual(
  active.commands,
  pilot.actions.filter((_, i) => i !== 30 && i !== 31),
);
const results = [];
for (const { code, actions, trace, levels, preview } of [
  ...baseline,
  { code: pilot.code, actions: active.commands, trace: active.trace, levels: active.levels, preview: [] },
]) {
  const engine = createGameDispatcher(loadLegacy);
  let b = await engine.dispatch({ type: 'load', code, level: 1 });
  const changed = [],
    h = createHash('sha256'),
    prefix = [];
  for (const [i, action] of actions.entries()) {
    const level = b.level;
    if (preview.includes(i + 1)) {
      const observation_ref = await publicFrameHash(b.frame);
      if (
        globalThis.protectChoice({ observation_ref }, b.frame, {
          action_ref: 'ACTION' + action.id,
          data: action.data,
        })
      )
        changed.push(i + 1);
    }
    b = await engine.dispatch({
      type: 'action',
      actionId: action.id,
      ...(action.id === 6 ? { data: action.data } : {}),
    });
    h.update(JSON.stringify([action, b.frame, b.frames, b.level, b.levelsCompleted, b.state]));
    if (b.levelsCompleted === level) prefix.push(h.copy().digest('hex'));
  }
  assert.equal(h.digest('hex'), trace, code);
  assert.equal(b.levelsCompleted, levels);
  if (!preview.length)
    assert.deepEqual(
      prefix,
      active.prefix.map((x) => x[1]),
    );
  results.push({ code, actions: actions.length, levels, preview, changed });
}
assert.deepEqual(
  results.flatMap((r) => r.changed),
  [31],
);
console.log(JSON.stringify(results, null, 2));

import { digest, comparable, step } from './an469-native.mjs';
import { scene, edits } from '../../../../../src/gsa/effect-laws.mjs';
import assert from 'node:assert/strict';
export async function readPrefix(trial, path) {
  let d,
    b = trial.b;
  const history = [];
  for (const i of path) {
    assert.ok(comparable(trial.b, b));
    const state = digest(b),
      before = scene(b.frame),
      c = trial.commands[i];
    assert.ok(b.availableActionIds.includes(c.id));
    if (!d) {
      const r = await trial.run(c);
      d = r.d;
      b = r.end;
    } else b = await step(d, c);
    if (!comparable(trial.b, b)) return null;
    history.push({ i, state, writes: [...edits(before, scene(b.frame))] });
  }
  return { history, state: digest(b), legal: b.availableActionIds };
}

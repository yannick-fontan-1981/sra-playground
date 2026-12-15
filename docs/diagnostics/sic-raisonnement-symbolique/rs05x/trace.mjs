import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const { runs } = read('../rs05o/receipts.json');
const proofs = read('../rs05v/receipts.json');
export async function* replay() {
  const orders = read('./orders.json');
  for (const proof of proofs) {
    const { code, levels } = proof,
      prior = runs.find((r) => r.label === 'joint' && r.code === code);
    const prefix = [...prior.executed, ...proof.orders].map(([, a]) => a);
    const suffix = orders[code],
      all = [...prefix, ...suffix];
    const game = createGameDispatcher(async () => {
      throw Error('backend');
    });
    const hash = createHash('sha256');
    let b = await game.dispatch({ type: 'load', code, level: 1 }),
      i = 0,
      actions = 0;
    const frames = [{ n: 0, level: b.level, frame: b.frame }];
    for (const a of all) {
      const level = b.level;
      b = await game.dispatch(
        typeof a === 'string' ? { type: a } : { type: 'action', actionId: a.id, data: a.data },
      );
      hash.update(JSON.stringify([a, b.frame, b.frames, b.state, b.level, b.levelsCompleted]) + '\n');
      i++;
      actions += Number(typeof a !== 'string');
      if (level !== b.level || i === all.length)
        assert.equal(hash.copy().digest('hex'), levels[level - 1].trace);
      frames.push({ n: i, level: b.level, frame: b.frame, reset: a === 'reset', action: a });
    }
    const last = levels.at(-1);
    assert.equal(b.levelsCompleted, proof.credit);
    assert.equal(actions - prefix.length, last.actions);
    assert.equal(suffix.filter((a) => a === 'reset').length, last.reset);
    const target = frames.filter((f) => f.level === last.level);
    for (const f of target) f.ref = await publicFrameHash(f.frame);
    yield { code, frames, target, level: last.level };
  }
}

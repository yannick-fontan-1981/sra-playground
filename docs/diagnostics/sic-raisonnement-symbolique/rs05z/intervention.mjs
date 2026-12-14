import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
const game = createGameDispatcher(loadLegacy);
const valid = (b, l) => b.state === 'NOT_FINISHED' && b.level === l;
const snapshot = async (b) => ({
  level: b.level,
  state: b.state,
  available: b.availableActionIds,
  hash: await publicFrameHash(b.frame),
});
const step = (a) => game.dispatch({ type: 'action', actionId: a.id, data: a.data });
async function entry(code, level, prefix) {
  if (!prefix || level === 1) return game.dispatch({ type: 'load', code, level });
  const { createHash } = await import('node:crypto');
  const trace = createHash('sha256');
  let b = await game.dispatch({ type: 'load', code, level: 1 });
  for (const action of prefix.actions) {
    const prior = b.level;
    b = await step(action);
    trace.update(JSON.stringify([action, b.frame, b.frames, b.level, b.levelsCompleted, b.state]));
    if (prior !== b.level && trace.copy().digest('hex') !== prefix.prefix[prior - 1])
      throw Error('Divergent prefix for ' + code);
    if (b.level === level) return b;
  }
  throw Error('Unreachable starting level for ' + code);
}
export async function pair(code, level, actions, prefix) {
  if (actions.length !== 2) return { reason: 'one command' };
  const branches = [];
  for (const order of [
    [0, 1],
    [1, 0],
  ]) {
    const start = await entry(code, level, prefix);
    if (!valid(start, level)) return { reason: 'start', initial: await snapshot(start) };
    if (!actions.every((a) => start.availableActionIds.includes(a.id))) return { reason: 'unavailable' };
    const first = await step(actions[order[0]]);
    if (!valid(first, level)) return { reason: 'first boundary' };
    if (!first.availableActionIds.includes(actions[order[1]].id)) return { reason: 'unavailable second' };
    const after = await step(actions[order[1]]);
    if (!valid(after, level)) return { reason: 'second boundary' };
    branches.push({ start, first, after });
  }
  const [a, b] = branches;
  const initial = await snapshot(a.start);
  if (JSON.stringify(initial) !== JSON.stringify(await snapshot(b.start)))
    return { reason: 'different starts' };
  const first = branches.map((t) => t.first.frame.flat()),
    start = a.start.frame.flat();
  const own = first.map((pixels, i) =>
    pixels.flatMap((v, p) => (v !== start[p] && first[1 - i][p] === start[p] ? [p] : [])),
  );
  const sizes = own.map((v) => v.length);
  const basis = { initial, first: await Promise.all(branches.map((t) => snapshot(t.first))), sizes };
  if (sizes.includes(0)) return { ...basis, reason: 'no private change' };
  return {
    ...basis,
    score: async () => ({
      after: await Promise.all(branches.map((t) => snapshot(t.after))),
      retained: branches.map((t) => {
        const final = t.after.frame.flat();
        return own.map((indices, i) => indices.filter((p) => final[p] === first[i][p]).length);
      }),
    }),
  };
}

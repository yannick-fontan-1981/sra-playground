import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import { judge } from './judge.mjs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const [out, ...limit] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const games = JSON.parse(readFileSync(new URL('inputs.json', import.meta.url)));
const game = createGameDispatcher(loadLegacy);
const valid = (b, l) => b.state === 'NOT_FINISHED' && b.level === l;
const snapshot = async (b) => ({
  level: b.level,
  state: b.state,
  available: b.availableActionIds,
  hash: await publicFrameHash(b.frame),
});
const step = (a) => game.dispatch({ type: 'action', actionId: a.id, data: a.data });
async function pair(code, level, actions) {
  if (actions.length !== 2) return { reason: 'one command' };
  const branches = [];
  for (const order of [
    [0, 1],
    [1, 0],
  ]) {
    const start = await game.dispatch({ type: 'load', code, level });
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
for (const { code, pairs, known, principle } of games) {
  if (limit.length && !limit.includes(code)) continue;
  const prepare = judge();
  const results = [];
  for (const [index, actions] of pairs.entries()) {
    const level = index + 1;
    const file = join(out, code + '-' + level + '.json');
    const fresh = !existsSync(file);
    const raw = fresh ? await pair(code, level, actions) : JSON.parse(readFileSync(file));
    const { score, ...receipt } = raw;
    const row = { code, known, principle, level, actions, ...receipt };
    if (!fresh) assert.deepEqual(receipt.actions, actions);
    if (!row.reason) {
      const trial = prepare(...row.sizes, actions);
      if (!fresh) assert.deepEqual(row.before, trial.before);
      row.before = trial.before;
      if (fresh) Object.assign(row, await score());
      const observations = row.after.map((t, i) => ({
        before: [code, level, 'start', row.initial.hash].join('/'),
        after: [code, level, i, t.hash].join('/'),
      }));
      const result = trial.receive(
        row.retained.map((counts) => counts.every((v, i) => v === row.sizes[i])),
        observations,
      );
      if (!fresh) assert.deepEqual(row.result, result);
      row.result = result;
    }
    if (fresh) writeFileSync(file, JSON.stringify(row), { flag: 'wx' });
    results.push(row);
  }
  console.error(code, results.length, results.filter((t) => !t.reason).length);
}

import { registerHooks } from 'node:module';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { hash } from './an313-receipts.mjs';
import { read } from './an316-io.mjs';
import assert from 'node:assert/strict';
let seed;
registerHooks({
  load(url, ctx, next) {
    const source = next(url, ctx);
    if (url.includes('/src/games/') && url.endsWith('/backend.ts'))
      source.source = String(source.source).replace(
        'const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;',
        'const seed = ' + seed + ';',
      );
    return source;
  },
});
export const games = read('AN313.json').games;
export function actions(frame, legal, seed) {
  const cmds = legal.filter((id) => id >= 1 && id <= 5).map((id) => ({ id, data: null }));
  if (legal.includes(6)) {
    const choices = [...new MotionTree(frame).tracks.values()]
      .sort((a, b) => a.area - b.area)
      .slice(0, 3)
      .map(({ bbox: [x, y, r, b] }) => ({ x: Math.floor((x + r) / 2), y: Math.floor((y + b) / 2) }));
    choices.push({
      x: parseInt(hash(seed + 'x').slice(0, 8), 16) % frame[0].length,
      y: parseInt(hash(seed + 'y').slice(0, 8), 16) % frame.length,
    });
    for (const data of new Map(choices.map((c) => [hash(c), c])).values()) cmds.push({ id: 6, data });
  }
  return cmds;
}
export const digest = (b) => hash([b.frame, b.availableActionIds, b.level, b.levelsCompleted, b.state]);
export const step = (d, c) => d.dispatch({ type: 'action', actionId: c.id, data: c.data ?? undefined });
export const comparable = (b, end) =>
  end.state === 'NOT_FINISHED' && b.level === end.level && b.levelsCompleted === end.levelsCompleted;
export const progress = (b, end) =>
  end.levelsCompleted > b.levelsCompleted || end.state === 'WIN' || end.level > b.level;
export async function start(code, level, series = 'AN469/v1/', entry = []) {
  seed = parseInt(hash(series + code).slice(0, 8), 16);
  async function load() {
    const d = createGameDispatcher(loadLegacy);
    let b = await d.dispatch({ type: 'load', code, level: entry.length ? 1 : level });
    for (const c of entry) b = await step(d, c);
    assert.equal(b.level, level);
    return { d, b };
  }
  const { b } = await load();
  const root = digest(b);
  return {
    b,
    root,
    commands: actions(b.frame, b.availableActionIds, seed),
    async run(c) {
      const { d, b: initial } = await load();
      assert.equal(digest(initial), root);
      const end = await step(d, c);
      return { d, end };
    },
  };
}

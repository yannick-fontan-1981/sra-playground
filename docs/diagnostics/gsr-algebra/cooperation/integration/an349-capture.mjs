// Separate process. Generate untouched prefixes, independent of the learner.
// No scoring in this file. A native engine may terminate before the budget.
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { read, file, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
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
const campaign = process.argv.includes('--an458')
  ? 'AN458'
  : process.argv.includes('--an457')
    ? 'AN457'
    : process.argv.includes('--an446')
      ? 'AN446'
      : process.argv.includes('--an445')
        ? 'AN445'
        : process.argv.includes('--an435')
          ? 'AN435'
          : process.argv.includes('--an433')
            ? 'AN433'
            : process.argv.includes('--an397')
              ? 'AN397'
              : 'AN349';
const policy = read(campaign + '.json');
const archive = [];
const pack = (b) => [b.frame, b.level, b.levelsCompleted, b.state, b.availableActionIds];
for (const { code, fold, split } of read('AN313.json').games) {
  const t = Date.now();
  seed = Number.parseInt(hash(policy.seeds.trajectory + code).slice(0, 8), 16);
  let state = seed;
  const integer = (n) => Math.floor(((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32) * n);
  const backend = createGameDispatcher(loadLegacy);
  let b = await backend.dispatch({ type: 'load', code, level: 1 });
  const frames = [pack(b)],
    commands = [];
  while (b.state === 'NOT_FINISHED' && commands.length < policy.budget.actions) {
    const ids = b.availableActionIds.filter((i) => i >= 1 && i <= 6);
    if (!ids.length) break;
    const id = ids[integer(ids.length)];
    let data;
    if (id === 6) {
      // Revisit a public pointer occasionally so a response can be compared.
      const previous = commands.filter((c) => c.id === id);
      data =
        previous.length && integer(3) === 0
          ? previous[integer(previous.length)].data
          : { x: integer(b.frame[0].length), y: integer(b.frame.length) };
    }
    b = await backend.dispatch({ type: 'action', actionId: id, data });
    commands.push({ id, data: data ?? null });
    frames.push(pack(b));
  }
  if (Date.now() - t > policy.budget.episodeSeconds * 1000) throw Error('Budget exceeded ' + code);
  archive.push({ code, fold, split, frames, commands });
}
const body = JSON.stringify(archive);
const receipt = file(campaign + '-fresh.gz');
if (process.argv.includes('--write')) writeFileSync(receipt, gzipSync(body), { flag: 'wx' });
assert.equal(hash(gunzipSync(readFileSync(receipt)).toString()), hash(body));
publish(campaign + '-fresh.json', {
  sha: hash(body),
  games: archive.map((g) => ({ code: g.code, actions: g.commands.length, digest: hash(g) })),
});
console.log(
  'fresh receipts',
  archive.length,
  archive.reduce((n, g) => n + g.commands.length, 0),
  hash(body),
);

// Replay once. Freeze the public measurements before exposing a response.
// Only the development stream is available for induction.
import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { measure, moves } from '../../../../../src/gsa/observable-properties.mjs';
import { replays } from './an289-receipts.mjs';
import { blindInput, discoveryEpisode } from './an313-input.mjs';
import { hash } from './an313-receipts.mjs';
import manifest from './AN313.json' with { type: 'json' };
import audit from './AN315.json' with { type: 'json' };

const games = [];
for await (const g of replays()) {
  const { code, packets, effects } = g;
  const { episodes, fold, split, digest } = manifest.games.find((x) => x.code === code);
  assert.equal(hash([packets, effects.map((e) => e[1])]), digest);
  const stream = split === 'development' ? discoveryEpisode(g) : null;
  const game = { code, fold, split, levels: [], rows: [], abstain: 0 };
  for (const [start, end, level] of episodes) {
    const tree = new MotionTree(packets[start][0]);
    const seen = new Set();
    if (!game.levels.includes(level)) game.levels.push(level);
    for (let i = start; i < end; i++) {
      const k = Math.max(i - manifest.budget.history, start);
      const input = stream
        ? stream.next().value
        : blindInput(
            packets.slice(k, i + 1),
            effects.slice(k, i + 1).map((e) => e[1]),
          );
      const cmd = input.actions.at(-1);
      const forecast = tree.forecast(cmd);
      const pending = [];
      // Use the same individual-response baseline as AN315, including still tracks.
      for (const t of tree.unique.values()) {
        const prev = t.history.get(JSON.stringify([cmd.id, cmd.data ?? null]));
        if (!prev) continue;
        const step = prev.step;
        const at = t.bbox.slice(0, 2);
        const outside = t.bbox.some((x, j) => x + step[j % 2] < 0 || x + step[j % 2] >= tree.size[j % 2]);
        const moving = !!moves(step);
        const inertia = t.step ?? [0, 0];
        const fields =
          moving && !outside ? measure(input, t, step, forecast.at - prev.tick + 1, tree.unique) : null;
        pending.push({ i, level, start, id: t.id, at, step, outside, inertia, fields });
      }
      const prefix = pending.some((p) => p.fields) ? hash(input) : null;
      tree.observe(packets[i + 1][0]);
      for (const p of pending) {
        const actual = tree.unique.get(p.id)?.step;
        if (!actual) {
          game.abstain++;
          continue;
        }
        const key = p.fields ? hash([prefix, p.at, p.step, p.fields]) : null;
        game.rows.push({ ...p, actual, key, repeat: key ? seen.has(key) : false });
        if (key) seen.add(key);
      }
    }
  }
  assert.equal(game.rows.length, audit.games.find((x) => x.code === code).stats.comparable ?? 0);
  if (stream) assert.ok(stream.next().done);
  games.push(game);
}
assert.equal(games.flatMap((g) => g.rows).length, 36809);
const body = JSON.stringify(games);
const url = new URL('AN316-observations.gz', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(url, gzipSync(body));
assert.equal(hash(gunzipSync(readFileSync(url)).toString()), hash(body));
console.log(
  'games',
  games.length,
  'eligible',
  games.reduce((n, g) => n + g.rows.filter((r) => r.fields).length, 0),
  'sha',
  hash(body),
);

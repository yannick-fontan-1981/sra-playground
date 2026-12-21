// Local counterfactual audit on a fixed recorded suffix, never a source of player commands.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
const [root, out] = process.argv.slice(2);
const file = readdirSync(root, { recursive: true }).find((p) => p.endsWith('SS12.active.2.gz'));
const raw = gunzipSync(readFileSync(join(root, file)));
const hash = (x) => createHash('sha256').update(x).digest('hex');
const fingerprint = (b) =>
  hash(JSON.stringify([b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds]));
const events = raw.toString().trim().split('\n').map(JSON.parse);
const level = events.slice(
  0,
  events.findIndex(([k, n]) => k === 'level' && n === 2),
);
const path = level.filter(([k]) => k === 'effect');
const revisions = level.filter(([k]) => k === 'revision').map(([, x]) => x);
assert.equal(path.at(-1)[6], 1);
const n = revisions.findIndex(
  (x) => x.choice.projection?.useful && x.choice.projection.cost > x.choice.projection.remaining,
);
assert(n >= 0);
const contrast = n + 1 + revisions.slice(n).findIndex((x) => x.matched === false);
const transfers = revisions.flatMap((x, i) => (x.input === 'ACTION5' ? [i + 1] : []));
const trials = [];
for (const omit of Array.from({ length: path.length + 1 }, (_, i) => i)) {
  const games = createGameDispatcher(async () => {
    throw Error('Native only');
  });
  let b = await games.dispatch({ type: 'load', code: 'SS12', level: 1 });
  let i = 0,
    actions = 0,
    stop = null,
    sameAtEnd = false;
  assert.equal(fingerprint(b), path[0][4]);
  for (const [, action, , , before, after] of path) {
    i++;
    if (!omit || i <= omit) assert.equal(fingerprint(b), before);
    if (i === omit) continue;
    if (b.state === 'GAME_OVER' || !b.availableActionIds.includes(action.id)) {
      stop = i;
      break;
    }
    b = await games.dispatch({
      type: 'action',
      actionId: action.id,
      ...(action.id === 6 ? { data: action.data } : {}),
    });
    actions++;
    sameAtEnd = fingerprint(b) === after;
    if (!omit || i < omit) assert(sameAtEnd);
    if (b.levelsCompleted) break;
  }
  trials.push({ omit, actions, credit: b.levelsCompleted, stop, sameAtEnd, final: fingerprint(b) });
}
assert.equal(trials[0].credit, 1);
const result = { trace: hash(raw), n: n + 1, contrast, transfers, trials };
console.log({
  positive: trials.filter((t) => t.credit).map((t) => t.omit),
  stopped: trials.filter((t) => t.stop).length,
  total: trials.length,
});
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');

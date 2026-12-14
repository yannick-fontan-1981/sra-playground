import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { measureOrbitField, orbitValues } from '../../../../src/logos-engine/v6-orbit-constraints.ts';
import { measureSubsetScene } from '../../../../src/logos-engine/v6-subset-diagnosis.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
const game = createGameDispatcher(loadLegacy);
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const { prefix, trace, actions, omitted } = read('input.json');
assert.equal(trace, read('../rs06f/active.json').find((t) => t.code === 'LP85').trace);
const h = createHash('sha256');
let b = await game.dispatch({ type: 'load', code: 'LP85', level: 1 });
const results = [],
  shots = [];
let n = 0;
for (const [i, a] of actions.entries()) {
  if (omitted.includes(i + 1)) continue;
  if (!i || b.level !== shots.at(-1)?.level) {
    const o = await measureNativeObservation(
      {
        frame_rows: b.frame,
        frame_hash: await publicFrameHash(b.frame),
        level: b.level,
        levels_completed: b.levelsCompleted,
        state: b.state,
        palette: b.palette,
        available_action_refs: b.availableActionIds.map((k) => 'ACTION' + k),
      },
      n + 1,
      'prefix',
    );
    const inputs = o.entities.flatMap((e) => {
      if (e.rectangular || !e.mask.length || e.area < 4) return [];
      const [l, t, r, d] = e.bbox,
        dist = ([x, y]) => Math.abs(2 * x + l - r) + Math.abs(2 * y + t - d);
      const [x, y] = e.mask.reduce((a, b) => (dist(b) < dist(a) ? b : a));
      return [{ action_ref: 'ACTION6', data: { x: x + l, y: y + t } }];
    });
    const s = measureOrbitField(o, inputs),
      other = measureSubsetScene(b.frame);
    shots.push({
      level: b.level,
      hash: o.frame_hash,
      slots: s?.positions.length,
      size: s?.size,
      controls: s?.controls.size,
      targets: s?.targets.size,
      unmet: s
        ? [...s.targets].filter(([i, v]) => orbitValues(b.frame, s.positions, s.size)[i] !== v).length
        : null,
      subset: other?.boxes.length ?? null,
    });
  }
  const previous = b;
  b = await game.dispatch({ type: 'action', actionId: a.id, data: a.data });
  n++;
  h.update(JSON.stringify([a, b.frame, b.frames, b.level, b.levelsCompleted, b.state]));
  if (b.levelsCompleted > previous.levelsCompleted) {
    const hash = h.copy().digest('hex');
    if (i + 1 < omitted[0]) assert.equal(prefix[previous.level - 1], hash);
    results.push({ level: previous.level, steps: n, hash });
  }
}
assert.equal(b.levelsCompleted, 8);
assert.equal(n, 119);
console.table(shots);
console.log(results.at(-1));
const out = { shots, results };
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(JSON.parse(JSON.stringify(out)), read('shortened.json'));

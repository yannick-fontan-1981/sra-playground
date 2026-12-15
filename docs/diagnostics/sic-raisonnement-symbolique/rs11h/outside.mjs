// Independent comparison with the resource counts measured in the SS05 archives.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { simultaneousRoles } from '../../../../src/sic/inner-voice-role-coverage.ts';
import { planFieldCarry, measureFieldConversion } from '../../../../src/sic/observed-field-carry.ts';
import { transform } from '../rs10j/vues.mjs';
const read = (n) => readFileSync(new URL(n, import.meta.url)),
  unpack = (n) => JSON.parse(gunzipSync(read(n + '.json.gz')));
const summary = JSON.parse(read('../rs10j/parcours.json')),
  all = unpack('../rs10j/temoins'),
  prior = unpack('../rs10i/temoins')[4],
  { inputs } = unpack('../rs10i/decisions');
const restoreView = async (view, frame) => {
  if (view === 'transpose' || view === 'sans-direction') return frame;
  const original = frame.map((r, y) => r.map((_, x) => (frame[x][y] + 12) % 16));
  const raw = {
    frame: original,
    frames: [],
    palette: Array.from({ length: 16 }, (_, i) => i),
    availableActionIds: [],
  };
  return (await transform(view)({ dispatch: async () => raw }, { type: 'load' })).frame;
};
const observation = (ref) => ({
  observation_ref: ref,
  frame_hash: ref.split(':frame:')[1],
  level_epoch: 1,
  state: 'NOT_FINISHED',
  levels_completed: 0,
});

const report = [];
for (const [i, r] of all.entries()) {
  if (!i) continue;
  const { tickets, frames, decision } = r,
    s = summary[i],
    t = tickets[0],
    before = observation(t.ref),
    after = observation(t.after);
  const returned = await restoreView(s.view, prior.frames[1]);
  assert.equal(await publicFrameHash(returned), after.frame_hash);
  assert.equal(await publicFrameHash(frames[0]), before.frame_hash);
  const plan = planFieldCarry(undefined, frames[0], inputs, t.ref, 44);
  const o = measureFieldConversion(plan, frames[0], returned, before, after);
  const { initial, remaining } = o.fact.change;
  const old = decision.review;
  assert.ok(old.alternatives.every((t) => t.access === 'needed' && !t.withinOne));
  // Every free weight is a candidate for either function. Which one can
  // be routed to the destination remains a separate question.
  const assign = (n) =>
    simultaneousRoles(
      t.after,
      'access/' + old.effect,
      ['cross', 'hold/' + old.control].map((criterion) => ({
        criterion,
        offers: Array.from({ length: n }, (_, k) => k),
      })),
    );
  const kept = assign(remaining),
    restored = assign(initial);
  assert.equal(kept.length > 0, old.keep.status === 'covered');
  assert.equal(restored.length > 0, old.restore.status === 'covered');
  assert.deepEqual(frames[0], frames[1]);
  assert.equal(old.chosen, 'undo');
  report.push({
    mode: r.mode,
    initial,
    remaining,
    keep: kept.length,
    restore: restored.length,
    archived: old.chosen,
  });
}
console.log(JSON.stringify(report, null, 2));

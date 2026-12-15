// Replay public observations only. Actions come from the archived native tickets.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import {
  policy,
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  handlePoint,
  recordHandle,
  publicFrameHash,
} from '../rs11b/verify.mjs';
const { tile } = await import('../../../../src/sic/handle-layers.ts');
const read = (name) => readFileSync(new URL(name, import.meta.url));
const native = JSON.parse(read('./HDL2.json'));
const { frames, records } = JSON.parse(gunzipSync(read('./HDL2.observations.gz')));
const start = 202;
assert.equal(native.levelStats[4].prefixHash, JSON.parse(read('../rs11d/HDL2.json')).trace);
assert.equal(native.actions, 247);
assert.equal(native.levels, 6);
assert.deepEqual(
  native.levelStats.map((t) => t.actions),
  [48, 41, 8, 50, 55, 45],
);
const obs = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
// Rebuild proof references from this session. Prefix hashes alone do not bind
// references to the same run.
let previous;
for (const [lo, hi] of [
  [0, 48],
  [48, 89],
  [89, 97],
  [97, 147],
  [147, start],
]) {
  const state = startHandles(frames[lo], obs(lo), policy, previous);
  for (let i = lo; i < hi; ) {
    const planned = nextHandles(state, frames[i], obs(i), 80 - (i - lo), policy);
    assert.equal(planned?.length, records[i].length);
    for (const s of planned) {
      const record = records[i];
      assert.equal(record.actionRef, s.input);
      if (i + 1 < hi) {
        recordHandle(state, s, frames[i], frames[i + 1], obs(i), obs(i + 1), policy);
        assert.ok(!state.suspended);
      }
      i++;
      if (!record.actual.outcome.matched) break;
    }
  }
  previous = state;
}
assert.deepEqual([previous.transfer.subject, previous.transfer.cargo], [records[23].ref, records[41].ref]);
const m = startHandles(frames[start], obs(start), policy, previous);

assert.ok(m.occlusions);
const first = m.occlusions.pending[0],
  other = m.occlusions.pending[1];
assert.deepEqual(
  m.occlusions.pending.map((c) => c.kind),
  ['outline', 'occupant'],
);
assert.equal(m.goals.length, 2);
assert.equal(m.pose.actors.length, 2);
const { exposureTest } = await import('../../../../src/sic/inner-voice-exposure.ts');
const ambiguous = {
  subject: 'object',
  input: 'select',
  source: 'now',
  reason: 'mark',
  origin: 'seen',
  alternatives: [
    { model: 'a', reply: 'stable' },
    { model: 'b', reply: 'stable' },
  ],
};
assert.equal(exposureTest(ambiguous), undefined);
const report = { actions: [], checks: [], passages: [], hidden: [], blocked: [] };
const command = (m, i) => nextHandles(m, frames[i], obs(i), 80 - (i - start), policy)?.[0];
const pos = (ref) => records.findIndex((t) => t.ref === ref);
const d = m.grid.pitch;
function replace(frame, at, fn) {
  const result = structuredClone(frame),
    [x, y] = handlePoint(m.grid, at),
    r = d >> 1;
  for (let i = 0; i < d * d; i++) result[y - r + Math.floor(i / d)][x - r + (i % d)] = fn(i);
  return result;
}
const noPush = structuredClone(previous);
delete noPush.known[command(m, start).test];
assert.equal(startHandles(frames[start], obs(start), policy, noPush), undefined);
for (let i = start; i < records.length; i++) {
  const n = i - start + 1,
    s = command(m, i),
    t = records[i];
  assert.equal(t.ref.split(':frame:').at(-1), await publicFrameHash(frames[i]));
  assert.equal(t.length, 1);
  assert.equal(t.index, 0);
  assert.equal(t.family, 'sic_observed_actor_composition');
  assert.equal(t.actionRef, s.input);
  if (s.selection) assert.deepEqual([t.data.x, t.data.y], handlePoint(m.grid, s.after.actors[s.actor]));
  assert.ok(handleGuard(m, s, frames[i], t.ref, policy));
  assert.ok(!handleGuard(m, s, frames[i], 'another', policy));
  assert.equal(t.actual.outcomeCount, 1);
  assert.ok(t.actual.outcome.matched);
  const origins = s.proofs.map(pos);
  assert.ok(origins.every((v) => v >= 0 && v <= i));
  for (const proof of s.proofs)
    assert.ok(
      !handleGuard(m, { ...s, proofs: s.proofs.filter((p) => p !== proof) }, frames[i], t.ref, policy),
    );
  report.actions.push({
    n,
    action: t.actionRef,
    point: t.data,
    origins,
    ...(s.test ? { motion: s.test } : {}),
  });
  if (n === 1 || n === 3) assert.ok(s.proofs.includes(previous.known[s.test].source));
  if (n === 2) assert.equal(m.pose.actors.length, 2);
  if (n === 3) assert.equal(m.pose.actors.length, 3);
  if (n === 4) {
    assert.equal(m.goals.length, 3);
    assert.equal(m.occlusions.passages.filter((t) => t.open).length, 3);
    assert.equal(m.occlusions.passages.filter((t) => !t.open).length, 3);
  }
  if (n === 10) {
    assert.deepEqual(m.occlusions.turns, [1, 3]);
    const lone = structuredClone(m);
    lone.known = {};
    assert.notDeepEqual(command(lone, i)?.input, s.input);
  }
  if (n === 19 || n === 25) {
    const group = m.occlusions.passages.filter((t) =>
      [...s.after.actors, ...s.after.bodies].includes(t.link.site),
    );
    assert.equal(group.length, 3);
    for (const a of group) {
      assert.ok(a.open && s.proofs.includes(a.source));
      const pixels = tile(frames[i], m.grid, a.link.site);
      const wall = replace(frames[i], a.link.site, (j) =>
        a.link.terrain.visible.includes(j) ? a.link.terrain.wall : pixels[j],
      );
      assert.ok(!handleGuard(m, s, wall, t.ref, policy));
      report.blocked.push([n, a.link.site]);
    }
  }
  if (s.activation) {
    assert.equal(n, 22);
    for (const proof of [previous.transfer.subject, previous.transfer.cargo, m.configProof[1]])
      assert.ok(s.proofs.includes(proof));
  }
  if (i === records.length - 1) {
    assert.equal(t.actual.outcome.reason, 'official_boundary');
    break;
  }
  assert.equal(t.actual.outcome.observation_ref, records[i + 1].ref);
  const fork = (out, step = s) => {
    const copy = structuredClone(m);
    recordHandle(copy, step, frames[i], out, obs(i), obs(i + 1), policy);
    return copy;
  };
  const out = frames[i + 1];
  assert.ok(handleCheck(m, s, out, records[i + 1].ref, policy));
  if (s.trial) {
    for (const field of ['source', 'subject', 'input']) {
      const wrong = fork(out, { ...s, trial: { ...s.trial, [field]: 'foreign' } });
      assert.ok(wrong.suspended);
      assert.deepEqual(wrong.known, m.known);
      assert.deepEqual(wrong.transfer, m.transfer);
    }
    report.checks.push({ n, subject: s.trial.subject, alternatives: s.trial.predictions });
  }
  if (n <= 3) {
    const at = m.occlusions.pending[0].at;
    const hidden = fork(replace(out, at, () => -1));
    assert.ok(hidden.suspended);
    assert.equal(hidden.occlusions.reviews.at(-1).unique, null);
    assert.deepEqual(hidden.known, m.known);
    const contrary = fork(n === 2 ? frames[i] : replace(out, at, () => m.grid.floor));
    assert.ok(!contrary.suspended);
    const verdict = contrary.occlusions.reviews.at(-1);
    assert.equal(verdict.unique, ['decoration', 'pattern', 'carried'][n - 1]);
    assert.deepEqual(contrary.known, m.known);
    assert.deepEqual(contrary.transfer, m.transfer);
    if (n === 1) assert.ok(!contrary.goals.some((g) => g.at === first.at));
    if (n === 2) assert.ok(!contrary.pose.actors.includes(other.at));
    report.hidden.push({ n, unknown: hidden.occlusions.reviews.at(-1).answers, counter: verdict.unique });
  }
  const before = m.occlusions.passages.map((t) => t.source);
  recordHandle(m, s, frames[i], out, obs(i), obs(i + 1), policy);
  assert.ok(!m.suspended);
  if (m.occlusions.passages.some((t, j) => t.source !== before[j]))
    report.passages.push({
      n,
      affected: m.occlusions.passages
        .filter((t) => t.source === records[i + 1].ref)
        .map((t) => ({ site: t.link.site, held: t.held, open: t.open })),
    });
}
report.readings = m.occlusions.reviews.map((t) => t.unique);
assert.deepEqual(report.readings, ['target', 'actor', 'stationary', 'reconfigured']);
if (import.meta.main) console.log(JSON.stringify(report, null, 2));
export { m, previous };

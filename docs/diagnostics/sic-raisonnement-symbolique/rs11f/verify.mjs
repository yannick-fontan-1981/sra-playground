import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import {
  startHandles,
  nextHandles,
  handleCheck,
  handleGuard,
  recordHandle,
} from '../../../../src/sic/handle-study.ts';
const policy = await loadHandlePolicy();
const read = (name) => readFileSync(new URL(name, import.meta.url));
const { records, frames } = JSON.parse(gunzipSync(read('HDL3.observations.gz')));
const native = JSON.parse(read('HDL3.json'));
const obs = (observation_ref, level_epoch = 1) => ({
  observation_ref,
  level_epoch,
  available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
});
const b = (i) => obs(records[i].ref);
const m = startHandles(frames[0], b(0), policy);
const report = { plans: [], learned: [], reuse: [], attempts: [] };
assert.equal(native.levels, 1);
assert.equal(native.actions, records.length);
assert.ok(m.contours);
assert.equal(m.pose.bodies.length, 3);
for (let i = 0; i < records.length; ) {
  const path = nextHandles(m, frames[i], b(i), 80 - i, policy);
  assert.equal(path.length, records[i].length);
  report.plans.push([i + 1, path.map((s) => s.input).join(' ')]);
  for (const s of path) {
    const t = records[i];
    assert.equal(await publicFrameHash(frames[i]), t.ref.split(':frame:').at(-1));
    assert.equal(s.input, t.actionRef);
    assert.equal(t.family, 'sic_observed_actor_composition');
    assert.ok(handleGuard(m, s, frames[i], t.ref, policy));
    assert.ok(t.actual.outcome.matched);
    if (s.fit) {
      report.attempts.push([i + 1, s.fit.exposure.reason]);
      if (s.fit.reuse) {
        assert.ok(s.proofs.includes(s.fit.reuse));
        assert.equal(s.fit.reuse, records[3].ref);
        report.reuse.push(i + 1);
      }
    }
    if (i + 1 === records.length) {
      assert.equal(t.actual.outcome.reason, 'official_boundary');
      i++;
      break;
    }
    const out = frames[i + 1];
    assert.ok(handleCheck(m, s, out, b(i + 1).observation_ref, policy));
    const learned = !!m.fitLaw;
    recordHandle(m, s, frames[i], out, b(i), b(i + 1), policy);
    assert.ok(!m.suspended);
    if (!learned && m.fitLaw) report.learned.push(i + 1);
    i++;
  }
}
assert.deepEqual(report.learned, [3]);
assert.deepEqual(
  report.attempts.filter((x) => x[1] === 'transform').map((x) => x[0]),
  [10, 23],
);
assert.ok(report.reuse.includes(14) && report.reuse.includes(27));
if (import.meta.main) console.log(JSON.stringify(report, null, 2));
export { m, policy, obs, frames, records };

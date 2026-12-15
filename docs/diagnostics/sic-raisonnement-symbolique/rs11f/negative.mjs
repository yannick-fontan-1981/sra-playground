// Only inspect captured frames. No game is stepped.
import assert from 'node:assert/strict';
import { frames, records, obs, policy } from './verify.mjs';
import {
  startHandles,
  nextHandles,
  recordHandle,
  handleCheck,
  handleGuard,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import { transferProof } from '../../../../src/sic/inner-voice-proof-transfer.ts';
const b = (i) => obs(records[i].ref);
const m = startHandles(frames[0], b(0), policy);
const checks = {};
function patch(frame, at, value) {
  const out = structuredClone(frame),
    [x, y] = handlePoint(m.grid, at),
    r = m.grid.pitch >> 1;
  for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) out[y + i][x + j] = value;
  return out;
}
const solid = patch(frames[0], m.pose.bodies[0], m.colors[0]);
assert.ok(!startHandles(solid, b(0), policy)?.contours);
checks.noRecess = 'no match';
for (let i = 0; i < records.length - 1; ) {
  const path = nextHandles(m, frames[i], b(i), 80 - i, policy);
  for (const s of path) {
    if (i === records.length - 1) break;
    const branch = (out) => {
      const q = structuredClone(m);
      recordHandle(q, s, frames[i], out, b(i), obs('other/' + i), policy);
      return q;
    };
    if (s.activation) {
      const bad = patch(frames[i], s.before.actors[0], -1);
      assert.ok(!handleGuard(m, s, bad, b(i).observation_ref, policy));
      const q = branch(frames[i]);
      assert.ok(!q.suspended);
      assert.deepEqual(q.fitLaw, m.fitLaw);
      const next = nextHandles(q, frames[i], obs('other/' + i), 80 - i, policy);
      const untried = q.surfaces.some((t) => !q.contours.tried.includes(t.pattern));
      if (untried) assert.ok(next?.length && next[0].input !== s.input);
      else assert.equal(next, undefined);
      checks['no-change/' + (i + 1)] = {
        route: next?.map((t) => t.input) ?? null,
        retained: q.fitLaw.source,
      };
    }
    if (i === 13) {
      const q = branch(frames[i]);
      assert.ok(!q.fitLaw);
      assert.ok(!q.suspended);
      assert.ok(q.contours.engaged);
      assert.equal(q.contours.changed, m.contours.changed);
      assert.ok(!handleCheck(m, s, frames[i], b(i + 1).observation_ref, policy));
      const z = branch(patch(frames[i + 1], s.after.actors[0], -1));
      assert.ok(z.suspended);
      assert.deepEqual(z.fitLaw, m.fitLaw);
      const facts = s.fit.premises.map((atom) => ({ atom, truth: true, time: 0, source: 'registered' }));
      const query = (x) => transferProof(m.fitLaw.schema, x, 0).status;
      const duplicate = facts.map((f) => ({
        ...f,
        atom: f.atom.map((t) => (t.startsWith('load/') ? 'other' : t)),
      }));
      const result = {
        clear: query(facts),
        two: query([...facts, ...duplicate]),
        missing: query(facts.slice(1)),
        opposed: query([...facts, { ...facts[0], truth: false }]),
      };
      assert.deepEqual(result, {
        clear: 'supported',
        two: 'ambiguous',
        missing: 'unknown',
        opposed: 'suspended',
      });
      checks.transfer = result;
      checks.missing = 'suspend without erasure';
      checks.noTransport = 'reopen transfer and keep activation';
    }
    recordHandle(m, s, frames[i], frames[i + 1], b(i), b(i + 1), policy);
    assert.ok(!m.suspended);
    i++;
  }
}
console.log(JSON.stringify(checks, null, 2));

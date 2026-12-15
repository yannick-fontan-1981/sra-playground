import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import {
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  recordHandle,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import { compareTurnRoutes } from '../../../../src/sic/contour-recovery.ts';
import { turnReturn } from '../../../../src/sic/contour-change.ts';
const policy = await loadHandlePolicy(),
  read = (n) => readFileSync(new URL(n, import.meta.url));
import { simultaneousRoles } from '../../../../src/sic/inner-voice-role-coverage.ts';
import { tile } from '../../../../src/sic/handle-layers.ts';
const report = {},
  memory = {};
function challenge(m, s, frame, at, idx) {
  const [x, y] = handlePoint(m.grid, at),
    d = m.grid.pitch,
    mid = d >> 1;
  const masked = structuredClone(frame);
  for (const j of idx) masked[y - mid + Math.floor(j / d)][x - mid + (j % d)] = -1;
  assert.equal(handleGuard(m, s, masked, m.latest, policy), false);
  return masked;
}
for (const [code, budgets] of Object.entries({ HDL3: [29, 49, 52, 51] })) {
  const { records, frames } = JSON.parse(gunzipSync(read(code + '.observations.gz')));
  const native = JSON.parse(read(code + '.json'));
  const obs = (i) => ({
    observation_ref: records[i].ref,
    frame_hash: records[i].ref.split(':frame:').at(-1),
    state: 'NOT_FINISHED',
    level_epoch: records[i].level,
    available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
  });
  assert.equal(native.levels, budgets.length);
  assert.deepEqual(
    native.levelStats.map((t) => t.actions),
    budgets,
  );
  const results = (report[code] = []);
  let start = 0,
    prior;
  for (const [level, length] of budgets.entries()) {
    const end = start + length;
    const m = startHandles(frames[start], obs(start), policy, prior);
    const log = {
      level: level + 1,
      plans: 0,
      activations: [],
      joins: [],
      carries: [],
      reuse: [],
      coupled: [],
      controls: [],
      changes: [],
    };
    results.push(log);
    for (let i = start; i < end; ) {
      const plan = nextHandles(m, frames[i], obs(i), 80 - (i - start), policy);
      assert.equal(plan?.length, records[i].length);
      log.plans++;
      for (const s of plan) {
        const n = i - start + 1,
          t = records[i],
          right = frames[i + 1],
          left = frames[i];
        assert.equal(await publicFrameHash(left), t.ref.split(':frame:').at(-1));
        assert.equal(t.actionRef, s.input);
        if (s.selection) {
          const [x, y] = handlePoint(m.grid, s.after.actors[s.actor]);
          assert.deepEqual(native.effects[i][1], { x, y });
        }
        if (level + 1 === budgets.length) assert.ok(handleGuard(m, s, left, t.ref, policy));
        if(level===3){
if(n<=15){
 const stamp=m.surfaceLessons.find(t=>t.source===records[10].ref);
 assert.ok(stamp);
 if(n===9||n===15)assert.ok(s.proofs.includes(stamp.source));
}
if(n===15) {
 assert.ok(s.alternate);
 assert.deepEqual(s.fit.exposure.alternatives.map(t=>t.model),['transform','rotation','independent']);
}
if(s.fit?.exposure.reason==='transmit')assert.equal(s.fit.reuse,records[3].ref);
}
if (level === 2) {
          if (n === 1) {
            assert.deepEqual(
              m.contours.loads.map((t) => t.edges.length),
              [1, 2],
            );
            assert.equal(m.contours.carriers.length, 2);
            assert.equal(m.contours.law.source, records[3].ref);
          }
          if (n === 12) {
            assert.ok(!handleCheck(m, s, left, records[i + 1].ref, policy));
            const masked = left.map((row) => row.map(() => -1));
            assert.ok(!handleCheck(m, s, masked, records[i + 1].ref, policy));
          }
          if (s.fit?.exposure.reason === 'transmit') {
            assert.equal(s.fit.reuse, records[3].ref);
            if (n === 5 || n === 24 || n === 48) assert.ok(s.proofs.includes(s.fit.reuse));
          }
          if (s.coupled) {
            log.coupled.push(n);
            assert.equal(new Set(s.coupled).size, 2);
            const step = s.after.bodies[s.contact] - s.before.bodies[s.contact];
            for (const id of s.coupled) {
              assert.equal(s.after.actors[id] - s.before.actors[id], step);
              const edge = m.contours.carriers[id].edges.find(
                (e) => e.side === s.before.bodies[s.contact] - s.before.actors[id],
              );
              challenge(m, s, left, s.before.bodies[s.contact], [edge.pixels[0]]);
            }
            if (n === 24) {
              const rejected = structuredClone(m);
              recordHandle(rejected, s, left, left, obs(i), obs(i + 1), policy);
              assert.ok(!rejected.fitLaw);
              assert.equal(rejected.contours.changed, m.contours.changed);
              assert.deepEqual(rejected.pose, s.before);
            }
          }
        }
        if (s.input === 'ACTION5') log.activations.push(n);
        if (s.fit?.exposure.reason === 'connect') log.joins.push(n);
        if (s.fit?.reuse) log.reuse.push(n);
        if (s.before.bodies.join() !== s.after.bodies.join()) log.carries.push(n);
        if (i + 1 === end) {
          assert.equal(t.actual.outcome.reason, 'official_boundary');
          i++;
          break;
        }
        const ref = records[i + 1].ref;
        if (level + 1 === budgets.length) assert.ok(handleCheck(m, s, right, ref, policy));
        if (s.orientation) {
          const q = s.orientation;
          const a = turnReturn(m, q, right, ref);
          assert.ok(a);
          const stable = turnReturn(m, q, left, ref);
          assert.equal(stable?.result.count, 0);
          const hidden = left.map((r) => r.map(() => -1));
          assert.equal(turnReturn(m, q, hidden, ref), undefined);
          const copy = structuredClone(m);
          recordHandle(copy, s, left, left, obs(i), obs(i + 1), policy);
          assert.ok(copy.contours.tried.includes(q.pattern));
          assert.ok(!copy.contours.turns.some((t) => t.pattern === q.pattern));
          log.changes.push({
            n,
            objects: q.positions.length,
            observed: a.result.count,
            unchanged: stable.result.count,
            missing: 'unknown',
          });
        }
        if (s.orientation) {
          const review = compareTurnRoutes(m, s, obs(i), obs(i + 1), left, right, true, true, 80 - n);
          if (!review) {
            log.controls.push({ n, chosen: null });
          } else {
            log.controls.push({
              n,
              chosen: review.chosen,
              options: review.options.map((o) => [o.method, o.available, o.cost]),
            });
            assert.ok(!['undo', 'reset'].includes(review.chosen));
          }
        }
        recordHandle(m, s, left, right, obs(i), obs(i + 1), policy);
        assert.ok(!m.suspended);
        i++;
        if (!t.actual.outcome.matched) break;
      }
    }
    prior = m;
    start = end;
  }
  assert.equal(start, records.length);
  memory[code] = prior;
}
const reference = memory.HDL3.latest;
const assignment = (a, b) =>
  simultaneousRoles(reference, 'shared', [
    { criterion: 'first', offers: a },
    { criterion: 'second', offers: b },
  ]);
const conflict = assignment([0], [0]),
  ambiguous = assignment([0, 1], [0, 1]),
  resolved = assignment([0, 1], [1]);
assert.equal(conflict.length, 0);
assert.equal(ambiguous.length, 2);
assert.deepEqual(resolved, [[0, 1]]);
report.matching = { conflict, ambiguous, resolved };
assert.deepEqual(report.HDL3[2].coupled, [24, 48, 49, 50, 51, 52]);
if (import.meta.main) console.log(JSON.stringify(report, null, 2));
export { memory, policy };

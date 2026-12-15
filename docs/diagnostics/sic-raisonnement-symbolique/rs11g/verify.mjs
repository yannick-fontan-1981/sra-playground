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
import { turnReturn } from '../../../../src/sic/contour-change.ts';
const policy = await loadHandlePolicy(),
  read = (n) => readFileSync(new URL(n, import.meta.url));
import { outstandingPressure } from '../../../../src/sic/handle-passages.ts';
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
for (const [code, budgets] of Object.entries({ HDL3: [29, 49], HDL2: [48, 41, 8, 50, 55, 45, 43] })) {
  const { records, frames } = JSON.parse(gunzipSync(read(code + '.observations.gz')));
  const native = JSON.parse(read(code + '.json'));
  const obs = (i) => ({
    observation_ref: records[i].ref,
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
      passages: [],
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
        if (code === 'HDL2' && level === 6) {
          if (n === 3) {
            const q = outstandingPressure(m, left);
            assert.equal(q.held.length, 1);
            assert.ok(!m.occlusions.passages.length);
            const altered = challenge(m, s, left, q.missing, [(m.grid.pitch ** 2) >> 1]);
            assert.equal(outstandingPressure(m, altered), undefined);
            log.unconfirmed = { n, missing: q.missing, held: q.held, rejectedWithMissingPixel: true };
          }
          if (n === 10) {
            assert.ok(s.trial);
            assert.equal(handleCheck(m, s, left, records[i + 1].ref, policy), false);
            log.stableMovementRejected = true;
          }
          if (n === 22) {
            const t = m.occlusions.passages.find((g) => m.pose.actors.includes(g.link.site));
            const pixels = tile(left, m.grid, t.link.site);
            const diff = t.link.terrain.rim.filter((j, k) => pixels[j] !== t.rim[k]);
            assert.ok(diff.length > 0);
            challenge(m, s, left, t.link.site, [diff[0]]);
            challenge(m, s, left, t.link.site, [t.link.terrain.rim.find((j) => !diff.includes(j))]);
            log.overlap = {
              n,
              covered: diff.length,
              total: t.rim.length,
              missingTipRejected: true,
              missingRimRejected: true,
            };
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
        recordHandle(m, s, left, right, obs(i), obs(i + 1), policy);
        assert.ok(!m.suspended);
        if (m.occlusions?.passages.some((a) => a.source === ref))
          log.passages.push({
            n,
            open: m.occlusions.passages.map((a) => a.open),
            holds: m.occlusions.passages.map((a) => a.held.length),
          });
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
if (import.meta.main) console.log(JSON.stringify(report, null, 2));
export { memory, policy };

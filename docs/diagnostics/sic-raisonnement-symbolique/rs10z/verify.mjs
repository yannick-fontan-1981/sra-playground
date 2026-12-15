// Inspect the actual run without issuing any game command.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import {
  startHandles,
  nextHandles,
  recordHandle,
  handleGuard,
  handleCheck,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint, readHandleScene } from '../../../../src/sic/handle-observations.ts';
import { tile } from '../../../../src/sic/handle-layers.ts';
import { terrainChange, checkPassage, interpretPassage } from '../../../../src/sic/inner-voice-terrain.ts';
const read = (name) => readFileSync(new URL(name, import.meta.url));
const { frames, records } = JSON.parse(gunzipSync(read('./HDL2.observations.gz')));
const run = JSON.parse(read('./HDL2.json'));
const policy = await loadHandlePolicy();
const observation = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
assert.equal(run.actions, records.length);
assert.equal(run.levels, 1);
assert.deepEqual(run.recoveries, { reset: 0, undo: 0 });
const m = startHandles(frames[0], observation(0), policy);
const report = { actions: run.actions, plans: 0, changes: {}, mismatches: [], layers: [], removals: [] };
const { terrain, control, site } = m.access.link;
assert.equal(readHandleScene(frames[0], records[0].ref, policy), undefined);
assert.equal(m.marks.length, 8);
assert.equal(m.goals.length, 2);
const before = tile(frames[0], m.grid, site),
  after = tile(frames[1], m.grid, site);
assert.equal(terrainChange(terrain, before, after), 'opening');
assert.equal(terrainChange(terrain, after, before), 'closing');
assert.equal(terrainChange(terrain, before, before), undefined);
const mixed = after.slice();
mixed[terrain.visible[0]] = terrain.wall;
assert.equal(terrainChange(terrain, before, mixed), undefined);
assert.equal(
  interpretPassage(m.access.link, records[0].ref, records[1].ref, before, after, false),
  undefined,
);
assert.equal(checkPassage(true, false, false, null).verdicts.persistence, 'contradicted');
assert.equal(checkPassage(true, null, true, false).verdicts.entry, 'contradicted');
assert.equal(checkPassage(true, null, false, null).verdicts.persistence, 'unknown');
report.terrain = terrain;
let i = 0;
while (i < records.length) {
  const path = nextHandles(m, frames[i], observation(i), 80 - i, policy);
  assert.equal(path?.length, records[i].length);
  report.plans++;
  if (i === 1) {
    assert.ok(path[0].selection);
    assert.ok(path[0].proofs.includes(records[1].ref));
    for (const removal of ['support', 'colour', 'mark']) {
      const clone = structuredClone(m),
        f = structuredClone(frames[i]);
      if (removal === 'support') delete clone.access.proof;
      else if (removal === 'colour') {
        const [x, y] = handlePoint(m.grid, site);
        f[y][x] = terrain.wall;
      } else {
        const [x, y] = handlePoint(m.grid, control);
        f[y - 1][x - 1] = m.grid.floor;
      }
      const result = nextHandles(clone, f, observation(i), 80 - i, policy);
      assert.equal(result, undefined);
      report.removals.push({ decision: i + 1, removal, continued: false });
    }
  }
  for (const s of path) {
    const ticket = records[i],
      reply = ticket.actual.outcome;
    assert.equal(await publicFrameHash(frames[i]), ticket.ref.split(':frame:').at(-1));
    assert.equal(ticket.actionRef, s.input);
    if (s.selection)
      assert.deepEqual([ticket.data.x, ticket.data.y], handlePoint(m.grid, s.after.actors[s.actor]));
    assert.equal(ticket.actual.outcomeCount, 1);
    assert.ok(handleGuard(m, s, frames[i], ticket.ref, policy));
    if ([11, 12].includes(i)) {
      const pixels = tile(frames[i], m.grid, control);
      assert.equal(pixels.filter((v) => v === 11).length, 4);
      assert.equal(pixels[12] === 0, i === 12);
      report.layers.push({ after: i, held: 4, selected: i === 12, plate: pixels });
    }
    if (i === records.length - 1) {
      assert.equal(reply.reason, 'official_boundary');
      i++;
      break;
    }
    assert.equal(records[i + 1].ref, reply.observation_ref);
    assert.equal(handleCheck(m, s, frames[i + 1], records[i + 1].ref, policy), reply.matched);
    if (!reply.matched) report.mismatches.push(i + 1);
    recordHandle(m, s, frames[i], frames[i + 1], observation(i), observation(i + 1), policy);
    assert.ok(!m.suspended);
    for (const key of ['proof', 'entered', 'replaced', 'transit', 'carried'])
      if (m.access[key]) report.changes[key] ??= i + 1;
    if (i === 33) assert.equal(m.known[s.test].moves, false);
    if (i === 40) assert.ok(s.proofs.includes(m.access.transit));
    i++;
    if (!reply.matched) break;
  }
}
assert.deepEqual(report.changes, { proof: 1, entered: 6, replaced: 13, transit: 23, carried: 41 });
assert.deepEqual(report.mismatches, [34]);
console.log(JSON.stringify(report, null, 2));

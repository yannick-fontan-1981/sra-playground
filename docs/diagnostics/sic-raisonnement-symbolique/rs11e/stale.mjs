// Measure where a persistent explanation outlasts its visible evidence.
// This diagnostic never feeds a correction back to the agent.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { previous } from './verify.mjs';
import { policy, startHandles, nextHandles, recordHandle } from '../rs11b/verify.mjs';
const { tile, patternPixels } = await import('../../../../src/sic/handle-layers.ts');
const { terrainChange } = await import('../../../../src/sic/inner-voice-terrain.ts');
const { frames, records } = JSON.parse(
  gunzipSync(readFileSync(new URL('./HDL2.observations.gz', import.meta.url))),
);
const obs = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
});
const start = records.findIndex((r) => r.level === 6);
const m = startHandles(frames[start], obs(start), policy, structuredClone(previous));
const gaps = [];
for (let i = start; i < records.length - 1; i++) {
  const left = frames[i],
    right = frames[i + 1];
  const [s] = nextHandles(m, left, obs(i), 80 - (i - start), policy);
  const prior = structuredClone(m.occlusions.passages);
  recordHandle(m, s, left, right, obs(i), obs(i + 1), policy);
  for (const a of prior) {
    const { site, terrain, signature } = a.link;
    const event = terrainChange(terrain, tile(left, m.grid, site), tile(right, m.grid, site));
    if (!event || m.occlusions.passages.find((p) => p.link.site === site)?.source !== a.source) continue;
    const lost = a.held.filter((n) => ![...s.after.actors, ...s.after.bodies].includes(n));
    assert.equal(lost.length, 1);
    const at = lost[0],
      loser = m.marks.filter((t) => s.after.bodies[t.index] + t.direction === at);
    assert.equal(loser.length, 1);
    const grip = loser[0],
      v = tile(right, m.grid, at),
      tip = patternPixels(grip.pattern, m.grid.pitch, grip.direction);
    assert.ok(tip.every((j) => v[j] === m.colors[grip.index]));
    const colors = (indices) => [...new Set(indices.map((j) => v[j]))].sort((a, b) => a - b).join('/');
    const reduced = terrain.visible.filter((j) => !tip.includes(j));
    assert.notEqual(colors(terrain.visible), signature);
    assert.equal(colors(reduced), signature);
    gaps.push({
      n: i - start + 1,
      site,
      event,
      at,
      raw: colors(terrain.visible),
      remaining: colors(reduced),
      removed: terrain.visible.length - reduced.length,
      retained: reduced.length,
    });
  }
  for (const gap of gaps) assert.ok(![...s.after.actors, ...s.after.bodies].includes(gap.site));
}
assert.deepEqual(
  gaps.map((g) => g.n),
  [33, 33, 33],
);
console.log(JSON.stringify(gaps, null, 2));

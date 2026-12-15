// Perturb a single neighbouring attachment with no commands.
import assert from 'node:assert/strict';
import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
import { m as previous } from './verify.mjs';
import { policy, startHandles, nextHandles, publicFrameHash } from '../rs11b/verify.mjs';
const { readHandleScene } = await import('../../../../src/sic/handle-observations.ts');
const { tile } = await import('../../../../src/sic/handle-layers.ts');
const report = [];
for (const move of [false, true]) {
  const r = structuredClone(levels[6]);
  if (move) r.crates[2].x++;
  const rows = new Game([r]).render();
  const o = {
    observation_ref: 'view/' + (await publicFrameHash(rows)),
    level_epoch: 7,
    available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
  };
  const s = readHandleScene(rows, o.observation_ref, policy);
  const m = startHandles(rows, o, policy, structuredClone(previous));
  report.push({
    move,
    ref: o.observation_ref,
    face: tile(rows, s.grid, s.active),
    claims: s.marks.filter((t) => t.site === s.active).map((t) => [t.body, t.site, t.pattern]),
    input: m ? (nextHandles(m, rows, o, 80, policy)?.[0]?.input ?? null) : null,
  });
}
assert.deepEqual(report[0].face, report[1].face);
assert.deepEqual(report[0].claims, report[1].claims);
assert.equal(report[0].input, report[1].input);
assert.equal(report[1].claims.length, 1);
assert.ok(report[1].input);
console.log(JSON.stringify(report, null, 2));

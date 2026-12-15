import assert from 'node:assert/strict';
import {
  policy,
  publicFrameHash,
  startHandles,
  nextHandles,
  recordHandle,
  handleGuard,
  handleCheck,
} from '../rs11b/verify.mjs';
import { m as prior } from '../rs11d/verify.mjs';
import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
const results = [];
for (const [name, edit] of [
  ['no-occupant', (r) => r.actors.pop()],
  [
    'no-hidden-goal',
    (r) => {
      r.targets[0].y = 6;
    },
  ],
  ['separate-switch', (r) => r.plates.at(-1).y--],
  ['missing-attachment', (r) => (r.crates[1].handles = r.crates[1].handles.filter((t) => t.side !== 'N'))],
]) {
  const room = structuredClone(levels[5]);
  edit(room);
  const game = new Game([room]),
    rows = game.render();
  const point = async (f) => ({
    observation_ref: name + '/' + (await publicFrameHash(f)),
    level_epoch: 6,
    available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
  });
  const o = await point(rows),
    s = startHandles(rows, o, policy, structuredClone(prior));
  const report = { name, questions: s?.occlusions?.pending.map((t) => t.kind) ?? [] };
  if (name === 'no-hidden-goal') assert.ok(!s?.occlusions);
  else {
    assert.deepEqual(report.questions, ['outline']);
    const [step] = nextHandles(s, rows, o, 80, policy);
    assert.ok(handleGuard(s, step, rows, o.observation_ref, policy));
    game.step(step.input);
    const out = game.render(),
      a = await point(out);
    assert.ok(handleCheck(s, step, out, a.observation_ref, policy));
    recordHandle(s, step, rows, out, o, a, policy);
    assert.equal(s.occlusions.reviews[0].unique, 'target');
    report.after = s.pose.actors.length;
    assert.equal(report.after, name === 'separate-switch' ? 3 : 2);
    report.next = nextHandles(s, out, a, 79, policy)?.[0]?.input ?? null;
  }
  results.push(report);
}
console.log(JSON.stringify(results, null, 2));

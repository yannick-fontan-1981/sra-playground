import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
import { m as previous } from '../rs11e/verify.mjs';
import {
  policy,
  handlePoint,
  startHandles,
  nextHandles,
  handleCheck,
  handleGuard,
  publicFrameHash,
  recordHandle,
} from '../rs11b/verify.mjs';
const g = new Game(levels.slice(6)),
  observe = async (f, i) => ({
    observation_ref: 'point/' + i + '/' + (await publicFrameHash(f)),
    level_epoch: 7,
    available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
  });
let f = g.render(),
  b = await observe(f, 0),
  m = startHandles(f, b, policy, structuredClone(previous));
const report = { actions: [], pose: m.pose, goals: structuredClone(m.goals), readings: [] };
for (let i = 0; i < 80; i++) {
  const s = nextHandles(m, f, b, 80 - i, policy)?.[0];
  if (!s || !handleGuard(m, s, f, b.observation_ref, policy)) {
    report.stop = s ? 'guard' : 'plan';
    break;
  }
  const [x, y] = handlePoint(m.grid, s.after.actors[s.actor]);
  const data = s.selection ? { x, y } : undefined;
  const packet = g.step(s.input, data);
  const out = g.render(),
    a = await observe(out, i + 1);
  const match = handleCheck(m, s, out, a.observation_ref, policy);
  report.actions.push({
    input: s.input,
    data,
    match,
    contact: s.contact,
    role: s.trial?.subject,
    at: s.after.actors[s.actor],
  });
  if (packet.levels_completed) {
    report.credit = true;
    break;
  }
  recordHandle(m, s, f, out, b, a, policy);
  if (m.suspended) {
    report.stop = 'suspended';
    break;
  }
  b = a;
  f = out;
}
Object.assign(report, {
  readings: m.occlusions?.reviews.map((x) => x.unique),
  end: m.pose,
  goalsAfter: m.goals,
  surfaces: m.surfaces.map((t) => [t.at, t.pattern]),
  expected: m.transfer?.pattern,
  passages: m.occlusions?.passages.map((t) => [t.link.site, t.held, t.open]),
});
// Separate control after the planner has stopped. Do not add this
// intervention to the agent's ticket or to the count of solved levels.
const { tile } = await import('../../../../src/sic/handle-layers.ts');
const { default: assert } = await import('node:assert/strict');
assert.equal(report.stop, 'plan');
assert.deepEqual(report.readings, ['target']);
const body = m.surfaces.find((t) => t.concealed !== undefined).at;
const actor = m.pose.actors.find((n) => Math.abs(n - body) === 64);
const other = 2 * body - actor;
const read = (rows, at) =>
  tile(rows, m.grid, at)
    .map((v) => v.toString(16))
    .join('');
const before = [body, other, body - 1, body + 1].map((at) => read(f, at));
g.step('ACTION5');
const after = [body, other, body - 1, body + 1].map((at) => read(g.render(), at));
assert.notDeepEqual(before, after);
report.separateControl = {
  body,
  other,
  readDirections: m.marks.filter((t) => t.index === m.pose.bodies.indexOf(body)).map((t) => t.direction),
  before,
  after,
};
console.log(JSON.stringify(report, null, 2));

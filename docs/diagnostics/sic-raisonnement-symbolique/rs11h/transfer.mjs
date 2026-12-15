import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { memory, policy } from '../rs11g/verify.mjs';
import {
  startHandles,
  nextHandles,
  handleCheck,
  recordHandle,
  handleGuard,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import assert from 'node:assert/strict';
const results = [];
for (const [turns, shift, shape, x] of [
  [1, 5, 'fork', 1],
  [2, 9, 'pin', 3],
  [3, 10, 'pin', 1],
]) {
  const room = structuredClone(LEVELS[2]);
  room.actors[0].x = x;
  room.actors[0].ports[0].shape = room.crates[0].ports[0].shape = room.crates[1].ports[0].shape = shape;
  const g = new HDL3Game([room]);
  const render = () => {
    let f = g.render().map((r) => r.map((x) => (x + shift) % 16));
    for (let k = 0; k < turns; k++) f = f[0].map((_, x) => f.map((r) => r[x]).reverse());
    return f;
  };
  const obs = async (f, i) => ({
    observation_ref: 'case/' + turns + '/' + i + '/' + (await publicFrameHash(f)),
    level_epoch: 3,
    available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
  });
  let f = render(),
    b = await obs(f, 0),
    m = startHandles(f, b, policy, structuredClone(memory.HDL3));
  const report = { turns, shift, shape, x, actions: [], carry: [], crew: [], won: false };
  results.push(report);
  outer: while (report.actions.length < 80) {
    const plan = m && nextHandles(m, f, b, 80 - report.actions.length, policy);
    if (!plan?.length) {
      report.stop = 'no plan';
      break;
    }
    for (const s of plan) {
      if (!handleGuard(m, s, f, b.observation_ref, policy)) {
        report.stop = 'guard';
        break outer;
      }
      let [u, v] = handlePoint(m.grid, s.after.actors[s.actor]);
      for (let k = 0; k < turns; k++) [u, v] = [v, f.length - 1 - u];
      const id = Number(s.input.at(-1)),
        cycle = [1, 4, 2, 3],
        n = report.actions.push(id);
      const r = g.step(
        id > 4 ? id : cycle[(cycle.indexOf(id) + 4 - turns) % 4],
        s.selection ? { x: u, y: v } : {},
      );
      if (s.fit?.exposure.reason === 'transmit') {
        if (!report.carry.length) assert.ok(s.proofs.includes(memory.HDL3.fitLaw.source));
        assert.equal(s.fit.reuse, memory.HDL3.fitLaw.source);
        assert.equal(r.event.kind, 'transport');
        report.carry.push(n);
        if (s.coupled) {
          assert.ok(s.coupled.every((j) => s.before.actors[j] !== s.after.actors[j]));
          report.crew.push(n);
        }
      }
      if (r.levelsCompleted) {
        report.won = true;
        break outer;
      }
      const out = render(),
        a = await obs(out, n);
      if (!handleCheck(m, s, out, a.observation_ref, policy)) {
        report.stop = 'unexpected';
        break outer;
      }
      recordHandle(m, s, f, out, b, a, policy);
      if (m.suspended) {
        report.stop = 'suspended';
        break outer;
      }
      b = a;
      f = out;
    }
  }
  report.steps = report.actions.length;
  report.actions = report.actions.join('');
}
assert.ok(results.length === 3 && results.every((r) => r.won && r.crew.length));
console.log(JSON.stringify(results, null, 2));

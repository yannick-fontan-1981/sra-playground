// Rotate the scene seen by the agent, including all contours and controls.
// Both modified levels use the real dynamics. No credit on the original.
import assert from 'node:assert/strict';
import { m as previous, policy, obs } from '../rs11f/verify.mjs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import {
  startHandles,
  nextHandles,
  handleCheck,
  handleGuard,
  recordHandle,
} from '../../../../src/sic/handle-study.ts';

const report = [];
for (const [turns, offset] of [
  [1, 7],
  [2, 3],
]) {
  const room = structuredClone(LEVELS[1]);
  const g = new HDL3Game([room]);
  const frame = () => {
    let f = g.render().map((r) => r.map((x) => (x + offset) % 16));
    for (let i = 0; i < turns; i++) f = f[0].map((_, x) => f.map((r) => r[x]).reverse());
    return f;
  };
  let f = frame(),
    b = obs('new/' + turns + '/' + (await publicFrameHash(f)), 2);
  const m = startHandles(f, b, policy, structuredClone(previous));
  assert.ok(m?.contours?.law);
  const actions = [],
    fits = [],
    prefixSources = [],
    transport = [],
    prefix = [];
  const clockwise = [1, 4, 2, 3];
  let won = false;
  outer: while (actions.length < 80) {
    const p = nextHandles(m, f, b, 80 - actions.length, policy);
    if (!p) break;
    prefix.push(p.length);
    const witnesses = { ...m.contours.verified };
    for (const s of p) {
      assert.ok(handleGuard(m, s, f, b.observation_ref, policy));
      const id = Number(s.input.slice(-1));
      actions.push(id);
      const command = id > 4 ? id : clockwise[(clockwise.indexOf(id) + 4 - turns) % 4];
      if (s.fit?.exposure.reason === 'transmit') {
        assert.equal(s.fit.reuse, previous.fitLaw.source);
        const exact = witnesses[s.test];
        assert.ok(s.proofs.includes(exact ?? previous.fitLaw.source));
        prefixSources.push(exact ? 'local' : 'transfer');
        fits.push(actions.length);
      }
      const packet = g.step(command);
      if (packet.event.kind === 'transport') transport.push(actions.length);
      if (packet.levelsCompleted) {
        won = true;
        break outer;
      }
      const out = frame(),
        a = obs('return/' + turns + '/' + actions.length + '/' + (await publicFrameHash(out)), 2);
      assert.ok(handleCheck(m, s, out, a.observation_ref, policy));
      recordHandle(m, s, f, out, b, a, policy);
      assert.ok(!m.suspended);
      f = out;
      b = a;
    }
  }
  assert.ok(won);
  assert.ok(fits.length);
  assert.deepEqual(transport, fits);
  report.push({
    turns,
    offset,
    shape: room.actors[0].ports[0].shape,
    initialCommand: actions[0],
    steps: actions.length,
    fits,
    prefixSources,
    actions,
    prefix,
    won,
  });
}
assert.notEqual(report[0].initialCommand, report[1].initialCommand);
console.log(JSON.stringify(report, null, 2));

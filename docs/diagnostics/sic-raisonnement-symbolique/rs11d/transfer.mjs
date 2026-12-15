// Separate transfer experiments on rearranged rooms. No original game score.
import assert from 'node:assert/strict';
import {
  publicFrameHash,
  policy,
  handlePoint,
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  recordHandle,
} from '../rs11b/verify.mjs';
import { previous as prior } from './verify.mjs';
import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';

const results = [];
for (const [name, rotate, side, offset] of [
  ['quarter', (x, y) => [11 - y, x], { N: 'E', E: 'S', S: 'W', W: 'N' }, 5],
  ['half', (x, y) => [11 - x, 11 - y], { N: 'S', E: 'W', S: 'N', W: 'E' }, 9],
]) {
  const room = structuredClone(levels[4]);
  if (name === 'quarter') room.plates[1].y++;
  else room.targets[1].x++;
  const ground = room.floor.map((row) => [...row]);
  room.floor.forEach((row, y) =>
    [...row].forEach((v, x) => {
      const [u, w] = rotate(x, y);
      ground[w][u] = v;
    }),
  );
  room.floor = ground.map((row) => row.join(''));
  for (const layer of ['actors', 'crates', 'targets', 'plates', 'gates', 'mechanisms'])
    for (const t of room[layer]) {
      [t.x, t.y] = rotate(t.x, t.y);
      for (const h of t.handles ?? []) h.side = side[h.side];
    }
  // Change the outline of the starting room, preserving access.
  const [u, v] = rotate(1, 1);
  room.floor[v] = room.floor[v].slice(0, u) + '#' + room.floor[v].slice(u + 1);
  const game = new Game([room]);
  const pixels = () => game.render().map((row) => row.map((x) => (x + offset) % 16));
  const point = async (i, f) => ({
    observation_ref: name + '/' + i + '/' + (await publicFrameHash(f)),
    level_epoch: 5,
    available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
  });
  let f = pixels(),
    b = await point(0, f),
    m = startHandles(f, b, policy, structuredClone(prior));
  const report = { name, terrain: m.access.link.terrain, events: {}, commands: [], verified: false };
  outer: while (report.commands.length < 80) {
    const path = nextHandles(m, f, b, 80 - report.commands.length, policy);
    if (!path) break;

    for (const s of path) {
      assert.ok(handleGuard(m, s, f, b.observation_ref, policy));
      if (!report.commands.length) {
        report.assignment = s.assignment;
        assert.ok(s.assignment && s.proofs.includes(prior.known[s.assignment.law].source));
      }
      if (s.pressures) {
        assert.equal(s.pressures.length, 3);
        report.events.pressure ??= [];
        report.events.pressure.push(report.commands.length + 1);
      }
      const [x, y] = handlePoint(m.grid, s.after.actors[s.actor]);
      const action = { id: s.input, ...(s.selection ? { data: { x, y } } : {}) };
      report.commands.push(action);
      const n = report.commands.length;
      if (s.activation) {
        assert.equal(s.input, prior.transfer.input);
        assert.ok([prior.transfer.subject, prior.transfer.cargo].every((x) => s.proofs.includes(x)));
        report.events.transport ??= n;
      }
      if (s.test && s.test.endsWith(':in') && !report.events.firstPush) {
        assert.ok(s.proofs.includes(prior.known[s.test].source));
        report.events.firstPush = [n, s.input];
      }
      const response = game.step(s.input, action.data);
      if (response.levels_completed) {
        report.verified = true;
        break outer;
      }
      const nf = pixels(),
        a = await point(n, nf),
        ok = handleCheck(m, s, nf, a.observation_ref, policy);
      recordHandle(m, s, f, nf, b, a, policy);
      for (const key of ['proof', 'entered', 'replaced', 'transit', 'carried'])
        if (m.access[key]) report.events[key] ??= n;
      if (m.suspended) break outer;
      b = a;
      f = nf;
      if (!ok) break;
    }
  }
  const net = m.access.circuit;
  report.transferred = net.transfer.cargo === prior.transfer.cargo;
  report.survivors = [net.group, ...net.peers.map((p) => p.group)].map((g) => g.live);
  assert.ok(report.transferred && report.events.transport && report.events.firstPush);
  assert.ok(report.verified);
  assert.ok(report.survivors.every((a) => a.length === 1));
  results.push(report);
}
console.log(JSON.stringify(results, null, 2));

// Separate transfer experiments on rearranged rooms. No original game score.
import assert from 'node:assert/strict';
import {
  prior,
  publicFrameHash,
  policy,
  handlePoint,
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  recordHandle,
} from './verify.mjs';
import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';

const results = [];
for (const [name, rotate, side, offset] of [
  ['quarter', (x, y) => [11 - y, x], { N: 'E', E: 'S', S: 'W', W: 'N' }, 5],
  ['half', (x, y) => [11 - x, 11 - y], { N: 'S', E: 'W', S: 'N', W: 'E' }, 9],
]) {
  const room = structuredClone(levels[2]);
  if (name === 'half') {
    // The first delivery and its linked plate are farther from the station.
    room.plates[0].y++;
    room.targets[0].y++;
    // A wider opening changes the set of predicted observations.
    room.floor[3] = room.floor[3].slice(0, 5) + '.' + room.floor[3].slice(6);
    room.gates.push({ ...room.gates.at(-1), x: 5 });
  }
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
    level_epoch: 3,
    available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
  });
  let f = pixels(),
    b = await point(0, f),
    m = startHandles(f, b, policy, structuredClone(prior));
  const report = { name, terrain: m.access.link.terrain, events: {}, commands: [], verified: false };
  outer: while (report.commands.length < 80) {
    const path = nextHandles(m, f, b, 80 - report.commands.length, policy);
    if (!report.commands.length) {
      assert.equal(path?.[0]?.input, prior.transfer.input);
      assert.deepEqual(path[0].proofs, [prior.transfer.subject, prior.transfer.cargo]);
    }
    if (!path) break;

    for (const s of path) {
      assert.ok(handleGuard(m, s, f, b.observation_ref, policy));
      const [x, y] = handlePoint(m.grid, s.after.actors[s.actor]);
      const action = { id: s.input, ...(s.selection ? { data: { x, y } } : {}) };
      report.commands.push(action);
      const n = report.commands.length;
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
  report.transferred = m.access.passage?.transfer?.cargo === prior.transfer.cargo;
  report.openings = m.access.passage?.proofs?.length;
  assert.ok(report.transferred && report.verified);
  assert.equal(report.openings, room.gates.length);
  results.push(report);
}
console.log(JSON.stringify(results, null, 2));

// Separate transfer experiments on rearranged rooms. No original game score.
import assert from 'node:assert/strict';
import {
  previous as prior,
  publicFrameHash,
  policy,
  handlePoint,
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  recordHandle,
} from '../rs11b/verify.mjs';
import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';

const results = [];
for (const [name, rotate, side, offset] of [
  ['adjacent', (x, y) => [11 - x, 11 - y], { N: 'S', E: 'W', S: 'N', W: 'E' }, 9],
]) {
  const room = structuredClone(levels[3]);
  if (name !== 'quarter') {
    room.targets[2].x += name === 'half' ? -1 : 1;
    room.actors[1].x++;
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
    level_epoch: 4,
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
      if (s.activation && m.access.carried) {
        const { tile } = await import('../../../../src/sic/handle-layers.ts');
        report.concealed = m.surfaces.flatMap((t) => {
          const v = tile(f, m.grid, t.at);
          return v.flatMap((x, i) =>
            t.pattern[i] === '1' && x !== t.mask[i] ? [{ site: t.at, i, from: t.mask[i], to: x }] : [],
          );
        });
        assert.ok(report.concealed.length);
        report.resumed = report.commands.length + 1;
        const missing = structuredClone(m);
        delete missing.access.tints;
        assert.ok(!handleGuard(missing, s, f, b.observation_ref, policy));
        const at = report.concealed[0].site;
        const [u, v] = handlePoint(m.grid, at);
        const bad = structuredClone(f);
        bad[v - 1][u] = (bad[v - 1][u] + 1) % 16;
        assert.ok(!handleGuard(m, s, bad, b.observation_ref, policy));
        const { readStation } = await import('../../../../src/sic/handle-layers.ts');
        const [proof] = readStation(
          m,
          s.before,
          f,
          m.surfaces.find((t) => t.at === at),
        ).evidence;
        assert.ok(proof && s.proofs.includes(proof));
        report.witness = proof;
        assert.ok(
          !handleGuard(
            m,
            { ...s, proofs: s.proofs.filter((x) => x !== proof) },
            f,
            b.observation_ref,
            policy,
          ),
        );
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
  const net = m.access.network;
  report.transferred = net.transfer.cargo === prior.transfer.cargo;
  report.returns = net.reviews.map((t) => t.unique);
  assert.ok(report.transferred && report.events.transport && report.events.firstPush);
  assert.ok(report.verified && report.resumed === 41);
  assert.ok(net.links.every((t) => t.proof));
  results.push(report);
}
console.log(JSON.stringify(results, null, 2));

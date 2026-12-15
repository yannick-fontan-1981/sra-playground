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
const results = [];
for (const [turns, offset] of [
  [1, 4],
  [2, 9],
  [3, 13],
]) {
  const g = new Game(levels.slice(6)),
    observe = async (f, i) => ({
      observation_ref: 'point/' + i + '/' + (await publicFrameHash(f)),
      level_epoch: 7,
      available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
    });
  const { x: ox, y: oy, cols, rows, pitch } = previous.grid;
  if (cols !== rows) throw new Error('expected square view');
  const frame = () => {
    let f = g.render().map((r) => r.map((x) => (x + offset) % 16));
    for (let k = 0; k < turns; k++) {
      const next = structuredClone(f);
      for (let x = 0; x < cols * pitch; x++)
        for (let y = 0; y < rows * pitch; y++) next[oy + x][ox + cols * pitch - 1 - y] = f[oy + y][ox + x];
      f = next;
    }
    return f;
  };
  let f = frame(),
    b = await observe(f, 0),
    m = startHandles(f, b, policy, structuredClone(previous));
  const report = { actions: [], turns, offset, credit: false };
  for (let i = 0; i < 80; i++) {
    const s = nextHandles(m, f, b, 80 - i, policy)?.[0];
    if (!s || !handleGuard(m, s, f, b.observation_ref, policy)) {
      report.stop = s ? 'guard' : 'plan';
      break;
    }
    const [x, y] = handlePoint(m.grid, s.after.actors[s.actor]);
    let u = x - ox,
      v = y - oy;
    for (let k = 0; k < turns; k++) [u, v] = [v, cols * pitch - 1 - u];
    const data = s.selection ? { x: ox + u, y: oy + v } : undefined;
    const cycle = ['ACTION1', 'ACTION4', 'ACTION2', 'ACTION3'];
    const packet = g.step(
      cycle.includes(s.input) ? cycle[(cycle.indexOf(s.input) + 4 - turns) % 4] : s.input,
      data,
    );
    const out = frame(),
      a = await observe(out, i + 1);
    const match = handleCheck(m, s, out, a.observation_ref, policy);
    report.actions.push(s.input.slice(-1));
    if (packet.levels_completed) {
      report.credit = true;
      break;
    }
    if (!match) {
      report.stop = 'unexpected';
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
  results.push({ ...report, steps: report.actions.length, actions: report.actions.join('') });
}
console.log(JSON.stringify(results, null, 2));

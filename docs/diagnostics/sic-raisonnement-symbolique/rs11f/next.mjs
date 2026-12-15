import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { m as prior, policy, obs } from './verify.mjs';
import {
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  recordHandle,
} from '../../../../src/sic/handle-study.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const game = new HDL3Game(LEVELS.slice(1));
const point = async (i, r) => obs('next/' + i + '/' + (await publicFrameHash(r)), 2);
let rows = game.render(),
  b = await point(0, rows),
  m = startHandles(rows, b, policy, structuredClone(prior));
const report = { start: m?.pose, steps: [] };
outer: for (let i = 0; i < 80; ) {
  const plan = m && nextHandles(m, rows, b, 80 - i, policy);
  if (!plan?.length) {
    report.stop = 'no-plan';
    break;
  }
  for (const s of plan) {
    if (!handleGuard(m, s, rows, b.observation_ref, policy)) {
      report.stop = 'guard';
      break outer;
    }
    const r = game.step(s.input),
      out = game.render(),
      a = await point(++i, out);
    const match = handleCheck(m, s, out, a.observation_ref, policy);
    const changed = out.flatMap((line, y) =>
      line.flatMap((v, x) => (v === rows[y][x] ? [] : [[x, y, rows[y][x], v]])),
    );
    report.steps.push({
      input: s.input,
      role: s.fit?.exposure.reason,
      match,
      transfer: s.fit?.reuse,
      changed: changed.length,
      ...(s.activation ? { pixels: changed } : {}),
    });
    if (r.levelsCompleted) {
      report.stop = 'boundary';
      break outer;
    }
    recordHandle(m, s, rows, out, b, a, policy);
    if (!match || m.suspended) {
      report.stop = m.suspended ? 'suspended' : 'unexpected';
      break outer;
    }
    rows = out;
    b = a;
  }
}
report.end = m?.pose;
console.log(JSON.stringify(report, null, 2));

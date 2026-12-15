import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
let g = new HDL3Game(LEVELS.slice(3)),
  f = g.render();
import { memory, policy } from './verify.mjs';
import {
  startHandles,
  nextHandles,
  handleCheck,
  recordHandle,
  handleGuard,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const obs = async (f, i) => ({
  observation_ref: 'obs/' + i + '/' + (await publicFrameHash(f)),
  level_epoch: 4,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
let b = await obs(f, 0),
  m = startHandles(f, b, policy, memory.HDL3);
let i = 0;
const events = [];
import assert from 'node:assert/strict';
outer: while (i < 80) {
  const path = nextHandles(m, f, b, 80 - i, policy);
  if (!path?.length) {
    events.push({ stop: 'no plan' });
    break;
  }
  for (const s of path) {
    if (!handleGuard(m, s, f, b.observation_ref, policy)) {
      events.push({ guard: i + 1 });
      break outer;
    }
    const [x, y] = handlePoint(m.grid, s.after.actors[s.actor]);
    const r = g.step(s.input, s.selection ? { x, y } : {}),
      out = g.render(),
      a = await obs(out, ++i);
    const ok = handleCheck(m, s, out, a.observation_ref, policy);
    events.push({
      i,
      action: s.input,
      expect: s.fit?.exposure.reason ?? (s.orientation ? 'turn' : null),
      observed: r.event.kind,
      reason: r.event.reason,
      matched: ok,
    });
    if (r.levelsCompleted) {
      events.push({ won: true });
      break outer;
    }
    recordHandle(m, s, f, out, b, a, policy);
    if (m.suspended || !ok) {
      break outer;
    }
    b = a;
    f = out;
  }
}
assert.equal(events.at(-1).matched, false);
console.log(JSON.stringify(events, null, 2));

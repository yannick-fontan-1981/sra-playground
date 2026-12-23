import { start, step, progress, digest, comparable } from './an469-native.mjs';
import { ColdPolicy } from '../../../../../src/gsa/cold-analogy.mjs';
import { response } from '../../../../../src/gsa/causal-sensor.mjs';
import { measure, locate } from '../../../../../src/gsa/functional-effects.mjs';
import assert from 'node:assert/strict';
// Share only completed prefixes. A new trial always starts at the native root.
export function copyAgent(shared) {
  const a = new ColdPolicy(shared.commands);
  Object.assign(a.model, structuredClone(shared.model));
  a.memory = shared.memory.slice();
  return a;
}
export async function world(code, series, level = 1, entry) {
  const s = await start(code, level, series, entry);
  const states = new Map();
  async function trial(agent, prefix = [], p = null, trace = false, control = null) {
    const events = [],
      path = [];
    let b = s.b,
      d,
      previous = null,
      abort = false;
    for (let t = 0; t < 8; t++) {
      const state = digest(b),
        frame = b.frame;
      const legal = s.commands.flatMap((c, i) => (b.availableActionIds.includes(c.id) ? [i] : []));
      if (!legal.length) break;
      const instruction = control && !abort ? control(events, frame) : null;
      const want = abort ? undefined : (instruction?.i ?? prefix[t]);
      if (want != null && !legal.includes(want)) abort = true;
      const decision = agent.decide(frame, state, legal, path, events, want);
      const { i, baseline } = decision,
        c = s.commands[i];
      const role = p?.predictions[t - p.j - 1]?.role;
      const prediction = role ? locate(previous, frame, role) : null;
      assert.ok(legal.includes(i));
      if (!d) {
        const launch = await s.run(c);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, c);
      const after = digest(b),
        pass = progress(s.b, b),
        valid = comparable(s.b, b);
      const key = path.concat(i).join('/');
      if (states.has(key)) assert.equal(states.get(key), after);
      states.set(key, after);
      const observing = trace || (p && t >= p.j && t <= p.j + 2);
      const m = valid && observing ? measure(previous, frame, b.frame) : null;
      const effect = valid ? (m ? { n: m.n, bits: m.bits.slice(0, -4) } : response(frame, b.frame)) : null;
      const e = {
        i,
        state,
        after,
        pass,
        effect,
        baseline,
        forced: want === i,
        ...(instruction ? { instruction } : {}),
        status: [b.level, b.levelsCompleted, b.state],
        ...(observing ? { measure: m, prediction } : {}),
      };
      events.push(e);
      if (!valid || pass) break;
      agent.observe(decision, b.frame, path, e);
      path.push(i);
      previous = frame;
    }
    return { events, pass: events.some((e) => e.pass), abort };
  }
  return { ...s, trial };
}

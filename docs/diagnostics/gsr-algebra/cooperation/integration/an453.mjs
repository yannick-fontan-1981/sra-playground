import { packet, measure, tracked, roles } from './an396-measure.mjs';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { diff, add } from '../../../../../src/gsa/observable-properties.mjs';
import { eventClock, selected } from '../../../../../src/gsa/event-windows.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const span = read('AN445.json').budget.temporalSearch;
const records = [];
for await (const g of replays()) {
  const prior = read('AN441-clock.json').records.filter((e) => e.code === g.code);
  if (!prior.length) continue;
  const examples = unpack('AN426').find((t) => t.code === g.code).trials;
  for (const [context, { ref, rules }] of prior.entries()) {
    const role = roles(g.packets[ref][0], g.packets[ref + 1][0]);
    const test = g.effects[ref][1];
    // Try to recreate the observed return using the control that last
    // entered this scene. No coordinates or command names in the generator.
    for (const ex of examples.filter((t) => t.same && t.context === context)) {
      const cmds = g.effects
        .slice(0, ref - span)
        .map((e) => e[1])
        .concat(ex.commands);
      const entry = ex.events.findLastIndex((e, i) => i > 0 && e.scene !== ex.events[i - 1].scene);
      if (entry < 0) continue;
      const back = ex.commands[entry];
      const game = createGameDispatcher(loadLegacy);
      let b = await game.dispatch({ type: 'load', code: g.code, level: 1 });
      const act = async (c) => {
        if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) return false;
        b = await game.dispatch({ type: 'action', actionId: c.id, data: c.data });
        return true;
      };
      for (const c of cmds) assert.ok(await act(c));
      assert.equal(hash(packet(b)), hash(g.packets[ref]));
      const trace = { sig: ex.sig, context, ref, steps: [] };
      records.push(trace);
      const history = ex.events.filter((e, i) => !i || e.scene !== ex.events[i - 1].scene);
      const states = rules.map((r) => eventClock(r, history));
      const scene = hash(b.frame);
      async function advance(c) {
        const before = b.frame;
        if (!(await act(c))) return false;
        if (hash(before) === hash(b.frame)) return false;
        const v = measure(before, b.frame);
        if (!v) return false;
        const event = { point: !!c.data, v, scene: hash(packet(b)) };
        history.push(event);
        if (history.length > span) history.shift();
        for (const [i, r] of rules.entries())
          if (selected(r.filter, event))
            states[i] = r.mode === 'inverse' ? diff(states[i], v) : add(states[i], v);
        return true;
      }
      for (let cycle = 0; cycle <= Math.floor(span / 2); cycle++) {
        if (hash(b.frame) !== scene || g.packets[ref][2] !== b.level) {
          trace.lost = 'scene';
          break;
        }
        const before = b.frame,
          window = rules.map((r) => eventClock(r, history)),
          persistent = states.slice();
        const full = hash(packet(b)) === hash(g.packets[ref]);
        if (!(await advance(test))) {
          trace.lost = 'measurement';
          break;
        }
        const tracks = new Map(tracked(before, b.frame)),
          anchor = tracks.get(role.anchor),
          subject = tracks.get(role.subject);
        if (!anchor || !subject || anchor.step.some(Boolean)) {
          trace.lost = 'identity';
          break;
        }
        const actual = diff(subject.step, anchor.step);
        trace.steps.push({ cycle, window, persistent, actual, full });
        if (cycle === Math.floor(span / 2)) break;
        if (!(await advance(back))) {
          trace.lost = 'return';
          break;
        }
      }
    }
  }
}
const all = records.flatMap((r) => r.steps),
  last = all.filter((t) => t.cycle === span / 2);
const stats = {
  controls: records.length,
  repeated: all.length - records.length,
  full: last.filter((t) => t.full).length,
  terminal: last.length,
  different: last.filter((t) => !equal(...t.window)).length,
  hits: ['window', 'persistent'].map((k) =>
    [0, 1].map((i) => last.filter((t) => equal(t[k][i], t.actual)).length),
  ),
  distinct: new Set(last.map((t) => String(t.actual))).size,
};
publish('AN453.json', { stats, records });
console.log(JSON.stringify(stats));

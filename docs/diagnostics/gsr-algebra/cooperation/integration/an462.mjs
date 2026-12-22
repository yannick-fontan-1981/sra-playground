import { packet, tracked, roles } from './an396-measure.mjs';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { diff, moves } from '../../../../../src/gsa/observable-properties.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import {
  ReferenceState,
  inventReference,
  projectReference,
} from '../../../../../src/gsa/reference-state.mjs';
import assert from 'node:assert/strict';
const span = read('AN457.json').budget.temporalSearch;
const extended = process.argv.includes('--extended');
const train = extended ? read('AN462.json').records : [];
const controls = new Map(train.filter((t) => !t.sequence.length).map((t) => [t.sig, t.actual]));
const samples = train
  .filter((t) => t.sequence.length === 1 && t.actual)
  .map((t) => ({ initial: controls.get(t.sig), offset: t.forecast.offset, actual: t.actual }));
const learned = extended ? inventReference(samples) : null;
if (extended) assert.ok(learned.exact.length);
const records = [];
for await (const g of replays()) {
  const prior = read('AN441-clock.json').records.filter((e) => e.code === g.code);
  if (!prior.length) continue;
  const examples = unpack('AN426').find((t) => t.code === g.code).trials;
  for (const [context, { ref, rules }] of prior.entries()) {
    const role = roles(g.packets[ref][0], g.packets[ref + 1][0]);
    const test = g.effects[ref][1];
    // Sample the known histories by their prediction, not by the measured
    // effect of an intervention. Never learn parameters on these new trials.
    const histories = new Map();
    for (const ex of examples.filter((t) => t.same && t.context === context)) {
      const initial = new ReferenceState(rules, ex.events).predict();
      if (extended && controls.has(ex.sig)) continue;
      const group = extended ? ex.sig : JSON.stringify(initial.sum);
      if (!histories.has(group)) histories.set(group, ex);
    }
    for (const ex of histories.values()) {
      const cmds = g.effects
        .slice(0, ref - span)
        .map((e) => e[1])
        .concat(ex.commands);
      const alphabet = g.packets[ref][5].filter((id) => id >= 1 && id <= 5);
      const schedules = extended
        ? Array.from({ length: 4 }, (_, i) =>
            Array.from(
              { length: i + 3 },
              (_, j) => alphabet[parseInt(hash(['AN462b', ex.sig, i, j]).slice(0, 6), 16) % alphabet.length],
            ),
          )
        : [[], ...alphabet.map((id) => [id]), ...alphabet.flatMap((id) => alphabet.map((j) => [id, j]))];
      for (const sequence of schedules) {
        const game = createGameDispatcher(loadLegacy);
        let b = await game.dispatch({ type: 'load', code: g.code, level: 1 });
        async function act(c) {
          if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) return false;
          b = await game.dispatch({ type: 'action', actionId: c.id, data: c.data });
          return true;
        }
        for (const c of cmds) assert.ok(await act(c));
        assert.equal(hash(packet(b)), hash(g.packets[ref]));
        const state = new ReferenceState(rules, ex.events);
        const t = { context, ref, sig: ex.sig, sequence };
        records.push(t);
        for (const id of sequence) {
          const before = b.frame;
          if (!(await act({ id }))) {
            t.lost = 'edit';
            break;
          }
          const parts = new Map(tracked(before, b.frame));
          state.observe({
            point: false,
            subject: parts.get(role.subject)?.step,
            anchor: parts.get(role.anchor)?.step,
          });
        }
        if (t.lost) continue;
        const before = b.frame;
        t.forecast = state.predict();
        if (extended && state.known)
          t.forecast.learned = projectReference(learned.exact[0], state.start, state.offset);
        t.same = hash(packet(b)) === hash(g.packets[ref]);
        t.scene = hash(before);
        if (!(await act(test))) {
          t.lost = 'test';
          continue;
        }
        const parts = new Map(tracked(before, b.frame));
        const subject = parts.get(role.subject),
          anchor = parts.get(role.anchor);
        if (!subject || !anchor || t.forecast.status === 'unbound' || b.level !== g.packets[ref][2]) {
          t.lost = 'binding';
          continue;
        }
        t.actual = diff(subject.step, anchor.step);
        if (!sequence.length) assert.ok(equal(t.actual, ex.actual));
      }
    }
  }
}
const eligible = records.filter((t) => t.actual && t.sequence.length);
const changed = eligible.filter((t) => t.forecast.status === 'divergence');
function score(rows) {
  return {
    n: rows.length,
    distinct: new Set(rows.map((t) => t.scene)).size,
    mobile: rows.filter((t) => moves(t.actual)).length,
    hits: Object.fromEntries(
      ['sum', 'inverse', 'fixedTarget', 'movingTarget', ...(extended ? ['learned'] : [])].map((k) => [
        k,
        rows.filter((t) => equal(t.actual, t.forecast[k])).length,
      ]),
    ),
  };
}
const stats = {
  controls: records.filter((t) => !t.sequence.length && t.actual).length,
  attempts: records.length,
  eligible: score(eligible),
  changed: score(changed),
  unchanged: score(eligible.filter((t) => t.same)),
};
publish(extended ? 'AN462-extended.json' : 'AN462.json', {
  stats,
  records,
  ...(extended ? { learned } : {}),
});
console.log(JSON.stringify(stats.eligible), JSON.stringify(stats.changed));
console.log(stats.attempts, stats.controls, stats.unchanged.n);

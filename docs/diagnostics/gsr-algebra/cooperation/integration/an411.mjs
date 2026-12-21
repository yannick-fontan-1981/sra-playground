import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import {
  windows,
  forecastWindow,
  returnEstimate,
  participation,
  update,
} from '../../../../../src/gsa/event-windows.mjs';
import { moves } from '../../../../../src/gsa/observable-properties.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const results = [],
  traces = [];
for (const { code, trials } of unpack('AN406')) {
  const test = trials.filter((t) => ['test', 'probe', 'shift'].includes(t.kind)),
    held = new Set(test.map((t) => t.sig));
  const source = trials.filter((t) => !held.has(t.sig) && t.events.length === t.commands.length);
  const examples = source.filter((t) => t.actual).map(({ events, actual }) => ({ events, actual }));
  const scenes = new Set(source.filter((t) => t.same).map((t) => t.events.at(-1).scene));
  const list = windows(examples),
    winner = list[0],
    ties = list.filter((t) => t.correct === winner.correct && t.valid === winner.valid);
  const contrasts = source
    .filter((t) => t.kind === 'single' && t.actual)
    .map((t) => ({
      lag: t.edits[0],
      changed: !equal(t.actual, source.find((b) => b.context === t.context && b.kind === 'original').actual),
    }));
  const influential = [...new Set(contrasts.filter((c) => c.changed).map((c) => c.lag))];
  const horizon = Math.max(...influential);
  assert.ok(horizon > 0);
  const rows = [];
  for (const { commands, events, kind, sig, actual, same, duplicate, edits } of test) {
    const start = Math.min(commands.length - horizon, commands.length - Math.max(0, ...edits));
    const early = returnEstimate(source, events[start - 1]?.scene, commands.slice(start));
    const predictions = [];
    let state = { phase: 'idle', values: [] };
    for (const [i, e] of events.entries()) {
      const p = participation(source, commands[i], events[i - 1]?.scene);
      const predicted = update(state, { point: !!commands[i].data, v: [0, 0] }, winner).phase;
      state = update(state, e, winner);
      if (i >= start)
        predictions.push({ p, predicted, phase: state.phase, observed: e.v ? !!moves(e.v) : null });
    }
    const gate = events.length === commands.length && scenes.has(events.at(-1).scene);
    const proposal = gate ? forecastWindow(winner, events) : null;
    const votes = new Set(ties.map((t) => JSON.stringify(forecastWindow(t, events))));
    rows.push({
      sig,
      kind,
      early,
      gate,
      proposal,
      votes: votes.size,
      actual,
      same: !!same,
      duplicate,
      exact: !!(proposal && actual && equal(proposal, actual)),
      predictions,
    });
  }
  function score(a) {
    const ticks = a.flatMap((t) => t.predictions),
      known = ticks.filter((t) => t.observed != null);
    const rate = source.filter((t) => t.same).length / source.length;
    return {
      n: a.length,
      duplicates: a.filter((t) => t.duplicate).length,
      return: a.filter((t) => t.same).length,
      early: a.filter((t) => t.early >= 0.5 === t.same).length,
      brier: a.reduce((s, t) => s + (t.early - Number(t.same)) ** 2, 0) / a.length,
      constant: a.reduce((s, t) => s + (rate - Number(t.same)) ** 2, 0) / a.length,
      gate: a.filter((t) => t.same === t.gate).length,
      scored: a.filter((t) => t.proposal && t.actual).length,
      exact: a.filter((t) => t.exact).length,
      ambiguous: a.filter((t) => t.gate && t.votes > 1).length,
      ticks: ticks.length,
      readable: known.length,
      participation: known.filter((t) => t.p >= 0.5 === t.observed).length,
      phase: ticks.filter((t) => t.predicted === t.phase).length,
    };
  }
  const stats = Object.fromEntries(
    ['test', 'probe', 'shift'].map((k) => [k, score(rows.filter((r) => r.kind === k))]),
  );
  traces.push({ code, rows });
  results.push({
    code,
    examples: examples.length,
    contrasts,
    influential,
    winner,
    ties,
    alternatives: Object.fromEntries(
      ['sum', 'last', 'first', 'constant', 'inverse', 'common'].map((k) => [
        k,
        list.find((t) => t.mode === k || t.filter === k),
      ]),
    ),
    stats,
  });
  console.log(
    winner.filter,
    winner.mode,
    winner.span,
    winner.correct,
    examples.length,
    ties.length,
    influential,
  );
  for (const k of Object.keys(stats)) console.log(k, JSON.stringify(stats[k]));
}
const digest = store('AN411', traces);
publish('AN411.json', { digest, results });

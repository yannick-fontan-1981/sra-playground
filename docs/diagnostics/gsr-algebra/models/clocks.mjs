// The generator is a private evaluator. The observer receives only dated
// control features and a single bit, never the clock, guard or phase.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { controls } from '../universe-01/universe.mjs';
import { periodicHistories } from '../../../../src/sic/inner-voice-histories.ts';
import {
  advanceClock,
  inferClocks,
  predictPulse,
  planPulse,
  observePulse,
} from '../../../../src/sic/algebra/event-clocks.ts';
import { readChoices } from '../../../../src/sic/conditional-choice.ts';
import { createSignalBackend } from '../../../../src/games/signal/backend.ts';
import { toV6PublicObservation } from '../../../../src/runtime/v6-agent-protocol.ts';
const replication = Number(process.argv[4] ?? 0);
assert.ok(Number.isSafeInteger(replication) && replication >= 0);
const deck = (seed) =>
  controls(replication ? replication + '/' + seed : seed).map((c, i) => ({
    input: seed + '-' + i,
    features: c.features,
  }));
const attributes = Object.keys(deck('schema')[0].features);
const rules = [{}];
for (const [i, key] of attributes.entries())
  for (const value of [0, 1]) {
    rules.push({ [key]: value });
    for (const other of attributes.slice(0, i))
      for (const v of [0, 1]) rules.push({ [key]: value, [other]: v });
  }
const bag = () => ({ total: 0, correct: 0, unknown: 0, positives: 0, hits: 0, falsePositives: 0 });
function measure(b, forecast, pulse) {
  b.total++;
  b.correct += Number(forecast === pulse);
  b.unknown += Number(forecast === undefined);
  if (pulse) {
    b.positives++;
    b.hits += Number(forecast === true);
  } else if (forecast === true) b.falsePositives++;
}
const featureKey = (x) => JSON.stringify(Object.entries(x).sort());
const outcomes = {};
const budget = Number(process.argv[3] ?? 6);
assert.ok(Number.isInteger(budget) && budget >= 1 && budget <= 12);
const ambiguous = [];
for (const [index, rule] of rules.entries())
  for (let period = 2; period <= 6; period++) {
    const width = Object.keys(rule).length;
    const row = (outcomes[width] ??= {
      worlds: 0,
      exact: 0,
      ambiguous: 0,
      resolved: 0,
      queries: 0,
      planned: 0,
      confirmed: 0,
      global: bag(),
      visible: bag(),
      gated: bag(),
      masked: bag(),
      afterExperiment: bag(),
    });
    row.worlds++;
    let phase = (index + period + 1 + replication) % period;
    const apply = (c) => {
      if (!Object.entries(rule).every(([k, v]) => c.features[k] === v)) return false;
      phase = (phase + 1) % period;
      return phase === 0;
    };
    const scope = 'lab',
      basis = Array.from({ length: 6 }, (_, i) => deck('calibration-' + i)).flat();
    const history = basis.map((c, i) => {
      const measured = apply(c);
      return {
        ...c,
        scope,
        source: 's' + i,
        after: 's' + (i + 1),
        pulse: [19, 53, 64].includes(i) ? null : measured,
      };
    });
    const visible = new Map();
    for (const t of history) {
      if (t.pulse === null) continue;
      const k = featureKey(t.features);
      const count = visible.get(k) ?? [0, 0];
      count[Number(t.pulse)]++;
      visible.set(k, count);
    }
    const clocks = periodicHistories(
      history.map((t) => t.pulse),
      12,
    );
    const fit = inferClocks(history);
    if (
      fit?.models.length === 1 &&
      featureKey(fit.models[0].when) === featureKey(rule) &&
      fit.models[0].cycle.length === period
    )
      row.exact++;
    let models = fit?.models ?? [];
    const initialPhase = phase;
    if (models.length > 1) row.ambiguous++;
    // Freeze the fit. The 48 later outcomes are never used to pick a law.
    const challenge = Array.from({ length: 3 }, (_, i) => deck('transfer-' + i)).flat();
    for (const [i, c] of challenge.entries()) {
      const answers = models.map((m) => advanceClock(m, c.features));
      const prediction =
        answers.length && answers.every((t) => t?.pulse === answers[0]?.pulse)
          ? answers[0]?.pulse
          : undefined;
      const blind = clocks.length === 1 ? clocks[0][(history.length + i) % clocks[0].length] : undefined;
      const counts = visible.get(featureKey(c.features));
      const actual = apply(c);
      measure(row.global, blind, actual);
      measure(row.visible, counts ? counts[1] > counts[0] : undefined, actual);
      measure(row.gated, prediction, actual);
      models = models.map((m, j) => ({ ...m, phase: answers[j].phase }));
    }
    // Compare to a second run from the same calibrated prefix. Only this
    // evaluator rewinds the synthetic environment, never the observer.
    phase = initialPhase;
    if (!fit?.models.length) continue;
    let live = fit,
      masked = fit;
    const decisions = [];
    const commands = deck('reordered');
    for (let i = 0; i < budget && live.models.length > 1; i++) {
      const tree = planPulse(live, commands, 'identify', budget - i);
      if (tree?.status !== 'plan') {
        decisions.push({ status: tree?.status });
        break;
      }
      const op = commands.find((c) => c.input === tree.choice.input);
      const pulse = apply(op);
      row.queries++;
      const unobserved = observePulse(masked, op, {
        ...op,
        source: masked.source,
        after: 'probe-' + i,
        scope,
        pulse: null,
      });
      assert.equal(unobserved.status, 'updated');
      masked = unobserved.fit;
      const response = observePulse(live, op, {
        ...op,
        source: live.source,
        after: 'probe-' + i,
        scope,
        pulse,
      });
      if (response?.status !== 'updated') break;
      live = response.fit;
      decisions.push({
        input: op.input,
        contrast: tree.choice.forecasts.contrast,
        pulse,
        survivors: live.models.length,
      });
      if (live.models.length === 1) row.resolved++;
    }
    // Predict another 48 returns without using any of them to choose the
    // next law. Reconstruct the receipts only after completing the blind run.
    if (fit.models.length > 1) ambiguous.push({ index, period, alternatives: fit.models.length, decisions });
    const sealed = [];
    let locked = live.models;
    for (const [i, c] of challenge.entries()) {
      const answers = locked.map((m) => advanceClock(m, c.features));
      const prediction = answers.every((t) => t?.pulse === answers[0]?.pulse) ? answers[0]?.pulse : undefined;
      const actual = apply(c);
      measure(row.afterExperiment, prediction, actual);
      const counter = masked.models.map((m) => advanceClock(m, c.features));
      const blind = counter.every((t) => t?.pulse === counter[0]?.pulse) ? counter[0]?.pulse : undefined;
      measure(row.masked, blind, actual);
      masked = { ...masked, models: masked.models.map((m, j) => ({ ...m, phase: counter[j].phase })) };
      locked = locked.map((m, j) => ({ ...m, phase: answers[j].phase }));
      sealed.push({
        ...c,
        scope,
        source: sealed.at(-1)?.after ?? live.source,
        after: 'transfer-' + i,
        pulse: actual,
      });
    }
    for (const event of sealed) {
      const response = observePulse(live, event, event);
      assert.equal(response.status, 'updated');
      live = response.fit;
    }
    // Finally request a pulse in a bounded number of commands.
    for (let i = 0; i < 6; i++) {
      const tree = planPulse(live, commands, 'pulse', 6 - i);
      if (tree?.status !== 'plan') break;
      if (!i) row.planned++;
      const op = commands.find((c) => c.input === tree.choice.input);
      const pulse = apply(op);
      const response = observePulse(live, op, {
        ...op,
        source: live.source,
        after: 'test-' + (i + 1),
        scope,
        pulse,
      });
      if (response?.status !== 'updated') break;
      if (pulse) {
        row.confirmed++;
        break;
      }
      live = response.fit;
    }
  }

// Native observation control. Mask the displayed energy except for a
// return-to-initial-level bit. These local public interactions bypass SIC.
async function observedEnergy() {
  const code = 'RLAI',
    room = createSignalBackend(code);
  let p = await room.dispatch({ type: 'load', code });
  const start = readChoices(toV6PublicObservation(p).frame).energy;
  const events = [];
  for (let i = 0; i < 32; i++) {
    const index = Math.floor(i / 2) % 4;
    const scene = readChoices(toV6PublicObservation(p, i).frame);
    if (!scene?.offers[index] || p.levelsCompleted || p.state !== 'NOT_FINISHED') break;
    const [x, y] = scene.offers[index].box;
    p = await room.dispatch({ type: 'action', actionId: 6, data: { x, y } });
    const next = readChoices(toV6PublicObservation(p, i + 1).frame);
    if (!next || p.levelsCompleted || p.state !== 'NOT_FINISHED') break;
    events.push({
      source: 's' + i,
      after: 's' + (i + 1),
      input: String(index),
      scope: code,
      features: { index },
      pulse: next.energy === start,
    });
  }
  const train = events.slice(0, 8);
  let fit = inferClocks(train);
  const old = periodicHistories(
    train.map((e) => e.pulse),
    12,
  );
  let correct = 0,
    global = 0;
  for (const [i, e] of events.slice(8).entries()) {
    const p = fit && predictPulse(fit, e);
    if (p?.partitions.length === 1 && p.partitions[0].outcome === (e.pulse ? 'pulse' : 'quiet')) correct++;
    if (old.length === 1 && old[0][(8 + i) % old[0].length] === e.pulse) global++;
    const receipt = fit && observePulse(fit, e, e);
    fit = receipt?.status === 'updated' ? receipt.fit : null;
  }
  return {
    code,
    level: 1,
    training: train.length,
    heldOut: events.slice(8).length,
    correct,
    global,
    credits: p.levelsCompleted,
  };
}
const report = {
  budget,
  ambiguous,
  outcomes,
  ...(replication ? { replication } : { native: await observedEnergy() }),
};
assert.equal(rules.length, 33);
console.log(report.native);
for (const [k, x] of Object.entries(outcomes))
  console.log(
    k,
    x.worlds,
    x.exact,
    x.confirmed,
    x.gated.total,
    x.gated.correct,
    x.gated.unknown,
    x.global.correct,
    x.visible.correct,
    x.ambiguous,
    x.queries,
    x.resolved,
    x.afterExperiment.correct,
    x.masked.correct,
  );
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(report, null, 2) + '\n');

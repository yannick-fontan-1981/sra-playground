import { decideEvent } from './phase-gate.mjs';

// Plan a single activation. Every preceding step must preserve the
// initial public observation. A legal delay need not be a neutral action.
export function timingPlans(model, before, history, probe, horizon = 3) {
  if (!Number.isInteger(horizon) || horizon < 1 || ![0, 1].includes(probe)) throw Error('schedule');
  const plans = {};
  for (const arm of ['public', 'old', 'gated', 'shifted']) {
    const seq = history.slice();
    for (let delay = 0; delay < horizon; delay++) {
      const activate = decideEvent(model, seq, { u: probe, before })[arm];
      if (activate) {
        plans[arm] = delay;
        break;
      }
      if (decideEvent(model, seq, { u: 1 - probe, before })[arm]) break;
      seq.push(1 - probe);
    }
    // If no opportunity is supported, match the immediate baseline.
    plans[arm] ??= 0;
  }
  return plans;
}
export function objectiveTable(trials) {
  const labels = new Map();
  for (const { events } of trials)
    for (const { before, u, after } of events) {
      const key = before + '/' + u;
      if (!labels.has(key)) labels.set(key, new Set());
      labels.get(key).add(after);
    }
  return (before, u) => {
    const outcomes = labels.get(before + '/' + u);
    if (outcomes?.size !== 2 || !outcomes.has(before)) return null;
    return [...outcomes].find((s) => s !== before);
  };
}

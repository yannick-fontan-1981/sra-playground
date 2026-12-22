import { session, choose } from './live.mjs';
import { selectTrial } from './motion-inquiry.mjs';
const add = (p, d) => p.map((v, i) => v + d[i]);
const same = (a, b) => a.every((v, i) => v === b[i]);
const zero = [0, 0];
// Simulate two steps under mutually incompatible laws. A conditional reading
// is useful only when at least two proposed outcomes actually differ.
export function imagine(plan) {
  const [da, db] = plan.perturbDelta;
  if (!da || !db) return;
  const a = add(plan.a, da),
    b = add(plan.b, db),
    drive = plan.driveDelta;
  return {
    contact: [a, b],
    moved: add(a, drive),
    follow: add(b, drive),
    stay: b,
    common: plan.own ? add(b, plan.own) : null,
    frame: add(plan.witness, drive),
    fixed: plan.witness,
    split: !same(da, db),
    retained: !same(drive, zero),
  };
}
// The laboratory can restart the same prefix. During play this option may not be available.
export function experimentChoice(plans, { budget = 2, recover = false, ablate } = {}) {
  const run = session(ablate !== 'E5-14');
  const read = plans.map(imagine);
  const proposals = plans.map((p, i) => {
    const r = read[i],
      evidence = r?.split && r.retained;
    const needs = ['measured', 'steps', 'return', 'control'];
    const have = [
      ...(r ? ['measured'] : []),
      ...(budget >= 2 ? ['steps'] : []),
      ...(recover ? ['return'] : []),
      ...(p.own && same(p.own, p.driveDelta) ? ['control'] : []),
    ];
    return {
      id: 'p' + i,
      effect: evidence || ablate === 'R01' ? 'advance' : 'miss',
      needs: ablate === 'U03' ? [] : needs,
      have,
      for: ['relative motion', ...(p.contained ? ['enclosure'] : [])],
      against: [],
      cost: 2,
    };
  });
  const pick = proposals.length ? choose(run, 'motion', proposals) : null;
  const i = proposals.indexOf(pick);
  const reason = !plans.length
    ? 'no candidate'
    : !read.some(Boolean)
      ? 'missing response'
      : !read.some((r) => r?.split)
        ? 'no predicted separation'
        : budget < 2
          ? 'budget'
          : !recover
            ? 'return unverified'
            : 'control unverified';
  return {
    choice: i < 0 ? null : plans[i],
    simulation: i < 0 ? null : read[i],
    reason: i < 0 ? reason : 'contrast',
    calls: run.receipt().calls,
  };
}
export function investigate(tree, forecast, command, available, options) {
  const plans = selectTrial(tree, forecast, command, available, true);
  // Keep at most one best-supported question for each command, bounded in cost.
  const shortlist = [
    ...new Map(plans.sort((a, b) => a.score - b.score).map((p) => [JSON.stringify(p.perturb), p])).values(),
  ].slice(-6);
  return { shortlist, decision: experimentChoice(shortlist, options) };
}
export function diagnose(trial) {
  if (!trial) return 'no accessible test';
  if (trial.state !== 'visible') return trial.state;
  if (!trial.separate) return 'separation failed';
  if (!trial.travel) return 'driver stopped';
  return trial.follow ? 'followed' : 'diverged';
}

import { agrees } from './cold-analogy.mjs';
// A real interruption, not a timeout. Generate the shortest local test
// that breaks a repeated run, then resume one step. No game identifiers.
export function repairFailure(tests) {
  if (tests.length < 2 || tests.some((r) => r.pass)) return [];
  const initial = tests.map((r) => r.events[0]);
  for (const r of tests) {
    const last = r.events.at(-1);
    if (last.effect || last.status[2] === 'NOT_FINISHED') continue;
    const path = r.events.map((e) => e.i);
    let k = path.length - 1;
    while (k > 0 && path[k - 1] === last.i) k--;
    if (path.length - k < 2 || k + 3 > 8) continue;
    const other = initial.find((e) => e.i !== last.i && e.effect?.n);
    if (other) return [...path.slice(0, k + 1), other.i, last.i];
  }
  return [];
}
export function naturalRoute(plan, prediction, repair, arm, tests) {
  if (arm === 'repair' || (arm === 'guarded' && repair.length)) return repair;
  if (!plan || arm === 'local') return [];
  if (arm === 'direct') return plan.seq;
  if (arm === 'reversed') return prediction.verdict === 'opposed' ? plan.seq : [];
  if (prediction.verdict !== 'supported') return [];
  if (
    arm === 'guarded' &&
    (!agrees(plan.expected[0], tests[0].events[0].effect) ||
      !agrees(plan.contrast, tests[1].events[0].effect))
  )
    return [];
  return plan.seq;
}

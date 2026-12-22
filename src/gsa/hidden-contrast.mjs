import { windows, forecastWindow } from './event-windows.mjs';
import { equal } from './learn-motion.mjs';
// For an identical public observation and action, a contradictory pair
// invalidates direct copying. Preserve the entire consistent version space.
export function splitContext(samples, horizon = 32) {
  if (!samples.length) throw Error('no observations');
  const first = samples[0],
    conflict = samples.find((r) => !equal(first.actual, r.actual));
  if (samples.some((r) => r.scene !== first.scene || r.action !== first.action))
    throw Error('different public inputs');
  const rules = conflict ? windows(samples, horizon).filter((r) => r.correct === samples.length) : [];
  return {
    scene: first.scene,
    action: first.action,
    copy: conflict ? null : first.actual,
    contradiction: conflict ? [first.ref, conflict.ref] : null,
    rules,
  };
}
export function recallContext(model, x) {
  if ('actual' in x) throw Error('future');
  if (x.scene !== model.scene || x.action !== model.action) return { status: 'unbound' };
  if (model.copy) return { status: 'copy', v: model.copy };
  const votes = model.rules.map((r) => forecastWindow(r, x.events));
  if (!votes.length || votes.some((v) => !v || !equal(v, votes[0]))) return { status: 'suspended' };
  return { status: 'resolved', v: votes[0] };
}

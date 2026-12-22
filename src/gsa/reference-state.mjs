import { add, diff } from './observable-properties.mjs';
import { equal } from './learn-motion.mjs';
import { eventClock, selected } from './event-windows.mjs';
// Carry state across a changed scene only while two publicly bound roles
// remain identifiable. The second frame of reference follows the subject.
export class ReferenceState {
  constructor(rules, events) {
    this.rules = rules;
    this.values = rules.map((r) => eventClock(r, events));
    this.start = this.values[0];
    this.offset = [0, 0];
    this.known = this.values.every(Boolean);
  }
  observe({ subject, anchor, point }) {
    if (!subject || !anchor) {
      this.known = false;
      return;
    }
    if (!this.known) return;
    const shift = diff(subject, anchor);
    this.offset = add(this.offset, shift);
    this.values = this.rules.map((r, i) =>
      !selected(r.filter, { point })
        ? this.values[i]
        : r.mode === 'inverse'
          ? diff(this.values[i], shift)
          : add(this.values[i], shift),
    );
  }
  predict() {
    if (!this.known) return { status: 'unbound' };
    const [sum, inverse] = this.values;
    return {
      status: equal(sum, inverse) ? 'agreement' : 'divergence',
      sum,
      inverse,
      offset: this.offset,
      fixedTarget: diff(this.start, this.offset),
      movingTarget: add(inverse, this.offset),
    };
  }
}
import { generate, vector, complexity } from './vector-laws.mjs';
export function projectReference(rule, initial, offset) {
  if (!initial || !offset) return null;
  return vector(rule, { vectors: { response: initial, drift: offset } });
}
// Only the unperturbed response and the observed relative displacement
// are permitted. The target itself is never supplied as a parameter.
export function inventReference(samples) {
  const { programs, interrupted } = generate();
  if (interrupted || !samples.length) throw Error('unresolved');
  const legal = (p) =>
    typeof p === 'string'
      ? ['response', 'drift', 'stop'].includes(p)
      : !['bound', 'bounce'].includes(p[0]) && p.slice(1).every(legal);
  const candidates = programs.filter(legal);
  const exact = candidates.filter((p) =>
    samples.every((s) => equal(projectReference(p, s.initial, s.offset), s.actual)),
  );
  return { tested: candidates.length, exact: exact.sort((a, b) => complexity(a) - complexity(b)) };
}

import { generate, vector, complexity } from './vector-laws.mjs';
import { add } from './observable-properties.mjs';
import { equal } from './learn-motion.mjs';
// Synthesize an update to a hidden vector. The previous hidden state and
// current observed change are the only two vector inputs.
export function advance(law, events) {
  let state = [0, 0];
  for (const event of events) {
    if (!event) return null;
    state = vector(law.transition, { vectors: { response: state, drift: event } });
    if (!state) return null;
  }
  return add(law.intercept, state);
}
export function induceAccumulator(samples) {
  const stable = samples.filter((r) => r.events.every((d) => d && d.every((x) => x === 0)));
  if (!stable.length || stable.some((s) => !equal(s.actual, stable[0].actual))) return [];
  const { programs } = generate();
  const uses = (p) =>
    typeof p === 'string'
      ? ['response', 'drift', 'stop'].includes(p)
      : !['bound', 'bounce'].includes(p[0]) && p.slice(1).every(uses);
  return programs
    .filter(uses)
    .map((transition) => {
      const law = { version: 1, units: 'cell', transition, intercept: stable[0].actual };
      return {
        ...law,
        cost: complexity(transition),
        correct: samples.filter((s) => equal(advance(law, s.events), s.actual)).length,
      };
    })
    .sort((a, b) => b.correct - a.correct || a.cost - b.cost);
}

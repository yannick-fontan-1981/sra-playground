// Evidence is a question about a model. Never promote it to a new world law.
import { WorldGraph } from './world-schema.mjs';
import { ontology } from './ontology.mjs';

const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const minus = (p, q) => p.map((x, i) => x - q[i]);
export const response = (row) => minus(row.actual, row.at);
export const expected = (row) => minus(row.predicted, row.at);

// Inputs here are already matched by action, tracked role and model hypothesis.
// A short visible history can suggest a discriminator, never prove a hidden state.
export function distinguish(a, b) {
  if (!a.actual || !b.actual || !equal(a.command, b.command) || equal(response(a), response(b))) return null;
  if (a.frame !== b.frame) return 'context';
  if (!equal(a.history, b.history)) return 'history';
  return 'unresolved';
}

const proposals = {
  context: ['scene relation', 'prior event', 'change surroundings holding recent actions fixed'],
  history: ['recent event', 'unobserved state', 'reach the same scene through different paths'],
  unresolved: ['older event', 'ambiguous identity', 'extend the observation window and verify identity'],
  transport: ['conditional coupling', 'independent motion', 'vary the partner with a fixed reference'],
};

export class GapTree {
  constructor() {
    this.graph = new WorldGraph('investigation', 0, ontology);
    this.graph.node('world', 'concept', {});
    this.seen = new Set();
  }
  open(kind, subject, positive, negative, partner) {
    if (!proposals[kind]) throw Error('Unknown question');
    if (!negative.actual || equal(negative.actual, negative.predicted)) throw Error('Missing refutation');
    if (
      positive &&
      (!equal(positive.predicted, positive.actual) ||
        distinguish(positive, negative) !== kind ||
        !equal(expected(positive), expected(negative)))
    )
      throw Error('Invalid comparison');
    if (!positive && kind !== 'transport') throw Error('Missing contrast');
    const key = JSON.stringify([subject, partner, kind, positive?.ref, negative.ref]);
    if (this.seen.has(key)) return false;
    this.seen.add(key);
    const g = this.graph;
    for (const id of [subject, partner].filter(Boolean)) {
      if (!g.nodes.has(id)) {
        g.node(id, 'component');
        g.link('world', 'contains', id);
      }
    }
    const id = 'gap/' + this.seen.size;
    const [one, two, test] = proposals[kind];
    g.node(id, 'contrast', { status: 'open', kind, test });
    g.link(subject, 'examines', id, 'expectation');
    if (partner) g.link(id, 'participant', partner);
    for (const [role, record] of [
      ['support', positive],
      ['counterexample', negative],
    ]) {
      if (!record) continue;
      const proof = id + '/' + role;
      g.node(proof, 'transformation', structuredClone(record));
      g.link(id, role, proof);
    }
    for (const [i, idea] of [one, two].entries()) {
      const hypothesis = id + '/candidate/' + i;
      g.node(hypothesis, 'dependence', { idea, status: 'untested' });
      g.link(id, 'alternative', hypothesis, 'expectation');
    }
    return true;
  }
  snapshot() {
    return structuredClone({ nodes: [...this.graph.nodes], edges: this.graph.edges });
  }
}

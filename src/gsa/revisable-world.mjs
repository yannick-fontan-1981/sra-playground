// A scoped proof graph with a replayable journal. Each proof is a conjunction,
// distinct proofs for a conclusion are alternatives. A cycle cannot prove itself.
import { WorldGraph } from './world-schema.mjs';
import { ontology } from './ontology.mjs';
import { value } from './observable-properties.mjs';
import { boundary, stationary, stop, gain } from './learn-motion.mjs';

export class Beliefs {
  constructor(log = []) {
    this.log = [];
    this.claims = new Map();
    this.proofs = new Map();
    this.byClaim = new Map();
    this.suspended = new Set();
    for (const op of log) this.apply(op);
  }
  apply(operation) {
    const op = structuredClone(operation);
    const { kind, id, claim, premises = [], body } = op;
    if (!id) throw Error('Missing identity');
    if (kind === 'define') {
      if (this.claims.has(id)) throw Error('Immutable meaning');
      this.claims.set(id, body);
    } else if (kind === 'justify') {
      if (!this.claims.has(claim) || premises.some((p) => !this.claims.has(p)))
        throw Error('Unbound premise');
      // A fitted condition may require a particular observation. A
      // different witness for the same sign cannot replace that example.
      for (const prior of op.source?.requiresObservations ?? []) {
        const observation = this.proofs.get(prior);
        if (!observation?.source?.ref || observation.premises.length || observation.source?.requiresObservations?.length)
          throw Error('A direct observation is required');
      }
      if (this.proofs.has(id)) {
        if (JSON.stringify(this.proofs.get(id)) === JSON.stringify(op)) return;
        throw Error('Conflicting proof ID');
      }
      this.proofs.set(id, op);
      if (!this.byClaim.has(claim)) this.byClaim.set(claim, []);
      this.byClaim.get(claim).push(op);
    } else if (kind === 'suspend' || kind === 'restore') {
      if (!this.proofs.has(id)) throw Error('Unknown proof');
      if (kind === 'suspend') this.suspended.add(id);
      else this.suspended.delete(id);
    } else throw Error('Invalid revision');
    this.log.push(op);
  }
  define(id, body) {
    this.apply({ kind: 'define', id, body });
    return id;
  }
  justify(id, claim, premises = [], source = null) {
    this.apply({ kind: 'justify', id, claim, premises, source });
  }
  version(n = this.log.length) {
    return new Beliefs(this.log.slice(0, n));
  }
  explain(id, path = new Set()) {
    if (!this.claims.has(id)) throw Error('Missing concept');
    if (path.has(id)) return { id, cycle: true, valid: false };
    const via = new Set([...path, id]);
    const proofs = [];
    for (const p of this.byClaim.get(id) ?? []) {
      if (this.suspended.has(p.id)) continue;
      const causes = p.premises.map((c) => this.explain(c, via));
      const observed = !p.source?.requiresObservations?.some((id) => this.suspended.has(id));
      proofs.push({ proof: p.id, source: p.source, causes, valid: observed && causes.every((c) => c.valid) });
    }
    return { id, meaning: this.claims.get(id), valid: proofs.some((p) => p.valid), proofs };
  }
  graph() {
    const g = new WorldGraph('revision', this.log.length, ontology);
    for (const [id, body] of this.claims) g.node(id, 'concept', { body, valid: this.explain(id).valid });
    for (const p of this.proofs.values()) {
      if (this.suspended.has(p.id) || p.source?.requiresObservations?.some(id=>this.suspended.has(id))) continue;
      const link = g.node('proof/' + p.id, 'event', { source: p.source });
      g.link(p.claim, 'supportedBy', link, 'evidence');
      for (const id of p.premises) g.link(link, 'requires', id, 'evidence');
      for (const id of p.source?.requiresObservations ?? [])
        g.link(link, 'requires', 'proof/' + id, 'evidence');
    }
    return g;
  }
}
// Only merge definitions with identical denotation by construction. Equal training
// columns alone are insufficient. Commutativity and reversing an inequality are safe.
export function normal(p) {
  let { a, b, op } = p;
  if (op === 'greater') {
    [a, b] = [b, a];
    op = 'less';
  }
  if (op === 'equal' && b < a) [a, b] = [b, a];
  return JSON.stringify([op, a, b]);
}
export function compareMeaning(a, b, probes) {
  if (normal(a) === normal(b)) return { merge: true };
  const split = probes.find(
    (r) =>
      value(a, r.fields) !== null && value(b, r.fields) !== null && value(a, r.fields) !== value(b, r.fields),
  );
  return { merge: false, witness: split?.key ?? null };
}

// Split a contradicted parent by stable local track and predicate context.
// Evidence is from completed ticks only. Never propagate a track across a reset.
export class AdaptiveMotion {
  constructor(programs, rule, adapt) {
    this.programs = programs;
    this.rule = rule;
    this.adapt = adapt;
    this.leaves = new Map();
    this.changes = [];
    this.seen = new Set();
  }
  forecast(r) {
    const parent = stop(this.rule, this.programs, r.fields);
    if (!r.fields) return { prediction: boundary(r), parent };
    const scope = JSON.stringify([r.start, r.id, r.fields['base:still'], parent]);
    const leaf = this.leaves.get(scope);
    const revise = this.adapt && !!leaf?.active;
    return { scope, parent, revise, prediction: parent !== revise ? stationary : boundary(r) };
  }
  observe(r, p) {
    if (!p.scope || this.seen.has(r.key)) return;
    this.seen.add(r.key);
    const delta = gain(r) * (p.parent ? -1 : 1);
    if (!delta) return;
    const leaf = this.leaves.get(p.scope) ?? { evidence: [], active: false };
    leaf.evidence.push([r.key, delta]);
    if (leaf.evidence.length > 3) leaf.evidence.shift();
    const sum = leaf.evidence.reduce((s, [, d]) => s + d, 0);
    // A single counterexample neither creates nor retires a specialization.
    const active = this.adapt && (leaf.active ? sum > -2 : sum >= 2);
    if (active !== leaf.active)
      this.changes.push({ scope: p.scope, at: r.i, active, proofs: leaf.evidence.slice() });
    leaf.active = active;
    this.leaves.set(p.scope, leaf);
  }
}

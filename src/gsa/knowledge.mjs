// Scoped meanings and their actual justifications. Contradictions remain
// queryable. Withdrawing one supporting fact can invalidate dependent claims
// without deleting the alternative paths to the same conclusion.
import { Beliefs } from './revisable-world.mjs';

const canonical = (x) => {
  if (Array.isArray(x)) return x.map(canonical);
  if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype)
    return Object.fromEntries(Object.keys(x).sort().map((k) => [k, canonical(x[k])]));
  if (x === null || typeof x === 'string' || typeof x === 'boolean' || Number.isFinite(x)) return x;
  throw Error('Knowledge must have serializable meaning');
};
const identity = (x) => JSON.stringify(canonical(x));
const neg = (id) => 'against/' + id;

export class Knowledge {
  constructor(log = []) {
    this.beliefs = new Beliefs(log);
    this.keys = new Map();
    this.relations = new Map();
    this.witnesses = new Map();
    for (const [id, body] of this.beliefs.claims) {
      if (!id.startsWith('claim/')) continue;
      if (!this.beliefs.claims.has(neg(id))) throw Error('Incomplete meaning in journal');
      this.#index(id, body);
    }
    for (const p of this.beliefs.proofs.values()) this.#indexProof(p);
  }
  #index(id, body) {
    const sig = identity(body);
    if (this.keys.has(sig)) throw Error('Duplicate meaning');
    this.keys.set(sig, id);
    if (!this.relations.has(body.relation)) this.relations.set(body.relation, new Set());
    this.relations.get(body.relation).add(id);
  }
  #indexProof({ id, claim, source, premises }) {
    this.witnesses.set(identity([claim, source, premises]), id);
  }

  // No truth follows from declaring an expectation. Bind its applicability
  // and rival interpretation in the same immutable definition.
  expect({ subject, relation, object, scope, when = {}, alternative = null }) {
    if (!subject || !relation || object === undefined || !scope) throw Error('Unscoped meaning');
    const body = canonical({ subject, relation, object, scope, when, alternative });
    const prior = this.keys.get(JSON.stringify(body));
    if (prior) return prior;
    const id = 'claim/' + this.keys.size;
    this.beliefs.define(id, body);
    this.beliefs.define(neg(id), { contradicts: id });
    this.#index(id, body);
    return id;
  }
  justify(id, agrees, source, premises = []) {
    if (agrees !== true && agrees !== false) throw Error('Inconclusive observations are not proofs');
    if (!source?.ref || !source?.kind) throw Error('Missing witness');
    const claim = agrees ? id : neg(id);
    const roots = [...new Set(premises)].sort();
    const witness = canonical(source);
    const key = identity([claim,witness,roots]);
    const prior = this.witnesses.get(key);
    if (prior) return prior;
    const proof = 'witness/' + this.beliefs.proofs.size;
    this.beliefs.justify(proof, claim, roots, witness);
    this.witnesses.set(key, proof);
    return proof;
  }
  contest(proof) { this.beliefs.apply({ kind: 'suspend', id: proof }); }
  restore(proof) { this.beliefs.apply({ kind: 'restore', id: proof }); }
  find(relation, scope) {
    return [...(this.relations.get(relation) ?? [])].filter((id) =>
      scope === undefined || this.beliefs.claims.get(id).scope === scope);
  }
  meaning(id) { return structuredClone(this.beliefs.claims.get(id)); }
  explain(id) {
    return { supporting:this.beliefs.explain(id), contradicting:this.beliefs.explain(neg(id)) };
  }
  status(id) {
    const { supporting, contradicting } = this.explain(id);
    // Do not count a family of justifications from one return as replications.
    const count = (side) => new Set(side.proofs.filter((p)=>p.valid).map((p)=>p.source.ref)).size;
    const yes = count(supporting), no = count(contradicting);
    return { yes, no, strength: (yes + 1)/(yes + no + 2),
      state: yes ? no ? 'contested' : 'supported' : no ? 'refuted' : 'open' };
  }
  bind(g, subject, id, target) {
    const node = 'knowledge/' + id;
    if (!g.nodes.has(node)) g.node(node, 'concept', { ...this.meaning(id), ...this.status(id) });
    g.link(subject, 'poses', node, 'expectation');
    if (target !== undefined) g.link(node, 'about', target, 'expectation');
    return node;
  }
  // A journal is exported at the evaluation boundary. No filesystem or
  // global memory is visible to the decision code.
  checkpoint() { return structuredClone(this.beliefs.log); }
  fork() { return new Knowledge(this.checkpoint()); }
}

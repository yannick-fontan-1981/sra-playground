import { review } from './inner-voice-common.ts';

export type PremiseProof<Rule extends string> = {
  basis: { id: Rule; facts: string[] }[];
  derived: { id: Rule; from: Rule[] }[];
};

// Compile one reader's conjunction. Implication only holds for predicates
// evaluated over the same facts in the same decision. Two partial observations
// from unrelated contexts must never be joined to invent a stronger reading.
export function compilePremises<Rule extends string, Fact extends string>(
  definitions: Record<Rule, readonly Fact[]>,
) {
  const ids = Object.keys(definitions) as Rule[];
  const clauses = ids.map((id) => ({ id, facts: [...new Set(definitions[id])] }));
  if (!clauses.length || clauses.some((c) => !c.id || !c.facts.length || c.facts.some((f) => !f)))
    throw Error('Empty premise contract');
  type Clause = (typeof clauses)[number];
  const implies = (a: Clause, b: Clause) => b.facts.every((f) => a.facts.includes(f));
  // Maximal clauses are the minimal generators under single-clause implication.
  // Equal clauses share one generator and retain their separate vetoes.
  const basis = clauses.filter(
    (b, j) =>
      !clauses.some(
        (a, i) =>
          (a.facts.length > b.facts.length || (a.facts.length === b.facts.length && i < j)) && implies(a, b),
      ),
  );
  const derived = clauses
    .filter((c) => !basis.includes(c))
    .map((c) => ({
      id: c.id,
      from: basis.filter((a) => implies(a, c)).map((a) => a.id),
    }));
  const needs = basis.map((c) => c.id);
  const proof: PremiseProof<Rule> = { basis, derived };
  function read(facts: Readonly<Record<Fact, boolean>>) {
    return clauses
      .filter((c) => c.facts.every((f) => Object.hasOwn(facts, f) && facts[f] === true))
      .map((c) => c.id);
  }
  function decide(facts: Readonly<Record<Fact, boolean>>, witness: boolean, withdrawn: readonly Rule[] = []) {
    const observed = read(facts);
    const active = observed.filter((id) => !withdrawn.includes(id));
    const missing = ids.filter((id) => !active.includes(id));
    // Even if a stronger clause still holds, its implication cannot restore a
    // separately withdrawn claim. Keep the entire missing list for diagnostics.
    const vetoed = derived.filter((d) => withdrawn.includes(d.id)).map((d) => d.id);
    const result = review({
      goal: 'probe',
      boundary: true,
      handled: false,
      premises: Object.fromEntries(active.map((id) => [id, true])),
      claims: [{ id: 'probe', needs: [...needs, ...vetoed], tested: true, witness }],
    });
    const admitted = result.propose.keep.includes('probe');
    return { active, missing, admitted, proof: admitted ? structuredClone(proof) : undefined };
  }
  return { read, decide };
}

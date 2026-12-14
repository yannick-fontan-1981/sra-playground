// Explanation-based transfer over supplied, finite Horn proofs. Object
// names are local to an episode. A result is never a premise of its own use.
export type Observation = { atom: string[]; source: string; time: number; truth: boolean };
export type Proof = { atom: string[]; parents: string[]; source?: string; time: number };
export type Schema = ReturnType<typeof generalizeProof>;
export function generalizeProof(graph: Record<string, Proof>, root: string) {
  const roles = new Map<string, string>();
  const leaves = new Set<string>(),
    stack = new Set<string>();
  const role = (name: string) => {
    if (!roles.has(name)) roles.set(name, '?' + roles.size);
    return roles.get(name)!;
  };
  const lift = ([verb, ...args]: string[]) => [verb!, ...args.map(role)];
  function walk(key: string, limit: number) {
    const node = graph[key];
    if (!node || node.time > limit || stack.has(key) || node.atom.length < 2)
      throw Error('Invalid proof dependency');
    if (!node.parents.length) {
      if (!node.source) throw Error('Missing observation');
      leaves.add(key);
    }
    stack.add(key);
    for (const p of node.parents) walk(p, node.time);
    stack.delete(key);
  }
  walk(root, Infinity);
  if (leaves.has(root)) throw Error('Trivial proof');
  const goal = lift(graph[root]!.atom);
  const needs = [...leaves].map((k) => ({ pattern: lift(graph[k]!.atom), source: graph[k]!.source! }));
  if (goal.slice(1).some((v) => !needs.some((x) => x.pattern.slice(1).includes(v))))
    throw Error('Unbound conclusion');
  return { goal, needs };
}
export function transferProof(schema: Schema, facts: Observation[], time: number, withdrawn: string[] = []) {
  const usable = facts.filter((f) => f.source && f.time <= time && !withdrawn.includes(f.source));
  const opposed = usable.filter((f) => !f.truth);
  type Binding = { roles: Record<string, string>; sources: string[] };
  let proofs: Binding[] = [{ roles: {}, sources: [] }];
  const counter = new Set<string>();
  for (const { pattern } of schema.needs) {
    proofs = proofs.flatMap((p) =>
      usable.flatMap((f) => {
        if (!f.truth || f.atom[0] !== pattern[0] || f.atom.length !== pattern.length) return [];
        const roles = { ...p.roles };
        for (let i = 1; i < pattern.length; i++) {
          const v = pattern[i]!,
            name = f.atom[i]!;
          if (!name || (roles[v] ? roles[v] !== name : Object.values(roles).includes(name))) return [];
          roles[v] = name;
        }
        const contrary = opposed.filter((x) => JSON.stringify(x.atom) === JSON.stringify(f.atom));
        if (contrary.length) {
          for (const x of contrary) counter.add(x.source);
          return [];
        }
        return [{ roles, sources: [...p.sources, f.source] }];
      }),
    );
  }
  const solutions = new Map(
    proofs.map((p) => {
      const atom = schema.goal.map((s, i) => (i ? p.roles[s]! : s));
      return [JSON.stringify(atom), { atom, sources: p.sources }];
    }),
  );
  return {
    answers: [...solutions.values()],
    counter: [...counter],
    status: counter.size
      ? 'suspended'
      : solutions.size > 1
        ? 'ambiguous'
        : solutions.size === 1
          ? 'supported'
          : 'unknown',
  };
}

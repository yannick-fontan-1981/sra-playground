// Acyclic deterministic equations over finite domains. A reading filters
// worlds. An intervention replaces the producing equation and still lets
// every downstream variable respond. No probability is inferred from counts.
import { modelsOf, type Constraint, type Domains } from './finite.ts';
import type { Fields, Scalar } from './terms.ts';

export type Mechanism = { parents: readonly string[]; compute: (parents: Fields) => Scalar };
export function worlds(
  domains: Domains,
  mechanisms: ReadonlyMap<string, Mechanism>,
  observe: Fields,
  intervene: Fields,
  limit: number,
) {
  const rules: Constraint[] = [];
  const open = new Set(mechanisms.keys());
  for (const [name, m] of mechanisms)
    if (
      !Object.hasOwn(domains, name) ||
      !m.parents.every((k) => Object.hasOwn(domains, k)) ||
      new Set(m.parents).size !== m.parents.length
    )
      throw new TypeError('Missing domain or repeated parent');
  while (open.size) {
    const ready = [...open].filter((k) => mechanisms.get(k)!.parents.every((p) => !open.has(p)));
    if (!ready.length) throw new TypeError('Cycles require explicit time steps');
    for (const name of ready) {
      open.delete(name);
      if (Object.hasOwn(intervene, name)) continue;
      const { parents, compute } = mechanisms.get(name)!;
      rules.push({
        id: 'law/' + name,
        scope: [...parents, name],
        accepts: (f) => {
          const args = Object.fromEntries(parents.map((k) => [k, f[k]!]));
          const value = compute(args);
          if (!domains[name]!.includes(value)) throw new TypeError('Outcome outside domain');
          return value === f[name];
        },
      });
    }
  }
  for (const [kind, values] of [
    ['set', intervene],
    ['read', observe],
  ] as const)
    for (const [k, v] of Object.entries(values))
      rules.push({ id: kind + '/' + k, scope: [k], accepts: (f) => f[k] === v });
  return modelsOf(domains, rules, limit);
}

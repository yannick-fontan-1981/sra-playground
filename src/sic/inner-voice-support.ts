// A graph belongs to exactly one public decision context. A root can be read
// under several names. An alternative justification never adds another vote.
export type ProofRoot = {
  id: string;
  kind: 'observation' | 'transition' | 'assumption';
  matched?: boolean;
  readable?: boolean;
  aliases?: readonly string[];
};
export type Justification = {
  claim: string;
  all: readonly string[];
  rule: string;
  version: string;
  negative?: boolean;
};
type Environment = string[];
export type Label = {
  positive: Environment[];
  negative: Environment[];
  status: 'supported' | 'opposed' | 'contested' | 'unknown' | 'truncated';
};
const subset = (a: Environment, b: Environment) => a.every((x) => b.includes(x));
const union = (a: Environment, b: Environment) => [...new Set([...a, ...b])].sort();

export function supportGraph(
  scope: string,
  roots: readonly ProofRoot[],
  edges: readonly Justification[],
  limit = 128,
) {
  if (!scope || !Number.isSafeInteger(limit) || limit < 1)
    throw Error('Missing context or invalid environment bound');
  const names = new Map<string, string>();
  const sources = new Map<string, ProofRoot>();
  for (const r of roots) {
    for (const name of [r.id, ...(r.aliases ?? [])]) {
      if (!name || names.has(name)) throw Error('Ambiguous evidence identity');
      names.set(name, r.id);
    }
    sources.set(r.id, { ...r });
  }
  const rules = edges.map((e) => {
    if (!e.claim || !e.all.length || !e.rule || !e.version || names.has(e.claim) || e.all.some((p) => !p))
      throw Error('Unbound justification');
    return { ...e, all: [...new Set(e.all.map((p) => names.get(p) ?? p))] };
  });
  const environment = (removed: ReadonlySet<string>) => {
    const yes = new Map<string, Environment[]>(),
      no = new Map<string, Environment[]>();
    let truncated = false;
    function insert(list: Environment[], set: Environment) {
      if (list.some((a) => subset(a, set))) return false;
      for (let i = list.length - 1; i >= 0; i--) if (subset(set, list[i]!)) list.splice(i, 1);
      if (list.length >= limit) {
        truncated = true;
        return false;
      }
      list.push(set);
      return true;
    }
    for (const [id, r] of sources) {
      if (removed.has(id) || r.readable === false || (r.kind === 'transition' && !(r.matched && r.readable)))
        continue;
      yes.set(id, [[id]]);
    }
    // Least fixed point, starting from witnessed roots only. No recursive
    // assumption can sustain itself after the last external support is cut.
    let changed = true;
    while (changed && !truncated) {
      changed = false;
      for (const e of rules) {
        let possibilities: Environment[] = [[]];
        for (const p of e.all) {
          const more: Environment[] = [];
          for (const left of possibilities) {
            for (const right of yes.get(p) ?? []) {
              insert(more, union(left, right));
              if (truncated) break;
            }
            if (truncated) break;
          }
          possibilities = more;
          if (!more.length || truncated) break;
        }
        if (truncated) break;
        const target = e.negative ? no : yes;
        const sets = target.get(e.claim) ?? [];
        for (const set of possibilities) if (insert(sets, set)) changed = true;
        if (sets.length) target.set(e.claim, sets);
      }
    }
    const explain = (name: string): Label => {
      const key = names.get(name) ?? name;
      const positive = yes.get(key) ?? [],
        negative = no.get(key) ?? [];
      return {
        positive: structuredClone(positive),
        negative: structuredClone(negative),
        status: truncated
          ? 'truncated'
          : positive.length
            ? negative.length
              ? 'contested'
              : 'supported'
            : negative.length
              ? 'opposed'
              : 'unknown',
      };
    };
    const cycles = new Set<string>(),
      seen = new Set<string>();
    function check(key: string, path: string[]) {
      if (yes.has(key)) return;
      const prior = path.indexOf(key);
      if (prior >= 0) {
        for (const id of path.slice(prior)) cycles.add(id);
        return;
      }
      if (seen.has(key)) return;
      seen.add(key);
      for (const e of rules)
        if (!e.negative && e.claim === key) for (const p of e.all) check(p, [...path, key]);
    }
    if (!truncated) for (const e of rules) check(e.claim, []);
    return {
      scope,
      truncated,
      ungroundedCycles: [...cycles].sort(),
      explain,
      provenance(name: string) {
        const label = explain(name);
        const ids = [...new Set([...label.positive, ...label.negative].flat())].sort();
        return {
          ids,
          experiments: ids.filter((id) => sources.get(id)?.kind === 'transition').length,
          assumptions: ids.filter((id) => sources.get(id)?.kind === 'assumption'),
          independence: 'unknown' as const,
        };
      },
      withdraw(name: string) {
        const root = names.get(name);
        if (!root || removed.has(root) || !yes.has(root)) return;
        return environment(new Set([...removed, root]));
      },
      rules: () => structuredClone(rules),
    };
  };
  return environment(new Set());
}

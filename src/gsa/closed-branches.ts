// A local reverse index lets a failed branch inform every predecessor,
// including transpositions. Terminal states and unexamined boundary nodes
// both count as possible exits. Only a fully enclosed set can be discarded.
export function closedBranches<S>(
  model: {
    key(s: S): string;
    terminal(s: S): boolean;
    next(s: S): Iterable<S>;
  },
  capacity = 4096,
) {
  const dead = new Set<string>();
  function blocked(initial: S, limit: number) {
    const root = model.key(initial);
    if (dead.has(root)) return true;
    if (limit < 1) return false;
    const pending = [initial],
      parents = new Map<string, string[]>([[root, []]]);
    const open = new Set<string>();
    for (let i = 0; i < pending.length; i++) {
      const s = pending[i]!,
        source = model.key(s);
      if (model.terminal(s)) {
        open.add(source);
        continue;
      }
      for (const child of model.next(s)) {
        const k = model.key(child);
        if (dead.has(k)) continue;
        let incoming = parents.get(k);
        if (!incoming) {
          if (pending.length >= limit) {
            open.add(source);
            break;
          }
          incoming = [];
          parents.set(k, incoming);
          pending.push(child);
        }
        incoming.push(source);
      }
    }
    for (const k of open) for (const parent of parents.get(k)!) open.add(parent);
    for (const k of parents.keys()) {
      if (dead.size >= capacity) break;
      if (!open.has(k)) dead.add(k);
    }
    return !open.has(root);
  }
  return { blocked, known: (s: S) => dead.has(model.key(s)) };
}

// An event consumes a slot, traverses temporary resources and occupies
// another slot. The same interface covers parking, scheduling and transfers.
// Dependencies inferred from one witness guide priorities only.
export type Transfer<K> = { from: K; to: K; via: readonly K[] };
export function routeDependencies<K>(events: readonly Transfer<K>[], budget = 65536) {
  const occupied = new Map<K, number>(),
    released = new Map<K, number>(),
    readers = new Map<K, number[]>();
  const before = events.map(() => new Set<number>());
  const follows = events.map(() => [] as number[]);
  const next = new Map<number, number>();
  let work = 0;
  for (const [i, e] of events.entries()) {
    const parent = occupied.get(e.from);
    if (parent !== undefined) {
      before[i]!.add(parent);
      next.set(parent, i);
      occupied.delete(e.from);
    }
    if (occupied.has(e.to)) return;
    for (const p of new Set([...e.via, e.to])) {
      if (++work > budget || occupied.has(p)) return;
      const opened = released.get(p);
      if (opened !== undefined) before[i]!.add(opened);
      if (p !== e.to && p !== e.from) {
        const list = readers.get(p) ?? [];
        list.push(i);
        readers.set(p, list);
      }
    }
    for (const reader of readers.get(e.to) ?? []) before[i]!.add(reader);
    readers.delete(e.to);
    occupied.set(e.to, i);
    released.set(e.from, i);
    for (const k of before[i]!) follows[k]!.push(i);
  }
  return (positions: ReadonlySet<K>) => {
    // Initially credit every placement. Missing final positions invalidate
    // dependents and any earlier placement relying on a later departure.
    const invalid = new Set<number>(),
      supports = events.map(() => [] as number[]);
    for (const [i, e] of events.entries())
      if (!positions.has(e.to)) {
        const departure = next.get(i);
        if (departure === undefined) invalid.add(i);
        else supports[departure]!.push(i);
      }
    for (const k of invalid) {
      for (const child of follows[k]!) invalid.add(child);
      for (const temp of supports[k]!) invalid.add(temp);
    }
    let prefix = 0;
    while (prefix < events.length && !invalid.has(prefix)) prefix++;
    const ready: Transfer<K>[] = [],
      blocked = new Set<K>();
    for (const i of invalid) {
      if ([...before[i]!].some((k) => invalid.has(k))) continue;
      const e = events[i]!;
      ready.push(e);
      for (const p of e.via) if (p !== e.from && positions.has(p)) blocked.add(p);
    }
    return { prefix, credited: events.length - invalid.size, ready, blocked };
  };
}

// P24. Equivalence is relative to the question. The alternatives remain
// available to a different question, even after a unanimous answer.
type Reading = string | boolean | number;
export function compareHistories<H, V extends Reading>(
  histories: readonly H[],
  ask: (history: H) => V | null | undefined,
) {
  const groups = new Map<V, H[]>();
  const unknown: H[] = [];
  for (const h of histories) {
    const value = ask(h);
    if (value == null || value === '' || (typeof value === 'number' && !Number.isFinite(value))) {
      unknown.push(h);
      continue;
    }
    const bucket = groups.get(value) ?? [];
    bucket.push(h);
    groups.set(value, bucket);
  }
  const status = groups.size > 1 ? 'different' : groups.size === 0 || unknown.length ? 'unknown' : 'common';
  const value = status === 'common' ? groups.keys().next().value : undefined;
  return { status, value, groups, unknown } as const;
}

// A period must explain the entire uninterrupted run. A hidden reading
// advances time but supplies no evidence. Keep one copy of each distinct
// periodic prediction, with at least two actual witnesses of every phase.
export function periodicHistories<T extends Reading>(samples: readonly (T | null)[], maximum: number) {
  if (!Number.isSafeInteger(maximum) || maximum < 2) return [];
  const possible: T[][] = [];
  for (let n = 2; n <= maximum && n * 2 <= samples.length; n++) {
    if (possible.some((candidate) => n % candidate.length === 0)) continue;
    const phase: T[] = [],
      hits = Array<number>(n).fill(0);
    let conflict = false;
    for (let t = 0; t < samples.length; t++) {
      const value = samples[t];
      if (value == null) continue;
      const i = t % n;
      if (
        value === '' ||
        (typeof value === 'number' && !Number.isFinite(value)) ||
        (hits[i] && phase[i] !== value)
      ) {
        conflict = true;
        break;
      }
      phase[i] = value;
      hits[i]!++;
    }
    if (!conflict && hits.every((n) => n >= 2) && new Set(phase).size > 1) possible.push(phase);
  }
  return possible;
}

// No phase label is visible on the marker. Retain the phases compatible
// with the ordered readings, including pauses and repeated positions.
export function compatiblePhases<T extends Reading>(cycle: readonly T[], suffix: readonly (T | null)[]) {
  if (!cycle.length || !suffix.length) return [];
  return cycle.flatMap((_, phase) =>
    suffix.every((v, i) => {
      const age = suffix.length - 1 - i;
      return v === null || v === cycle[(phase + cycle.length - (age % cycle.length)) % cycle.length];
    })
      ? [phase]
      : [],
  );
}

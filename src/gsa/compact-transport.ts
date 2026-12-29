import type { PushSpace, Push } from './push-portfolio.ts';
import type { State } from './push-step.ts';

// Exact bidirectional search on a product of a subset and an access region.
// Only destinations on a relaxed origin -> goal path need an occupancy bit.
// Every other vertex is still available as a stance or part of a walk.
export function compactTransport(b: PushSpace, start: State, sites: number[], limit: number) {
  const cells = [...b.floor],
    n = cells.length,
    axes = b.directions;
  if (sites.length > 30 || n > 256 || axes.length > 16) return;
  const slot = new Map(cells.map((x, i) => [x, i]));
  const bit = new Int32Array(n);
  sites.forEach((x, i) => {
    bit[slot.get(x)!] = 1 << i;
  });
  const mask = (xs: number[]) => xs.reduce((m, x) => m | bit[slot.get(x)!]!, 0);
  const neighbors = cells.map((x) =>
    axes.map((d) => slot.get(x + d)).filter((q): q is number => q !== undefined),
  );
  const reached = new Int32Array(n),
    work = new Int32Array(n);
  let stamp = 0;
  function region(at: number, occupied: number) {
    let first = at,
      tail = 1;
    work[0] = at;
    reached[at] = ++stamp;
    for (let i = 0; i < tail; i++) {
      const next = neighbors[work[i]!]!;
      for (const v of next) {
        if (reached[v] === stamp || occupied & bit[v]!) continue;
        if (v < first) first = v;
        reached[v] = stamp;
        work[tail++] = v;
      }
    }
    return first;
  }
  // Precompute both the stance behind a forward push and the retreat after
  // an inverse pull. A retreat can enter a component previously inaccessible.
  function side(reverse: boolean) {
    const edges = sites.map((p, i) =>
      axes.flatMap((d, k) => {
        const dest = slot.get(p + d),
          support = slot.get(reverse ? p + 2 * d : p - d);
        if (dest === undefined || support === undefined || !bit[dest]) return [];
        return [
          {
            test: reverse ? dest : support,
            clear: bit[dest]! | bit[support]!,
            at: reverse ? support : slot.get(p)!,
            flip: (1 << i) | bit[dest]!,
            move: reverse ? sites.indexOf(p + d) * axes.length + axes.indexOf(-d) : i * axes.length + k,
          },
        ];
      }),
    );
    return {
      edges,
      seen: new Map<number, number>(),
      keys: [] as number[],
      parents: [] as number[],
      moves: [] as number[],
      head: 0,
      reverse,
    };
  }
  const f = side(false),
    r = side(true);
  type Side = typeof f;
  function add(s: Side, k: number, parent = -1, move = -1) {
    const i = s.keys.length;
    s.seen.set(k, i);
    s.keys.push(k);
    s.parents.push(parent);
    s.moves.push(move);
    return i;
  }
  function path(s: Side, i: number) {
    const out: Push[] = [];
    for (; s.parents[i] !== -1; i = s.parents[i]!) {
      const move = s.moves[i]!;
      out.push({ from: sites[Math.floor(move / axes.length)]!, delta: axes[move % axes.length]! });
    }
    return out;
  }
  const initial = mask(start.boxes),
    final = mask(b.goals);
  add(f, initial * n + region(slot.get(start.player)!, initial));
  for (let i = 0; i < n; i++)
    if (!(final & bit[i]!)) {
      const k = final * n + region(i, final);
      if (!r.seen.has(k)) add(r, k);
    }
  let expanded = 0;
  while (f.head < f.keys.length && r.head < r.keys.length) {
    const a = f.keys.length - f.head <= r.keys.length - r.head ? f : r,
      other = a === f ? r : f;
    const end = a.keys.length;
    while (a.head < end) {
      if (expanded >= limit) return { status: 'budget' as const, expanded };
      expanded++;
      const parent = a.head++,
        key = a.keys[parent]!,
        occupied = Math.floor(key / n);
      region(key % n, occupied);
      // Capture all admissible edges before region() reuses the scratch space.
      const choices = [];
      for (let m = occupied; m; m &= m - 1) {
        const i = 31 - Math.clz32(m & -m);
        for (const e of a.edges[i]!) if (!(occupied & e.clear) && reached[e.test] === stamp) choices.push(e);
      }
      for (const e of choices) {
        const next = occupied ^ e.flip;
        const k = next * n + region(e.at, next);
        if (a.seen.has(k)) continue;
        const j = add(a, k, parent, e.move),
          meet = other.seen.get(k);
        if (meet !== undefined) {
          const actions = path(f, a === f ? j : meet)
            .reverse()
            .concat(path(r, a === r ? j : meet));
          return { status: 'solved' as const, actions, expanded };
        }
      }
    }
  }
  return { status: 'exhausted' as const, expanded };
}

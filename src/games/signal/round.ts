// The generator belongs to the game worker. The solver only sees the raster.
export type Kind = 'RLAI' | 'RSRV';
export type Pair = [number[], number[]];
export const campaign = [173, 409, 239, 127, 673, 863];
export function layout(kind: Kind, level: number, seed = campaign[level - 1]!) {
  let state = (seed * 2654435761 + level * 6151 + (kind === 'RSRV' ? 173 : 0)) >>> 0;
  const pick = (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  };
  const shuffle = <T>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = pick(i + 1);
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    return arr;
  };
  const tanks = kind === 'RSRV';
  const capacity = tanks ? [2, 2, 3] : Array<number>(level < 3 ? 4 : 5).fill(1);
  const initial = tanks ? [0, level < 3 ? 1 : 0, level < 3 ? 2 : level < 5 ? 1 : 0] : capacity.map(() => 0);
  const colors = shuffle(tanks ? [11, 12, 13, 14, 15] : [6, 7, 8, 9, 10]).slice(0, capacity.length);
  const required = capacity.flatMap((n, i) => Array<number>(n - initial[i]!).fill(i));
  const cost = Math.ceil(required.length / 2) + (level === 4 || level === 6 ? 1 : 0);
  const randomDose = () => Array.from({ length: 1 + pick(2) }, () => pick(colors.length));
  const cards = Array.from({ length: 8 }, (): Pair => [randomDose(), randomDose()]);
  // Plant two feasible routes sharing their first switch. Until their first
  // unequal dose both paths share a prefix, so no blind guess is required.
  const order = shuffle(cards.map((_, i) => i));
  const partition = () => {
    const units = shuffle([...required]),
      chunks: number[][] = [];
    for (let i = 0; i < units.length; i += 2) chunks.push(units.slice(i, i + 2));
    return chunks;
  };
  const left = partition(),
    right = partition();
  if (level === 1) for (const c of cards) c[1] = [...c[0]];
  let split = false;
  const rest = shuffle(order.slice(left.length));
  for (let i = 0; i < left.length; i++) {
    const l = left[i]!,
      r = level === 1 ? [...l] : right[i]!;
    cards[order[i]!]![0] = l;
    cards[split && rest.length ? rest.pop()! : order[i]!]![1] = r;
    if ([...l].sort().join() !== [...r].sort().join()) split = true;
  }
  const points = cards.map((_, i): [number, number] =>
    tanks ? [34 + 15 * (i % 2), 3 + 15 * Math.floor(i / 2)] : [3 + 15 * (i % 4), 34 + 15 * Math.floor(i / 4)],
  );
  return { kind, capacity, initial, colors, cards, cost, points, side: pick(2) };
}
export type Layout = ReturnType<typeof layout>;
export type Round = { values: number[]; available: boolean[]; energy: number };
export function begin(l: Layout): Round {
  return { values: l.initial.slice(), available: l.cards.map(() => true), energy: l.cost };
}
export function apply(l: Layout, r: Round, index: number) {
  if (!r.available[index] || r.energy <= 0) return r;
  const values = r.values.slice(),
    available = r.available.slice();
  available[index] = false;
  for (const i of l.cards[index]![l.side]!) {
    if (l.kind === 'RLAI') values[i] = 1 - values[i]!;
    else values[i] = values[i] === l.capacity[i] ? 0 : values[i]! + 1;
  }
  return { values, available, energy: r.energy - 1 };
}
// Two different-looking columns can still have the same effect, e.g. two
// impulses of either colour both cancel on a relay. Never expose that key.
export function sameEffect(l: Layout, [left, right]: Pair) {
  return l.capacity.every((n, i) => {
    const count = (side: number[]) => side.filter(target => target === i).length;
    return (count(left) - count(right)) % (n + 1) === 0;
  });
}

export function signalSide(l: Layout, r: Round) {
  const distinct = l.cards.map(card => !sameEffect(l, card));
  if (!distinct.some(Boolean)) return 'equal';
  if (!distinct.some((different, i) => different && !r.available[i])) return 'unknown';
  return l.side === 0 ? 'left' : 'right';
}

export const complete = (l: Layout, r: Round) => r.values.every((v, i) => v === l.capacity[i]);

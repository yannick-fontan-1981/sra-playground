import { reserve } from './exclusive-resources.ts';

export type Incidence = readonly [number, number];

/**
 * Which independent unit events may occur when each consumes one unit
 * from each of two exact budgets? Multiple distinct events may have
 * identical incidences, but no single event can occur twice.
 *
 * Each event has a private column. Rows for the first budget can take
 * those columns. An event row either keeps its column (inactive), or
 * must consume a unit of the second budget (active). Equal totals force
 * all columns to be used. This bijection is up to permutations of equal
 * units, so it suffices to try one representative per demand class.
 *
 * An incomplete view, an unsupported scale or unproven exact totals
 * must not warrant a negative answer. Callers supply the semantic guard.
 */
export function incidenceCapacity(
  events: readonly Incidence[],
  left: readonly number[],
  right: readonly number[],
  limit = 256,
) {
  if (!Number.isSafeInteger(limit) || limit < 0 || events.length > limit) return;
  if (![...left, ...right].every((k) => Number.isSafeInteger(k) && k >= 0)) return;
  const byLeft = left.map((): number[] => []);
  for (const [i, [a, b]] of events.entries()) {
    if (!Number.isInteger(a) || !Number.isInteger(b) || !byLeft[a] || right[b] == null) return;
    byLeft[a]!.push(i);
  }
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const n = sum(left);
  if (n !== sum(right) || n > events.length) return { possible: false as const, reason: 'totals' };
  let offset = events.length;
  const outlets = right.map((size) => Array.from({ length: size }, () => offset++));
  const rows = events.map(([, b], i) => [i, ...outlets[b]!]);
  const first = left.map((size, i) => {
    const row = rows.length;
    for (let k = 0; k < size; k++) rows.push(byLeft[i]!);
    return row;
  });
  const table = reserve(rows, offset);
  if (!table.exact) return { possible: false as const, reason: 'shortage', cut: table.witness() };
  const active: number[] = [], inactive: number[] = [];
  let refusal;
  for (const [i, [a]] of events.entries()) {
    if (!table.allowed(i, i)) {
      active.push(i);
      refusal ??= { event: i, assuming: false, row: i, cut: table.shortage(i, i) };
    } else if (!left[a]) {
      inactive.push(i);
    } else if (!table.allowed(first[a]!, i)) {
      inactive.push(i);
      refusal ??= { event: i, assuming: true, row: first[a]!, cut: table.shortage(first[a]!, i) };
    }
  }
  return { possible: true as const, active, inactive, size: rows.length, refusal };
}

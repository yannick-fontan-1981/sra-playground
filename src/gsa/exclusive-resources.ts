// This module is shared by placement, residual route and marginal reasoning.
// Callers establish necessity, exhaustiveness and the period of exclusivity.
// Rows and columns are anonymous local indices. Keep the domains unchanged
// for the lifetime of a reservation.
type Domains = readonly (readonly number[])[];

/** Maximum matching, including a Hall witness when matching fails.
 * Column labels are compact indices, not positions. */
export function match(choices: Domains, columns: number) {
  if (!Number.isSafeInteger(columns) || columns < 0) throw RangeError('Invalid resource count');
  for (const row of choices)
    for (const j of row)
      if (!Number.isInteger(j) || j < 0 || j >= columns) throw RangeError('Unknown resource');
  const rowOf = new Int32Array(columns).fill(-1),
    slotOf = new Int32Array(choices.length).fill(-1);
  const seen = new Uint32Array(columns);
  let size = 0;
  function assign(i: number, stamp: number): boolean {
    for (const j of choices[i]!) {
      if (seen[j] === stamp) continue;
      seen[j] = stamp;
      const other = rowOf[j]!;
      if (other >= 0 && !assign(other, stamp)) continue;
      rowOf[j] = i;
      slotOf[i] = j;
      return true;
    }
    return false;
  }
  for (let i = 0; i < choices.length; i++) if (assign(i, i + 1)) size++;
  function witness() {
    const rows = new Set<number>(),
      slots = new Set<number>();
    for (let i = 0; i < choices.length; i++) if (slotOf[i] === -1) rows.add(i);
    for (const i of rows)
      for (const j of choices[i]!) {
        slots.add(j);
        if (rowOf[j]! >= 0) rows.add(rowOf[j]!);
      }
    return { rows: [...rows], slots: [...slots] };
  }
  return { size, slotOf, rowOf, witness };
}


/** Can all *other* rows be satisfied if a given column becomes
 * unavailable? The caller must separately establish that this row is
 * eligible for the column. This also works for a hypothetical new edge. */
export function reserve(choices: Domains, count: number) {
  const { slotOf, rowOf, size, witness } = match(choices, count);
  const exact = size === choices.length;
  const possible = new Map<number, Uint8Array>();
  let incoming: number[][] | undefined;
  function residual(row: number, col: number) {
    const rest = choices.filter((_, i) => i !== row).map((a) => a.filter((c) => c !== col));
    return match(rest, count);
  }
  function allowed(row: number, col: number) {
    if (!Number.isInteger(row) || !choices[row] || !Number.isInteger(col) || col < 0 || col >= count)
      throw RangeError('Unknown demand or resource');
    if (!exact) return residual(row, col).size === choices.length - 1;
    if (slotOf[row] === col || rowOf[col] === -1) return true;
    let seen = possible.get(row);
    if (!seen) {
      seen = new Uint8Array(count);
      const q = [slotOf[row]!];
      // In a rectangular problem a displaced row may also reach a
      // previously unused column. Seed *all* free alternatives.
      if (count > choices.length)
        for (let j = 0; j < count; j++) if (rowOf[j] === -1) q.push(j);
      for (const j of q) seen[j] = 1;
      if (!incoming) {
        incoming = Array.from({ length: count }, () => []);
        for (let j = 0; j < choices.length; j++)
          for (const k of choices[j]!) incoming[k]!.push(slotOf[j]!);
      }
      for (const c of q)
        for (const linked of incoming[c]!) {
          if (!seen[linked]) {
            seen[linked] = 1;
            q.push(linked);
          }
        }
      possible.set(row, seen);
    }
    return !!seen[col];
  }
  // Materialize a verifiable negative certificate only on request. Map
  // row indices back to the original problem, retaining the same columns.
  function shortage(row: number, col: number) {
    if (allowed(row, col)) return;
    const { rows, slots } = residual(row, col).witness();
    return { rows: rows.map((i) => (i < row ? i : i + 1)), slots };
  }
  return { exact, allowed, shortage, witness, size };
}

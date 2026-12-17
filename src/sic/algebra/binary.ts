// Packed linear equations over GF(2). The bit following the last coefficient
// encodes the right-hand side. The particular solution remains valid when
// enumerating every free assignment would exceed the configured dimension.
export function solveParity<T>(controls: readonly T[], equations: readonly bigint[], maxFree = 10) {
  if (!Number.isInteger(maxFree) || maxFree < 0 || maxFree > 20)
    throw new RangeError('Invalid dimension limit');
  const variables = controls.map((_, i) => 1n << BigInt(i)),
    rhs = 1n << BigInt(controls.length);
  if (equations.some((row) => row < 0n || row >= 2n * rhs)) throw new RangeError('Invalid equation');
  const rows = [...equations];
  const pivots = new Map<number, number>();
  for (const [i, bit] of variables.entries()) {
    const rank = pivots.size;
    const pivot = rows.findIndex((row, rowIndex) => rowIndex >= rank && !!(row & bit));
    if (pivot < 0) continue;
    [rows[rank], rows[pivot]] = [rows[pivot]!, rows[rank]!];
    for (const [j, row] of rows.entries()) if (j !== rank && row & bit) rows[j] = row ^ rows[rank]!;
    pivots.set(i, rank);
  }
  if (rows.some((row) => row === rhs)) return null;
  const free = variables.filter((_, i) => !pivots.has(i));
  let best: T[] | null = null;
  const completions = free.length <= maxFree ? 2 ** free.length : 1;
  const comparedClickCounts: number[] = [];
  for (let assignment = 0; assignment < completions; assignment++) {
    let result = free.reduce((mask, bit, i) => (assignment & (1 << i) ? mask | bit : mask), 0n);
    for (const [i, row] of pivots) {
      let parity = Boolean(rows[row]! & rhs);
      for (const bit of free) if (rows[row]! & result & bit) parity = !parity;
      if (parity) result |= variables[i]!;
    }
    const moves = controls.filter((_, i) => result & variables[i]!);
    comparedClickCounts.push(moves.length);
    if (!best || moves.length < best.length) best = moves;
  }
  return {
    solution: best!,
    freeDimensions: free.length,
    comparisons: comparedClickCounts,
    minimumProved: free.length <= maxFree,
  };
}

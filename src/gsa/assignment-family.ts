// A family of square assignment problems differs from its parent by one
// cost row. The unchanged matches remain tight under the parent's dual.
// Delete the modified row's match, price it against the old columns and
// run just one augmenting path. Sibling queries never mutate the parent.
export function assignmentFamily<T>(rows: readonly T[], cost: (row: T, column: number) => number) {
  const n = rows.length;
  const owner = new Int32Array(n + 1),
    u = new Float64Array(n + 1),
    v = new Float64Array(n + 1);
  function attach(index: number, value: T, match: Int32Array, left: Float64Array, right: Float64Array) {
    const path = new Int32Array(n + 1),
      seen = new Uint8Array(n + 1),
      gap = new Float64Array(n + 1).fill(Infinity);
    match[0] = index;
    left[index] = 0;
    let col = 0;
    do {
      seen[col] = 1;
      const row = match[col]!;
      let next = 0;
      for (let j = 1; j <= n; j++)
        if (!seen[j]) {
          const residual = cost(row === index ? value : rows[row - 1]!, j - 1) - left[row]! - right[j]!;
          if (residual < gap[j]!) {
            gap[j] = residual;
            path[j] = col;
          }
          if (gap[j]! < gap[next]!) next = j;
        }
      if (!next) return false;
      const delta = gap[next]!;
      for (let j = 0; j <= n; j++) {
        if (seen[j]) {
          const r = match[j]!;
          left[r] = left[r]! + delta;
          right[j] = right[j]! - delta;
        } else gap[j] = gap[j]! - delta;
      }
      col = next;
    } while (match[col]);
    while (col) {
      const prev = path[col]!;
      match[col] = match[prev]!;
      col = prev;
    }
    return true;
  }
  for (let i = 1; i <= n; i++) if (!attach(i, rows[i - 1]!, owner, u, v)) return;
  return {
    total: 0 - v[0]!,
    replace(index: number, value: T) {
      if (!Number.isInteger(index) || index < 0 || index >= n) throw RangeError('Invalid cost row');
      const match = owner.slice(),
        left = u.slice(),
        right = v.slice();
      match[match.indexOf(index + 1, 1)] = 0;
      right[0] = right[0]! + left[index + 1]!;
      if (!attach(index + 1, value, match, left, right)) return Infinity;
      return 0 - right[0]!;
    },
  };
}

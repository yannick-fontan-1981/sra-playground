// A family of square assignment problems differs from its parent by one
// cost row. The unchanged matches remain tight under the parent's dual.
// The parent and all of its children share the search buffers.
export function assignmentFamily<T>(rows: readonly T[], cost: (row: T, column: number) => number) {
  const n = rows.length;
  const owner = new Int32Array(n + 1),
    left = new Float64Array(n + 1),
    right = new Float64Array(n + 1),
    path = new Int32Array(n + 1),
    visited = new Int32Array(n + 1),
    seen = new Uint8Array(n + 1),
    distance = new Float64Array(n + 1);

  // The initial row enters unpriced at column zero. Distances include
  // the potential changes since the start of this augmentation. Apply
  // them once, only to the visited columns, when building the parent.
  function augment(index: number, value: T, vacant: number) {
    seen.fill(0);
    distance.fill(Infinity);
    distance[0] = 0;
    let count = 0,
      col = 0;
    for (;;) {
      visited[count++] = col;
      seen[col] = 1;
      const row = col ? owner[col]! : index;
      const item = col ? rows[row - 1]! : value;
      const price = col ? left[row]! - distance[col]! : 0;
      let next = 0,
        best = Infinity;
      for (let j = 1; j <= n; j++) {
        if (seen[j]) continue;
        const residual = cost(item, j - 1) - price - right[j]!;
        if (residual < distance[j]!) {
          distance[j] = residual;
          path[j] = col;
        }
        const d = distance[j]!;
        // A free column can end the search immediately at the same cost.
        if (d < best || (d === best && (j === vacant || !owner[j]))) {
          best = d;
          next = j;
        }
      }
      if (best === Infinity) return Infinity;
      col = next;
      if (col === vacant || !owner[col]) break;
    }
    const total = distance[col]!;
    // A sibling needs only the price of rematching the vacant column.
    // Never write the parent's matching or duals during a query.
    if (vacant) return total;
    for (let k = 0; k < count; k++) {
      const j = visited[k]!;
      const row = j ? owner[j]! : index;
      const delta = total - distance[j]!;
      left[row] = left[row]! + delta;
      right[j] = right[j]! - delta;
    }
    while (col) {
      const prev = path[col]!;
      owner[col] = prev ? owner[prev]! : index;
      col = prev;
    }
    return total;
  }
  for (let i = 1; i <= n; i++) if (augment(i, rows[i - 1]!, 0) === Infinity) return;
  const slot = new Int32Array(n + 1);
  for (let j = 1; j <= n; j++) slot[owner[j]!] = j;
  const total = 0 - right[0]!;
  return {
    total,
    replace(index: number, value: T) {
      if (!Number.isInteger(index) || index < 0 || index >= n) throw RangeError('Invalid cost row');
      const row = index + 1;
      return total - left[row]! + augment(row, value, slot[row]!);
    },
  };
}

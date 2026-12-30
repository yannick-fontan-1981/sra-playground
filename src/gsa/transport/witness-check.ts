/** Independent XSB boundary check. Work from the original row lengths and
 * the case-sensitive move string. Never consult the search graph, its
 * closed leaves, reduced roots, route decoder or cached player regions. */
export function checkGridWitness(
  rows: readonly string[],
  path: string,
  requirePush = true,
): string | undefined {
  if (requirePush && !/[UDLR]/.test(path)) return 'solution has no push';
  const stride = rows.reduce((n, row) => Math.max(n, row.length), 0) + 2;
  const occupied = new Set<number>(),
    targets = new Set<number>(),
    floor = new Set<number>();
  let position = -1,
    operators = 0;
  for (const [y, row] of rows.entries()) {
    for (let x = 0; x < row.length; x++) {
      const symbol = row[x]!,
        cell = y * stride + x;
      if (symbol === '#') continue;
      floor.add(cell);
      if (symbol === '+' || symbol === '@') {
        operators++;
        position = cell;
      }
      if (symbol === '$' || symbol === '*') occupied.add(cell);
      if (symbol === '.' || symbol === '*' || symbol === '+') targets.add(cell);
    }
  }
  if (operators !== 1) return 'board has ' + operators + ' players';
  if (!occupied.size || occupied.size !== targets.size)
    return 'board has ' + occupied.size + ' boxes and ' + targets.size + ' goals';
  const deltas = [-stride, stride, -1, 1];
  for (let i = 0; i < path.length; i++) {
    const move = path[i]!;
    const d = 'udlr'.indexOf(move.toLowerCase()),
      prefix = 'move ' + i + ': ';
    if (d < 0) return prefix + 'invalid character ' + quoted(path.slice(i));
    const next = position + deltas[d]!,
      push = move === move.toUpperCase();
    if (!floor.has(next)) return prefix + 'walks into wall';
    if (push !== occupied.has(next))
      return prefix + (push ? 'push with no box' : 'walk into a box (should be a push)');
    if (push) {
      const after = next + deltas[d]!;
      if (!floor.has(after) || occupied.has(after)) return prefix + 'box blocked';
      occupied.delete(next);
      occupied.add(after);
    }
    position = next;
  }
  for (const p of occupied)
    if (!targets.has(p)) return 'box at (' + (p % stride) + ',' + Math.floor(p / stride) + ') not on a goal';
}

function quoted(rest: string) {
  const code = new TextEncoder().encode(rest)[0]!;
  const printable = String.fromCharCode(code);
  const escape: Record<number, string> = { 7: 'a', 8: 'b', 9: 't', 10: 'n', 11: 'v', 12: 'f', 13: 'r' };
  const token = escape[code]
    ? '\\' + escape[code]
    : code < 32 || (code >= 127 && code < 161)
      ? '\\x' + code.toString(16).padStart(2, '0')
      : code === 39 || code === 92
        ? '\\' + printable
        : printable;
  return "'" + token + "'";
}

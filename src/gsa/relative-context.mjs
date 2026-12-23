import { regions } from './interaction-evidence.mjs';
import { position } from './response-search.mjs';
// Direction relative to the proposed movement or to the last pointer.
// Canonicalize colors by equality, never use an absolute cell as a predicate.
export function relations(grid, history, cmd) {
  const { parts, labels } = regions(grid),
    at = position(cmd),
    prev = history.at(-1);
  const base = history[0]?.grid ?? grid;
  const moves = [null, [0, -1], [0, 1], [-1, 0], [1, 0]];
  const [dx, dy] = moves[cmd.id] ?? [0, 0];
  const facts = new Set();
  const compare = (a, b) => Math.sign(a - b);
  const q = at === undefined ? undefined : parts[labels[at]];
  if (q) {
    facts.add('recolored/' + (grid[at] !== base[at]));
    const last = prev && position(prev.cmd);
    if (last !== undefined) {
      facts.add('sameType/' + (grid[last] === grid[at]));
      facts.add('sameObject/' + (labels[last] === labels[at]));
      facts.add('relative/' + compare(at % 64, last % 64) + '/' + compare(at >> 6, last >> 6));
      facts.add('previousType/' + (prev.grid[last] === grid[at]));
    }
  }
  const selected = parts.filter((p) => p.area <= 512 && (q ? p === q : grid[p.at] !== base[p.at]));
  facts.add('affected/' + Math.min(4, selected.length));
  for (const p of selected.slice(0, 32)) {
    const peers = parts.filter((t) => t !== p && t.area <= 512);
    for (const other of peers) {
      const x = (other.at % 64) - (p.at % 64),
        y = (other.at >> 6) - (p.at >> 6);
      const aligned = dx || dy ? dx * y === dy * x : x === 0 || y === 0;
      const toward = dx || dy ? Math.sign(dx * x + dy * y) : 0;
      const tag = p.color === other.color ? 'peer' : p.area === other.area ? 'equal' : 'other';
      if (aligned) facts.add('axis/' + tag + '/' + toward);
      if (Math.abs(x) + Math.abs(y) <= 8) facts.add('near/' + tag + '/' + toward);
    }
  }
  return [...facts].sort();
}

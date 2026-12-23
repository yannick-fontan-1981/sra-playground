import { regions } from './interaction-evidence.mjs';
import { position, identity } from './response-search.mjs';
// Numeric observations, not goal tests. Share the scan between all offers.
// No game, label, palette index, absolute coordinate or eventual effect.
export function measure(grid, history) {
  const { parts, labels } = regions(grid);
  const prev = history.at(-1),
    before = prev?.grid ?? grid,
    initial = history[0]?.grid ?? grid;
  const byColor = new Map(),
    delta = [];
  let moved = 0;
  for (let i = 0; i < grid.length; i++) {
    if (before[i] !== grid[i]) delta.push(i);
    if (initial[i] !== grid[i]) moved++;
  }
  for (const p of parts) {
    const group = byColor.get(p.color) ?? [];
    group.push(p);
    byColor.set(p.color, group);
  }
  const prior = prev && position(prev.cmd);
  const dist = (p, q) => Math.abs((p % 64) - (q % 64)) + Math.abs((p >> 6) - (q >> 6));
  const dirs = [
    [0, 0],
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  const dynamics = { parts: parts.length, colors: byColor.size, change: delta.length, displaced: moved };
  const cache = new Map();
  return (cmd) => {
    const at = position(cmd),
      id = identity(cmd);
    if (cache.has(id)) return cache.get(id);
    const m = {
      ...dynamics,
      visits: history.filter((t) => identity(t.cmd) === id).length,
      depth: history.length,
    };
    if (at !== undefined) {
      const p = parts[labels[at]],
        group = byColor.get(p.color);
      m.area = p.area;
      m.copies = group.length;
      m.same = group.reduce((s, q) => s + q.area, 0);
      m.larger = group.filter((q) => q.area > p.area).length;
      m.nearest = 127;
      for (const q of group) if (p !== q) m.nearest = Math.min(m.nearest, dist(p.at, q.at));
      if (prior !== undefined) {
        m.travel = dist(at, prior);
        m.dx = Math.abs((at % 64) - (prior % 64));
        m.dy = Math.abs((at >> 6) - (prior >> 6));
        m.link = Number(grid[prior] === p.color);
        m.previousLink = Number(before[prior] === p.color);
      }
      if (delta.length) {
        m.gap = 127;
        m.affected = 0;
        for (const i of delta) {
          m.gap = Math.min(m.gap, dist(i, at));
          m.affected += Number(labels[i] === labels[at]);
        }
      }
    } else if (dirs[cmd.id] && cmd.id) {
      const [x, y] = dirs[cmd.id];
      const [a, b] = dirs[prev?.cmd.id] ?? [0, 0];
      m.heading = x * a + y * b;
      let stream = 0,
        opposed = 0,
        room = 0;
      for (const i of delta) {
        const j = i + x + 64 * y;
        if (j < 0 || j >= grid.length || dist(i, j) !== 1) continue;
        stream += Number(before[i] === grid[j] && before[j] !== grid[j]);
        opposed += Number(grid[i] === before[j] && before[j] !== grid[j]);
        room += Number(grid[i] !== grid[j]);
      }
      m.stream = stream;
      m.opposed = opposed;
      m.room = room;
    }
    cache.set(id, m);
    return m;
  };
}

import {
  cellPatchCenter,
  measureCellPatchFields,
  projectCellPatch,
  cellPatchChanges,
} from '../logos-engine/v6-cell-patch-observation.ts';
import {
  lineInsertions,
  lineWindows,
  linePlace,
  searchLines,
  NativeLineSearchWorkBoundError,
} from '../logos-engine/v6-supported-lines.ts';
import { mode, point, groups, range, only, same } from './skill-geometry.mjs';

const raw = (rows, geometry, q) => {
  const { origin, size, pitch } = geometry;
  return rows
    .slice(origin[1] + pitch[1] * q[1], origin[1] + pitch[1] * q[1] + size[1])
    .flatMap((r) => r.slice(origin[0] + pitch[0] * q[0], origin[0] + pitch[0] * q[0] + size[0]));
};
const mark = (rows, g, q) => [...new Set(raw(rows, g, q))].sort((a, b) => a - b).join(',');
const at = (grid, [x, y]) => grid[y][x];
const full = (board, role, length) =>
  lineWindows(board, length).some((line) => line.every((q) => at(board, q) === role));
const openings = (field, empty, axis) => lineInsertions(field.grid, empty, axis, 1);
const targets = (field, empty, role, length) =>
  openings(field, empty, 1).filter((q) => full(linePlace(field.grid, q, role), role, length));
function ranked(grid, role, other, empty, k, axis, depth) {
  for (; depth >= 0; depth--) {
    try {
      const [r, stats] = searchLines(grid, role, other, empty, k, axis, 1, depth, {
        maxNodes: 100000,
        includeReplyWitness: true,
      });
      return { r, nodes: stats.nodes, depth };
    } catch (e) {
      if (!(e instanceof NativeLineSearchWorkBoundError)) throw e;
    }
  }
}

// Read repeatable slots from long, equally spaced parallel rails. A partial
// patch at a corner can be an overlay. It carries no evidence for a piece.
export function slots(rows) {
  const runs = [];
  for (let x = 0; x < rows[0].length; x++) {
    let start = 0;
    for (let y = 1; y <= rows.length; y++) {
      if (rows[y]?.[x] === rows[start][x]) continue;
      if (y - start >= 8) runs.push({ x, y: start, h: y - start, v: rows[start][x] });
      start = y;
    }
  }
  const out = [];
  for (const [, list] of groups(runs, (t) => [t.y, t.h, t.v].join())) {
    for (let i = 0; i + 2 < list.length; i++) {
      const { x, y, h, v } = list[i],
        p = list[i + 1].x - x;
      if (p < 3 || (h + 1) % p !== 0 || x < p - 1) continue;
      // Reinterpreting a truncated suffix would turn an interior defect
      // into a corner. Only the maximal train of rails is a hypothesis.
      if (list[i - 1]?.x === x - p) continue;
      let j = i + 1;
      while (list[j + 1]?.x === list[j].x + p) j++;
      const w = j - i + 2,
        n = (h + 1) / p;
      if (n < 4 || w < 5 || w > 12 || n > 12 || list[j].x + p > rows[0].length) continue;
      const g = { origin: [x - p + 1, y], size: [p - 1, p - 1], pitch: [p, p], shape: [w, n] };
      const bars = range(w).flatMap((a) =>
        range(n - 1).map((b) => rows[y + p * (b + 1) - 1][g.origin[0] + a * p]),
      );
      if (new Set(bars).size !== 1) continue;
      const field = drawSlots(rows, g);
      if (!field || field.grid.flat().includes(v) || out.some((t) => same(t.geometry.origin, g.origin)))
        continue;
      out.push(field);
      i = j;
    }
  }
  return out;
}
function drawSlots(rows, g) {
  const [w, h] = g.shape;
  const grid = range(h).map((y) =>
    range(w).map((x) => {
      const a = raw(rows, g, [x, y]);
      return new Set(a).size === 1 ? a[0] : null;
    }),
  );
  const flat = grid.flat(),
    empty = mode(flat);
  if (
    empty == null ||
    new Set(flat.filter((x) => x !== null)).size > 3 ||
    flat.filter((x) => x == null).length > 1
  )
    return;
  for (let x = 0; x < w; x++) {
    let occupied = false;
    for (let y = 0; y < h; y++) {
      if (grid[y][x] === null) {
        // A partial top corner can lie at either margin of the support.
        if (y !== 0 || (x !== 0 && x !== w - 1)) return;
        grid[y][x] = empty;
      }
      if (grid[y][x] !== empty) occupied = true;
      else if (occupied) return;
    }
  }
  return { grid, geometry: g, empty };
}
function induction(scenes) {
  if (scenes.length < 2) return;
  const s = scenes[0],
    empty = s.empty;
  if (!scenes.every((t) => t.empty === empty && same(t.geometry.shape, s.geometry.shape))) return;
  const candidates = [];
  for (const own of new Set(s.grid.flat())) {
    if (own === empty) continue;
    for (let k = 3; k <= Math.min(...s.geometry.shape); k++) {
      if (scenes.every((t) => !full(t.grid, own, k) && targets(t, empty, own, k).length))
        candidates.push({ own, k, empty });
    }
  }
  return candidates.at(-1);
}

export class Lines {
  boundary() {
    this.stop = false;
    this.previous = null;
    this.visited = new Set();
    this.fields = undefined;
    this.done = new Set();
  }
  propose(b, control) {
    this.immediate = control === 'immediate';
    if (this.stop || !only(b, '67', '6')) return;
    const { rows } = b;
    if (!this.fields) this.fields = slots(rows);
    if (this.fields.length) return this.gravity(b);
    return this.free(b);
  }
  gravity({ rows }) {
    const fields = this.fields.map((t) => drawSlots(rows, t.geometry));
    if (fields.some((t) => !t)) return;
    if (!this.column) this.column = induction(fields);
    if (!this.column) return;
    const { own, empty, k } = this.column;
    let t = fields.find((f, i) => !this.done.has(i) && !full(f.grid, own, k));
    if (!t || t.empty !== empty) return;
    const colors = [...new Set(t.grid.flat())].filter((v) => v !== empty && v !== own);
    if (colors.length > 1) return;
    const other = colors[0] ?? this.column.other ?? -1;
    if (other >= 0) this.column.other = other;
    const choices = targets(t, empty, own, k);
    const { r, nodes, depth } = choices.length
      ? {
          r: choices.map((point) => ({ point, immediate_goal: true })),
          nodes: openings(t, empty, 1).length,
          depth: 0,
        }
      : ranked(t.grid, own, other, empty, k, 1, this.immediate ? 1 : 4);
    if (!r.length) return;
    const q = r[0].point,
      i = fields.indexOf(t),
      g = t.geometry;
    return {
      action: point(cellPatchCenter(g, q)),
      trace: {
        hypothesis: 'support-and-reply',
        depth,
        nodes,
        alternatives: openings(t, empty, 1).length,
        goal: r[0].immediate_goal,
        length: k,
      },
      verify: (next, won) => {
        if (won) return true;
        const result = drawSlots(next.rows, g);
        if (!result || at(result.grid, q) !== own) {
          this.stop = true;
          return false;
        }
        if (r[0].immediate_goal) this.done.add(i);
        let replies = 0;
        for (const [y, row] of t.grid.entries())
          for (const [x, value] of row.entries()) {
            if (same([x, y], q) || value === result.grid[y][x]) continue;
            if (value !== empty || result.grid[y][x] === own || ++replies > 1) {
              this.stop = true;
              return false;
            }
            this.column.other = result.grid[y][x];
          }
        return true;
      },
    };
  }
  free({ rows }) {
    let f = this.previous && projectCellPatch(rows, this.previous);
    const usable = (t) =>
      t &&
      t.geometry.shape[0] === t.geometry.shape[1] &&
      t.geometry.shape[0] >= 3 &&
      t.geometry.shape[0] <= 4;
    if (!usable(f)) f = measureCellPatchFields(rows).find(usable);
    if (!f) return;
    const g = f.geometry,
      k = g.shape[0];
    const roles = new Map();
    for (const [y, r] of f.grid.entries())
      for (const [x, v] of r.entries()) roles.set(mark(rows, g, [x, y]), v);
    const empty = this.tokens ? roles.get(this.tokens.empty) : mode(f.grid.flat());
    if (!empty && this.previous) {
      this.previous = null;
      return this.free({ rows });
    }
    if (!empty || (!this.tokens && (new Set(f.grid.flat()).size !== 1 || g.pitch[0] <= g.size[0]))) return;
    const own = roles.get(this.tokens?.own) ?? 'self',
      other = roles.get(this.tokens?.other) ?? 'reply';
    if (f.grid.flat().some((v) => v !== empty && v !== own && v !== other)) return;
    const free = openings(f, empty, null);
    if (!free.length || full(f.grid, own, k) || full(f.grid, other, k)) {
      if (this.previous) {
        this.previous = null;
        return this.free({ rows });
      }
      return;
    }
    const { r, nodes, depth } = ranked(
      f.grid,
      own,
      other,
      empty,
      k,
      null,
      this.immediate ? 1 : Math.min(free.length - 1, 6),
    );
    const key = g.origin.join() + ':' + f.grid.flat().join();
    const choice = r.find((t) => !this.visited.has(key + t.point.join()));
    if (!choice) return;
    const q = choice.point;
    this.visited.add(key + q.join());
    return {
      action: point(cellPatchCenter(g, q)),
      trace: {
        hypothesis: 'insertion-and-reply',
        nodes,
        depth,
        alternatives: r.length,
        goal: choice.immediate_goal,
        reply: choice.reply_forecast,
      },
      verify: (next, won) => {
        if (won) return true;
        const h = projectCellPatch(next.rows, g);
        const deltas = h && cellPatchChanges(f, h);
        const local = deltas?.find((d) => same(d.slice(0, 2), q));
        const reply = deltas?.find((d) => d !== local);
        if (
          local &&
          reply &&
          deltas.length === 2 &&
          local[2] === empty &&
          reply[2] === empty &&
          local[3] !== reply[3]
        ) {
          const learned = {
            own: mark(next.rows, g, q),
            other: mark(next.rows, g, reply),
            empty: mark(rows, g, q),
          };
          if (new Set(Object.values(learned)).size !== 3) {
            this.stop = true;
            return false;
          }
          if (this.tokens && Object.keys(learned).some((k) => learned[k] !== this.tokens[k])) {
            this.stop = true;
            return false;
          }
          this.tokens = learned;
          this.previous = g;
          return true;
        }
        this.previous = null;
        if (!this.tokens) this.stop = true;
        return false;
      },
    };
  }
}

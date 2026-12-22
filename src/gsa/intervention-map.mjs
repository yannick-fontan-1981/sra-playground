import { contrast } from './branch-contrast.mjs';
import { outcome } from './opening-laws.mjs';
const sameSize = (a, b) => a.length === b.length && a.every((r, i) => r.length === b[i].length);
// Only compare alternatives that retain the same coordinate frame. The
// official transition is audited independently, even for a lost track.
export function deltas(block, commands) {
  const frame = block.origin.frame;
  const rows = block.results.map((r, i) => {
    const next = r?.comparable && sameSize(frame, r.frame) ? r.frame : null;
    return {
      i,
      next,
      actual: next ? Object.fromEntries(outcome(frame, next)) : null,
      changed: 0,
      differential: 0,
      exclusive: 0,
      remote: 0,
      near: 0,
      roles: [],
    };
  });
  const valid = rows.filter((t) => t.next),
    points = valid.filter((t) => commands[t.i].id === 6);
  let common = 0,
    variable = 0;
  if (valid.length >= 2) {
    for (let y = 0; y < frame.length; y++)
      for (let x = 0; x < frame[y].length; x++) {
        const original = frame[y][x],
          values = valid.map((t) => t.next[y][x]);
        const same = values.every((v) => v === values[0]);
        if (same && values[0] !== original) common++;
        if (!same) variable++;
        const only = values.filter((v) => v !== original).length === 1;
        for (const t of valid)
          if (t.next[y][x] !== original) {
            t.changed++;
            if (!same) t.differential++;
            if (only) t.exclusive++;
          }
        if (points.length < 2) continue;
        const changed = points.filter((t) => t.next[y][x] !== original);
        if (changed.length !== 1) continue;
        const t = changed[0],
          p = commands[t.i].data;
        if (Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) >= 4) t.remote++;
        else t.near++;
      }
  }
  for (const r of valid)
    for (const k of Object.keys(r.actual)) {
      const e = contrast(rows, r.i, k);
      if (e?.specific) r.roles.push({ key: k, v: e.v, rest: e.rest, complete: e.complete });
    }
  return { common, variable, n: valid.length, clicks: points.length, rows: rows.map(({ next, ...r }) => r) };
}
export function windows(a, b) {
  const transitions = [];
  const comparable = [];
  for (let i = 0; i < a.results.length; i++) {
    const x = a.results[i],
      y = b.results[i];
    if (!x?.comparable || !y?.comparable || !sameSize(x.frame, y.frame)) continue;
    comparable.push(i);
  }
  for (const [j, i] of comparable.entries())
    for (const k of comparable.slice(j + 1)) {
      const before = a.results[i].frame,
        other = a.results[k].frame;
      const after = b.results[i].frame,
        second = b.results[k].frame;
      if (!sameSize(before, other)) continue;
      let n = 0,
        m = 0,
        different = false;
      for (let y = 0; y < before.length; y++)
        for (let x = 0; x < before[y].length; x++) {
          const u = before[y][x],
            v = other[y][x],
            p = after[y][x],
            q = second[y][x];
          if (u !== v) n++;
          if (p !== q) m++;
          if ((u !== v || p !== q) && (u !== p || v !== q)) different = true;
        }
      const status = !n && !m ? 'none' : !n ? 'open' : !m ? 'closed' : different ? 'modified' : 'stable';
      transitions.push({ i, k, n, m, status });
    }
  return { silent: a.origin.digest === b.origin.digest, transitions };
}

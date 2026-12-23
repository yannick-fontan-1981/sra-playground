import { dirs, parts } from './causal-relations.mjs';
import { only, mode, move, range, same, groups } from './skill-geometry.mjs';
const distance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const shifted = ([x, y], [dx, dy], stride = 1) => [x + dx * stride, y + dy * stride];

function room(rows) {
  const regions = parts(rows);
  const floor = mode(rows.flat());
  const frames = regions.filter(
    (t) => t.w >= 3 && t.w === t.h && t.size === 4 * (t.w - 1) && t.ink !== floor,
  );
  if (frames.length !== 1) return;
  const a = frames[0],
    pitch = a.w;
  const cells = regions.filter(
    (t) =>
      (t.x - a.x) % pitch === 0 &&
      (t.y - a.y) % pitch === 0 &&
      t.w % pitch === 0 &&
      t.h % pitch === 0 &&
      t.ink !== floor,
  );
  const evidence = groups(
    cells.filter((t) => t.size === t.w * t.h),
    (t) => t.ink,
  )
    .map(([ink, list]) => ({ ink, area: list.reduce((s, t) => s + t.size, 0) }))
    .sort((a, b) => b.area - a.area);
  if (evidence.length < 3 || evidence[0].area <= evidence[1].area) return;
  const lo = (c) => Math.min(...cells.map((t) => t[c]));
  const hi = (c, s) => Math.max(...cells.map((t) => t[c] + t[s]));
  const w = (hi('x', 'w') - lo('x')) / pitch,
    h = (hi('y', 'h') - lo('y')) / pitch;
  if (Math.min(w, h) < 4 || Math.max(w, h) > 20) return;
  return { origin: [lo('x'), lo('y')], pitch, w, h, floor, wall: evidence[0].ink, outline: a.ink };
}
function read(rows, g) {
  let actor;
  const open = new Set(),
    others = [];
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const [l, t] = shifted(g.origin, [x, y], g.pitch);
      const a = rows.slice(t, t + g.pitch).map((row) => row.slice(l, l + g.pitch)),
        q = [x, y];
      if (new Set(a.flat()).size === 1) {
        if (a[0][0] === g.floor) open.add(q.join());
        else if (a[0][0] !== g.wall) others.push(q);
      } else if (
        a.every((r, i) => r.every((v, j) => (i * j !== 0 && Math.max(i, j) < g.pitch - 1) || v === g.outline))
      ) {
        if (actor) return;
        actor = q;
      }
    }
  if (actor && others.length) return { actor, others, open };
}

// Compare paths without revisiting a cell under a static exposure model.
// Future motion remains uncertain. Only the first action is executed.
export function refuge(scene, depth = 4) {
  const { actor, others, open } = scene;
  const tried = new Set([actor.join()]);
  let nodes = 0;
  function imagine(at, horizon) {
    const routes = [];
    for (let i = 1; i < dirs.length; i++) {
      const to = shifted(at, dirs[i]),
        k = to.join();
      if (!open.has(k) || tried.has(k)) continue;
      nodes++;
      let risk = 0;
      for (const rival of others) {
        const d = distance(to, rival);
        risk += d <= 1 ? 10 : 1 / (d * d);
      }
      tried.add(k);
      const future = horizon === 1 ? 0 : (imagine(to, horizon - 1)[0]?.risk ?? 20);
      tried.delete(k);
      routes.push({ i, to, risk: risk + 0.45 * future });
    }
    return routes.sort((a, b) => a.risk - b.risk);
  }
  const routes = imagine(actor, depth);
  return { routes, nodes };
}
export class Refuge {
  boundary() {
    this.layout = null;
    this.mismatch = 0;
  }
  propose(b, control) {
    if (!only(b, '12347', '1234') || this.mismatch >= 2) return;
    this.layout ??= room(b.rows);
    if (!this.layout) return;
    const s = read(b.rows, this.layout);
    if (!s) return;
    const depth = control === 'immediate' ? 1 : Math.min(4, b.left);
    const { nodes, routes } = refuge(s, depth);
    const best = routes[0];
    if (!best) return;
    return {
      action: move(best.i),
      trace: {
        hypothesis: 'preserve-distance',
        nodes,
        depth,
        alternatives: routes.length,
        risk: +best.risk.toFixed(4),
      },
      verify: (next, won) => {
        if (won) return true;
        let a = read(next.rows, this.layout);
        if (!a) {
          // The occupied bounding rectangle may underestimate the reachable floor.
          const g = this.layout;
          const frames = parts(next.rows).filter(
            (t) => t.w === g.pitch && t.h === g.pitch && t.size === 4 * (g.pitch - 1) && t.ink === g.outline,
          );
          if (frames.length !== 1) return false;
          const { x, y } = frames[0],
            to = [(x - g.origin[0]) / g.pitch, (y - g.origin[1]) / g.pitch];
          if (!to.every(Number.isInteger)) return false;
          const dx = Math.max(0, g.origin[0] - x),
            dy = Math.max(0, g.origin[1] - y);
          const wide = {
            ...g,
            origin: [g.origin[0] - dx, g.origin[1] - dy],
            w: Math.max(g.w + dx / g.pitch, to[0] + 1),
            h: Math.max(g.h + dy / g.pitch, to[1] + 1),
          };
          const projected = read(next.rows, wide);
          if (projected && same(shifted(wide.origin, projected.actor, g.pitch), [x, y])) {
            this.layout = wide;
            this.mismatch = 1;
            return false;
          }
        }
        const ok = !!a && same(a.actor, best.to);
        this.mismatch = ok ? 0 : this.mismatch + 1;
        return ok;
      },
    };
  }
}

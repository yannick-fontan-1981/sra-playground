import {
  retainedReductionScene,
  reductionGeometry,
  reductionPoint,
} from '../logos-engine/v6-invited-reduction.ts';
import { parts } from './causal-relations.mjs';
import { only, point, mode, groups } from './skill-geometry.mjs';
import { plan } from './skill-planning.mjs';
const key = JSON.stringify;
const sign = (bodies) =>
  [...bodies]
    .map(([k, v]) => k + ':' + key(v))
    .sort()
    .join('/');
const shift = ([x, y], [dx, dy], d) => key([x + dx * d, y + dy * d]);
const allowed = (s, base, bodies) =>
  new Set([...s.cells].filter(([k, sq]) => !bodies.has(k) && !base.has(mode(sq.flat()))).map(([k]) => k));
const parity = (k) => JSON.parse(k).reduce((a, b) => a + b) % 2;

// A hollow token must reveal the floor inside the mask. A single
// oriented corner is unreliable at the boundary of adjacent cells.
export function hollow(cut, mask, floors) {
  const corners = new Set([cut[0][0], cut[0].at(-1), cut.at(-1)[0], cut.at(-1).at(-1)]);
  return mask.some(([y, x]) => {
    const v = cut[y + 1][x + 1];
    return floors.has(v) && corners.has(v);
  });
}
// An empty outline repeated in two places competes with the interpretation
// as a movable body. A sample in a margin can also occur inside a floor.
function infer(s, rows) {
  const all = [...s.bodies],
    paired = new Map(),
    except = new Map();
  const bases = new Set([...s.cells].filter(([k]) => !s.bodies.has(k)).map(([, a]) => mode(a.flat())));
  for (const [, t] of groups(all, ([, body]) => key(body))) {
    if (t.length !== 2) continue;
    if (
      !t.every(([k]) => {
        const a = s.cells.get(k);
        return hollow(a, s.mask, bases);
      })
    )
      continue;
    for (const [k, v] of t) {
      except.set(k, v);
      paired.set(k, t.find(([j]) => j !== k)[0]);
    }
  }
  const bodies = all.filter(([k]) => !paired.has(k));
  const rank = mode(bodies, ([, v]) => v[1]);
  const inks = new Set(bodies.map(([, v]) => v[0]));
  const samples = parts(rows).filter(
    (t) => t.size === t.w * t.h && t.y + t.h < s.origin[1] && t.h >= 2 && !bases.has(t.ink),
  );
  const matches = [];
  for (const [k, sq] of s.cells) {
    if (s.bodies.has(k) || new Set(sq.flat()).size < 3) continue;
    const colors = s.mask.map(([y, x]) => sq[y + 1][x + 1]);
    for (const ink of new Set(colors)) {
      if (!samples.some((t) => t.ink === ink) || inks.has(ink)) continue;
      if (colors.filter((a) => a === ink).length >= 2) matches.push({ k, ink });
    }
  }
  const paint = matches.length === 1 ? matches[0] : null;
  const badge = samples.filter((t) => inks.has(t.ink) && t.w > 2 * s.pitch);
  const goal = paint?.ink ?? (badge.length === 1 && inks.size > 1 ? badge[0].ink : null);
  const diagonal = new Set(bodies.map(([k]) => parity(k))).size === 1;
  const dirs = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++) if (diagonal ? x && y : x || y) dirs.push([x, y]);
  return { dirs, rank, bases, paired, except, paint, goal };
}
function facts(scene, h) {
  const bodies = new Map(scene.bodies);
  for (const [k, v] of h.except) if (key(bodies.get(k)) === key(v)) bodies.delete(k);
  if (h.paint) {
    const { k, ink } = h.paint,
      a = scene.cells.get(k);
    if (!bodies.has(k) && scene.mask.every(([r, c]) => a[r + 1][c + 1] === ink)) bodies.set(k, [ink, h.rank]);
  }
  return bodies;
}
export function captureSearch(s, h, start, available, left, ignore = new Set(), immediate = false) {
  const initial = sign(start.bodies);
  return plan(start, {
    left,
    limit: 6000,
    id: (t) => sign(t.bodies) + ';' + t.focus,
    goal: ({ bodies }) =>
      immediate
        ? bodies.size < start.bodies.size
        : h.goal == null
          ? bodies.size === 1
          : [...bodies.values()].every((v) => v[0] === h.goal),
    estimate: ({ bodies }) => (immediate ? 0 : h.goal == null ? bodies.size - 1 : 0),
    expand: ({ bodies, focus }, cost) => {
      const arcs = [];
      for (const [origin, v] of bodies) {
        const here = JSON.parse(origin),
          extended = v[1] !== h.rank;
        for (const d of h.dirs) {
          let victim;
          for (let a = 1; extended || a <= 2; a++) {
            const click = shift(here, d, a);
            if (!s.cells.has(click)) break;
            if (bodies.has(click)) {
              if (victim) break;
              victim = click;
              continue;
            }
            if (!victim) continue;
            const end = h.paired.get(click) ?? click;
            if (end !== origin && end !== victim && bodies.has(end)) continue;
            const selected = focus === origin;
            if (
              !cost &&
              ((selected && !available.has(click)) || ignore.has(initial + ':' + (selected ? click : origin)))
            )
              continue;
            const after = new Map(bodies);
            after.delete(origin);
            after.delete(victim);
            after.set(end, h.paint?.k === end ? [h.paint.ink, v[1]] : v);
            arcs.push({
              origin,
              click,
              victim,
              end,
              extended,
              cost: selected ? 1 : 2,
              state: { bodies: after, focus: end },
            });
          }
        }
      }
      return arcs;
    },
  });
}
export class Capture {
  boundary() {
    this.geometry = null;
    this.focus = null;
    this.avoid = new Set();
    this.stop = false;
  }
  async propose(b, control) {
    if (this.stop || !only(b, '67', '6')) return;
    const s = await retainedReductionScene(b.rows, this.geometry);
    if (!s || s.bodies.size < 2 || s.bodies.size > 16 || s.cells.size > 160) return;
    if (!this.geometry) {
      if (s.bodies.size < 4 || new Set([...s.bodies.keys()].map(parity)).size !== 1) return;
      this.geometry = reductionGeometry(s);
      this.h = infer(s, b.rows);
    }
    const h = this.h,
      bodies = facts(s, h),
      available = allowed(s, h.bases, bodies);
    const result = captureSearch(
      s,
      h,
      { bodies, focus: this.focus },
      available,
      b.left,
      this.avoid,
      control === 'immediate',
    );
    const a = result.path?.[0];
    if (!a) return;
    const moving = this.focus === a.origin,
      click = moving ? a.click : a.origin;
    const trace = {
      hypothesis: moving ? 'remove-and-move' : 'select-and-expose',
      nodes: result.nodes,
      alternatives: result.alternatives,
      length: result.cost,
      reach: a.extended,
      transport: h.paired.has(a.click),
      convert: h.paint?.k === a.end,
    };
    return {
      action: point(reductionPoint(s, JSON.parse(click))),
      trace,
      verify: async (next, won) => {
        if (won) return true;
        const n = await retainedReductionScene(next.rows, this.geometry);
        if (!n) {
          this.stop = true;
          return false;
        }
        const arrived = facts(n, h),
          marked = allowed(n, h.bases, arrived);
        if (moving && sign(arrived) === sign(a.state.bodies)) {
          this.focus = marked.size ? a.end : null;
          this.avoid.clear();
          return true;
        }
        if (!moving && marked.has(a.click) && sign(arrived) === sign(bodies)) {
          this.focus = a.origin;
          return true;
        }
        this.avoid.add(sign(bodies) + ':' + click);
        this.focus = !moving && marked.size ? a.origin : null;
        if (sign(arrived) !== sign(bodies)) this.stop = true;
        return false;
      },
    };
  }
}

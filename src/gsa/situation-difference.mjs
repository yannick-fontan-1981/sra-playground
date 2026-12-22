import { equal } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';
const same = (a, b) => a.every((x, i) => x === b[i]);
const plus = (a, b) => a.map((z, i) => z + b[i]);
const minus = (a, b) => a.map((z, i) => z - b[i]);
const norm = (v) => Math.abs(v[0]) + Math.abs(v[1]);
// Contrast two states in coordinates relative to the same tracked role.
// Distinguish changed support on the route from a change elsewhere.
export function contrast(now, past, base, v, duplicate) {
  const [x, y, u, w] = now.box;
  const [a, b] = past.box;
  const tile = (i, j) => now.frame[y + j]?.[x + i];
  const old = (i, j) => past.frame[b + j]?.[a + i];
  function patch(offset, radius = 0) {
    for (let j = -radius; j <= w - y + radius; j++)
      for (let i = -radius; i <= u - x + radius; i++) {
        const l = i + offset[0],
          k = j + offset[1];
        if (tile(l, k) !== old(l, k)) return false;
      }
    return true;
  }
  const place = same(now.box, past.box),
    origin = [0, 0];
  const delta = [x - a, y - b];
  const motion = now.step && past.step ? equal(now.step, past.step) : null;
  const outside = (off) =>
    x + off[0] < 0 || y + off[1] < 0 || u + off[0] >= now.frame[0].length || w + off[1] >= now.frame.length;
  return {
    place,
    identical: now.scene === past.scene,
    halo: patch(origin, 1),
    around: patch(origin, 2),
    localTarget: patch(base),
    alternativeTarget: patch(v),
    localMargin: patch(base, 1),
    alternativeMargin: patch(v, 1),
    sameMotion: motion,
    stationary: now.step ? !moves(now.step) : null,
    samePrevious: now.previous == null || past.previous == null ? null : now.previous === past.previous,
    sameTwo: now.two == null || past.two == null ? null : now.two === past.two,
    consecutive: now.i === past.i + 1,
    even: (now.i - past.i) % 2 === 0,
    point: now.point,
    localMoves: !!moves(base),
    proposedMoves: !!moves(v),
    localOutside: outside(base),
    alternativeOutside: outside(v),
    repeatedProposal: duplicate,
    sameScale: norm(v) === norm(base),
    opposite: equal(plus(base, v), origin),
    returns: equal(plus(delta, v), origin),
    previousDestination: equal(minus(v, delta), base),
    aligned: delta[0] * v[1] === delta[1] * v[0],
    closer: norm(plus(delta, v)) < norm(delta),
  };
}
export class SituationMemory {
  constructor() {
    this.histories = new Map();
  }
  key(snapshot) {
    return JSON.stringify([snapshot.id, snapshot.action]);
  }
  before(s, B) {
    if ('actual' in s) throw Error('future outcome');
    const past = this.histories.get(this.key(s)) ?? [];
    const sameView = past.filter((p) => p.scene === s.scene && same(p.box, s.box));
    const distinct = new Map(sameView.map((p) => [p.v.join(), p]));
    const recent = past
      .filter((p) => s.i - p.i <= 32)
      .slice(-3)
      .reverse();
    const options = [];
    for (const p of recent) {
      if (equal(p.v, B) || options.some((o) => equal(o.v, p.v))) continue;
      const support = recent.filter((q) => equal(q.v, p.v)).length;
      const t = contrast(s, p, B, p.v, support >= 2);
      if (t.alternativeOutside) continue;
      options.push({ v: p.v, i: p.i, t });
    }
    return { ambiguous: distinct.size > 1, match: distinct.size === 1 ? sameView.at(-1).v : null, options };
  }
  observe(s, v) {
    const k = this.key(s);
    if (!this.histories.has(k)) this.histories.set(k, []);
    const h = this.histories.get(k);
    if (h.at(-1)?.i >= s.i) throw Error('non-causal update');
    h.push({ ...s, v });
  }
}

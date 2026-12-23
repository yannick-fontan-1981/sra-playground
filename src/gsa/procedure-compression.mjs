import { anchors, nominate } from './interaction-conditions.mjs';
import { estimate } from './action-contrast.mjs';
const same = (p, q) => p.x === q.x && p.y === q.y;
const near = (p, d) =>
  d.some((q) => Math.abs(p.point.x - q.x) <= p.width && Math.abs(p.point.y - q.y) <= p.height);
const like = (p, q) =>
  p.width === q.width && p.height === q.height && p.color === q.color && p.shape[3] === q.shape[3];
// A background tick is a conjecture, not an erasure of time in the game.
// Require two distinct commands and two identical visible transitions.
export function background(tests, commands, delta) {
  if (tests.length !== 2 || !delta?.length) return [];
  const [a, b] = tests.map((r) => r.events);
  if (a.length < 2 || b.length < 2 || a[0].i === b[0].i) return [];
  for (const k of [0, 1]) {
    if (!a[k].effect?.n || a[k].after !== b[k].after || a[k].state !== b[k].state) return [];
    for (const e of [a[k], b[k]]) {
      const p = commands[e.i]?.data;
      if (!p || delta.some((q) => same(p, q))) return [];
    }
  }
  return delta;
}
export function anticipate(p, options, history, tick) {
  // Never fabricate a positive response. Reuse a paid background sample or
  // the empty response of indistinguishable inert peers in the current state.
  if (tick.length && !near(p, tick)) {
    const family = options.filter((q) => p.width === q.width && p.height === q.height);
    if (family.length >= 3 && 2 * family.filter((q) => like(p, q)).length > family.length)
      return { kind: 'common', delta: tick };
  }
  const silent = [];
  for (let j = history.length - 1; j >= 0; j--) {
    const e = history[j];
    if (e.delta.length) break;
    if (!e.virtual && like(p, e) && !silent.some((q) => same(q, e.point))) silent.push(e.point);
  }
  if (silent.length >= 2) return { kind: 'silent', delta: [] };
  return null;
}
// Optional experimental recovery. Pool reflected controls of identical size
// to avoid using the half-pixel rounding of the descriptor as a tie-break.
export function pairedScores(pool, frame, model, mirror = true) {
  const votes = pool.map((p) => estimate(p.shape, model));
  const w = frame[0].length,
    h = frame.length;
  return pool.map((p, i) => {
    const twin = mirror
      ? pool.findIndex(
          (q, j) =>
            j !== i &&
            q.width === p.width &&
            q.height === p.height &&
            ((q.point.y === p.point.y && Math.abs(q.point.x + p.point.x - (w - 1)) <= 1) ||
              (q.point.x === p.point.x && Math.abs(q.point.y + p.point.y - (h - 1)) <= 1)),
        )
      : -1;
    const t = votes[i],
      other = votes[twin];
    return {
      p,
      estimate: other
        ? { active: (t.active + other.active) / 2, from: [...new Set(t.from.concat(other.from))] }
        : t,
    };
  });
}
export function selectPoint(frame, history, library, model, tick, arm = 'joint', paired = false) {
  const options = anchors(frame, history);
  const ordinary = nominate(options, history, library, 'analogy');
  if (!ordinary) return null;
  const played = history.filter((t) => !t.virtual),
    last = played.at(-1);
  const compress = !['real', 'localReal'].includes(arm);
  const repair = arm !== 'compress';
  const local = ['local', 'localReal', 'edge', 'untrained'].includes(arm);
  let decision = ordinary;
  if (repair && last?.why === 'probe' && last.distal && arm !== 'once') {
    const repeat = options.find((p) => same(last.point, p.point) && like(p, last));
    if (repeat) decision = { p: repeat, from: last.from, why: 'probe' };
  }
  // Do not abandon an observed productive route after a single late miss.
  const early =
    paired && arm !== 'late' && tick.length && !history.length && !anticipate(ordinary.p, options, [], tick);
  if (repair && (early || (played.length && played.every((e) => !e.delta.length)))) {
    const pool = options.filter((q) => !history.some((e) => same(q.point, e.point)));
    if (pool.length) {
      const ordered = local
        ? pool.map((p) => ({ p, estimate: null }))
        : pairedScores(pool, frame, model, paired && arm !== 'separate');
      if (arm === 'edge')
        ordered.sort(
          (a, b) => Math.min(a.p.shape[14], a.p.shape[15]) - Math.min(b.p.shape[14], b.p.shape[15]),
        );
      if (!local)
        ordered.sort((a, b) => (arm === 'reverse' ? -1 : 1) * (b.estimate.active - a.estimate.active));
      const best = ordered[0];
      decision = { p: best.p, from: best.estimate?.from ?? [], why: 'probe', expect: best.estimate?.active };
    }
  }
  const { p } = decision;
  const skip =
    compress &&
    decision.why !== 'probe' &&
    !history.some((e) => e.virtual && same(e.point, p.point)) &&
    history.filter((e) => e.virtual).length < 8
      ? anticipate(p, options, history, tick)
      : null;
  return { ...decision, skip: skip || null };
}
export function outcome(p, delta, tick) {
  return { distal: delta.length > tick.length && !near(p, delta) };
}
export const pairedPoint = (...args) => selectPoint(...args, true);

import { deltas } from './intervention-map.mjs';
import { clocks, holds, induceFinish } from './finish-programs.mjs';
import { shift } from './effect-laws.mjs';

// Local indices are deliberately absent from signatures. A binding preserves
// command type, distinct roles and equality of repeated actions.
export function describeControls(block, commands) {
  const { rows } = deltas(block, commands);
  const scale = Math.max(1, ...rows.map((r) => r.changed));
  return rows.map((r, i) => ({
    type: commands[i].data ? 'point' : commands[i].id <= 4 ? 'direction' : 'other',
    features: [
      Number(r.changed > 0),
      r.changed / scale,
      r.differential / scale,
      r.exclusive / scale,
      Number(r.roles.length > 0),
      Number(r.remote > 0),
      Number(r.near > 0),
    ],
  }));
}
const diff = (a, b) =>
  a.features.reduce((sum, x, j) => sum + Math.abs(x - b.features[j]), 0) / a.features.length;
export function assignments(roles, source, target) {
  let maps = [{ map: {}, cost: 0 }];
  for (const i of roles) {
    maps = maps
      .flatMap(({ map, cost }) =>
        target.flatMap((v, j) =>
          v.type !== source[i].type || Object.values(map).includes(j)
            ? []
            : [{ map: { ...map, [i]: j }, cost: cost + diff(source[i], v) }],
        ),
      )
      .sort((a, b) => a.cost - b.cost)
      .slice(0, 32);
  }
  return maps.slice(0, 4);
}
export function instantiate(sources, fold, controls) {
  const plans = [];
  for (const s of sources) {
    if (s.fold === fold || s.split !== 'development') continue;
    for (const seed of s.seeds) {
      const roles = [...new Set(seed)];
      for (const { map, cost } of assignments(roles, s.controls, controls)) {
        const seq = seed.map((i) => map[i]),
          end = seq.at(-1);
        const rows = s.rows
          .filter((r) => r.i === seed.at(-1) && r.path.every((k) => map[k] != null))
          .map((r) => ({ path: r.path.map((k) => map[k]), i: end, pass: r.pass }));
        const rule = induceFinish(rows, end);
        if (!rule?.clauses.length) continue;
        const need = rule.clauses.find((c) => holds(c, clocks(seq.slice(0, -1), end)));
        if (!need) continue;
        plans.push({ fold: s.fold, seq, need, cost: cost / roles.length });
      }
    }
  }
  return plans.sort((a, b) => a.cost - b.cost || a.seq.length - b.seq.length);
}
export function displaced(a, b) {
  return [...a.colors.keys()].some((k) => shift(a, b, k)?.some((x) => x !== 0));
}
// Recognise a prefix, project the remaining condition from the real local
// history and keep a proposal only if its preparation actually satisfies it.
export class ProgramPolicy {
  constructor(programs, arm) {
    this.programs = programs;
    this.arm = arm;
    this.failed = new Set();
    this.active = null;
    this.moving = false;
  }
  decide(path, state, legal, scored, baseline, events) {
    const backup = { i: baseline, baseline, kind: 'amplitude' };
    if (this.arm === 'amplitude') return backup;
    const used = (i) => events.some((e) => e.state === state && e.i === i);
    const last = path.at(-1);
    const canContinue = this.moving && legal.includes(last) && !used(last);
    if (this.arm === 'momentum') return canContinue ? { ...backup, kind: 'momentum', i: last } : backup;
    const revise = this.arm !== 'static';
    const available = (p, tail) =>
      !this.failed.has(p) &&
      tail.length <= 8 - path.length &&
      legal.includes(tail[0]) &&
      (!revise || !used(tail[0]));
    const emit = (p, tail, kind) => {
      const i = this.arm === 'endOnly' ? tail.at(-1) : tail[0];
      if (!legal.includes(i)) return backup;
      this.active = { p, tail };
      return { kind, i, baseline, plan: tail, need: p.need, fold: p.fold, cost: p.cost };
    };
    if (this.active) {
      const { p, tail } = this.active;
      this.active = null;
      if (available(p, tail)) return emit(p, tail, 'continue');
    }
    const options = [];
    for (const p of this.programs) {
      if (this.failed.has(p)) continue;
      const n = p.seq.length;
      for (let j = Math.min(path.length, n - 1); j > 0; j--) {
        if (!path.slice(-j).every((x, k) => p.seq[k] === x)) continue;
        const tail = p.seq.slice(j),
          i = tail[0];
        if (!available(p, tail)) continue;
        if (!holds(p.need, clocks(path.concat(tail.slice(0, -1)), tail.at(-1)))) continue;
        const sustain = canContinue && i === last;
        const launch =
          events.at(-1).state === state || events.some((e) => e.state === state && e.i === baseline);
        if (this.arm !== 'free' && !sustain && !launch && i !== baseline) continue;
        const r = scored.find((t) => t.i === i);
        const explore = this.arm !== 'noDispute' && path.length <= 3 ? 0.45 * r.spread : 0;
        const value = j / n - p.cost + 0.3 * r.mean + explore + Number(sustain);
        options.push({ p, tail, value });
        break;
      }
    }
    const best = options.sort((a, b) => b.value - a.value)[0];
    return best ? emit(best.p, best.tail, 'launch') : backup;
  }
  observe(before, after, e) {
    this.moving = !!after && displaced(before, after);
    if (!this.active || !after) return;
    const { p, tail } = this.active;
    if (this.arm === 'endOnly' || tail.length === 1 || (this.arm !== 'static' && e.state === e.after)) {
      if (this.arm !== 'static') this.failed.add(p);
      this.active = null;
    } else this.active = { p, tail: tail.slice(1) };
  }
}

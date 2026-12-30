import { match, Sides } from './distances.ts';
import type { World } from './world.ts';
import type { Resolved } from './options.ts';
import { ordered } from './world.ts';

export type Placement = { from: number; to: number; until: number };

/** Exact single-load reach with a prefix of permanent assignments removed.
 * Choices are kept separately for distinct sides of each articulation. */
type Stage = { site: number; anchor: number }[][];
export function hallLevel(w: World, fixed: number[], side: boolean, prior?: Stage) {
  const stage: Stage | undefined = prior ? Array.from({ length: w.goals.length }, () => []) : undefined;
  const mask = w.mask(fixed),
    sides = new Sides(w, fixed);
  const rows: number[][] = Array.from({ length: w.size }, () => []);
  const options = new Map<number, number[]>();
  for (const [j, g] of w.goals.entries()) {
    if (mask[g]) continue;
    rows[g]!.push(j);
    for (const p of sides.routes(g, undefined, true, undefined, false, prior?.[j])) {
      stage?.[j]!.push({ site: p.site, anchor: p.anchor });
      const row = rows[p.site]!;
      if (row.at(-1) !== j) row.push(j);
      if (!side) continue;
      const code = p.site * w.size + p.anchor;
      let values = options.get(code);
      if (!values) options.set(code, (values = []));
      values.push(j);
    }
  }
  const split = new Uint8Array(w.size);
  if (side)
    for (const p of w.cells)
      if (!mask[p]) {
        const group = sides.get(p);
        let min = -1;
        for (let j = 0; j < w.degree; j++) {
          const q = w.next(p, j);
          if (q < 0 || mask[q]) continue;
          if (min < 0) min = group[q]!;
          if (group[q] !== min) split[p] = 1;
        }
      }
  const empty: number[] = [];
  function row(p: number, player: number) {
    if (player >= 0 && split[p]) {
      const anchor = sides.get(p)[player]!;
      if (anchor >= 0) {
        for (let j = 0; j < w.degree; j++) {
          if (sides.get(p)[w.next(p, j)] === anchor) return options.get(p * w.size + anchor) ?? empty;
        }
      }
    }
    return rows[p]!;
  }
  function deficit(items: readonly number[], player: number) {
    const loose = items.filter((p) => !mask[p]).map((p) => row(p, player));
    return loose.length - match(loose, w.goals.length).size;
  }
  function replacing(items: readonly number[], player: number, index: number) {
    const loose = items.filter((p, i) => i !== index && !mask[p]).map((p) => row(p, player));
    const { size, rowOf, slotOf } = match(loose, w.goals.length);
    const free = new Uint8Array(w.goals.length);
    for (let j = 0; j < w.goals.length; j++) if (rowOf[j]! < 0 && !mask[w.goals[j]!]) free[j] = 1;
    let change = true;
    while (change) {
      change = false;
      for (let i = 0; i < loose.length; i++) {
        const j = slotOf[i]!;
        if (j >= 0 && !free[j] && loose[i]!.some((k) => free[k])) {
          free[j] = 1;
          change = true;
        }
      }
    }
    return (at: number, stance: number) =>
      loose.length - size + Number(!mask[at] && !row(at, stance).some((k) => free[k]));
  }
  return { row, deficit, replacing, stage };
}

/** Gate the claimed plan progress by the longest feasible prefix. */
export class Hall {
  readonly w: World;
  private readonly cfg: Resolved;
  readonly order: Placement[];
  private readonly permanent: number[] = [];
  private readonly position: number[] = [];
  private readonly prefix = [0];
  private readonly sinks: number[] = [];
  private readonly levels = new Map<string, ReturnType<typeof hallLevel>>();
  readonly disabled: boolean;
  constructor(w: World, order: Placement[], cfg: Resolved) {
    this.w = w;
    this.cfg = cfg;
    this.order = order;
    const n = w.cells.length;
    this.disabled = n * (n + w.degree * w.goals.length) > 16777216;
    for (const [i, p] of order.entries()) {
      if (p.until === -1 && p.to >= 0) {
        this.permanent.push(p.to);
        this.position.push(i);
      }
      this.prefix.push(this.permanent.length);
    }
    if (cfg['fa2-hall-sink'])
      for (const g of w.goals) {
        if (w.opposite.every((_, d) => w.next(g, d) < 0 || w.back(g, d) < 0)) this.sinks.push(g);
        if (this.sinks.length === 64) break;
      }
  }
  private level(k: number, sinks: number[]) {
    const key = k + ':' + sinks.join(',');
    let h = this.levels.get(key);
    if (!h && this.cfg['fa2-hall-sup']) {
      const cap = Math.max(4, Math.floor(131072 / this.w.size));
      if (this.levels.size + this.permanent.length >= cap) this.levels.clear();
      let prior: Stage = [];
      for (let stage = this.permanent.length; stage >= 0; stage--) {
        const name = stage + ':' + sinks.join(',');
        const next = hallLevel(
          this.w,
          ordered([...new Set([...sinks, ...this.permanent.slice(0, stage)])]),
          this.cfg['fa2-hall-side'],
          prior,
        );
        prior = next.stage!;
        next.stage = undefined;
        if (stage === k || this.levels.size < cap) this.levels.set(name, next);
      }
      h = this.levels.get(key);
    }
    if (!h) {
      if (this.levels.size >= Math.max(4, Math.floor(131072 / this.w.size))) this.levels.clear();
      h = hallLevel(
        this.w,
        ordered([...new Set([...sinks, ...this.permanent.slice(0, k)])]),
        this.cfg['fa2-hall-side'],
      );
      this.levels.set(key, h);
    }
    return h;
  }
  parent(items: readonly number[], player: number) {
    const locked = this.sinks.filter((p) => items.includes(p));
    const tables = new Map<number, Map<number, ReturnType<ReturnType<typeof hallLevel>['replacing']>>>();
    const gated = (boxes: readonly number[], p: number, index: number, side: number) => {
      if (this.disabled) return p;
      const sinks = this.sinks.filter((x) => boxes.includes(x));
      const changed = sinks.length !== locked.length || sinks.some((x, i) => x !== locked[i]);
      const phase = Math.max(0, Math.min(p, this.order.length));
      const start = this.prefix[phase]!;
      function test(k: number, level: ReturnType<typeof hallLevel>) {
        if (changed || index < 0) return level.deficit(boxes, side);
        let row = tables.get(k);
        if (!row) tables.set(k, (row = new Map()));
        let check = row.get(index);
        if (!check) row.set(index, (check = level.replacing(items, player, index)));
        return check(boxes[index]!, side);
      }
      for (let k = start; k >= 0; k--) {
        if (!test(k, this.level(k, sinks))) return k === start ? phase : this.position[k]!;
      }
      return this.cfg['fa2-hall-side'] || this.cfg['fa2-hall-sink'] ? 0 : start ? this.position[0]! : phase;
    };
    return gated;
  }
}

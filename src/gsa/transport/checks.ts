import type { LocalVerdicts } from './local-verdicts.ts';
import type { State } from '../push-step.ts';
import type { ProofTable } from '../deadlock-proofs.ts';
import { Geometry, Locks, sideAccess } from './geometry.ts';
import { cutCorridors } from './corrals.ts';
import { DeadZones } from './zones.ts';
import { Subsets } from './subsets.ts';
import { Bottlenecks, pullFreeze } from './bottlenecks.ts';
import { hallLevel } from './hall.ts';
import type { Resolved } from './options.ts';
import type { RouteEnd } from './routes.ts';
import type { Region } from './row-reach.ts';

export type TestEnd = RouteEnd & { occ: Uint8Array; walk: Region };
export const reasons = [
  'live',
  'pull-freeze',
  'square',
  'freeze',
  'goal-area',
  'pair',
  'side',
  'inefficient',
  'pair-side',
  'cluster',
  'corridor-flow',
  'diagonal',
  'frozen-hall',
] as const;

export class Checks {
  readonly geometry: Geometry;
  readonly cfg: Resolved;
  readonly dist: Int32Array;
  readonly locks: Locks;
  readonly cut: ReturnType<typeof cutCorridors>;
  readonly local: Subsets;
  readonly side?: ReturnType<typeof sideAccess>;
  readonly zones: DeadZones;
  readonly narrow: Bottlenecks;
  private readonly hall = new Map<string, ReturnType<typeof hallLevel>>();
  constructor(
    g: Geometry,
    dist: Int32Array,
    cfg: Resolved,
    proofs?: ProofTable,
    pull = false,
    zoneMode = 'share',
    local?: LocalVerdicts,
  ) {
    this.geometry = g;
    this.cfg = cfg;
    this.dist = dist;
    this.locks = new Locks(g, dist, cfg['ga-memo']);
    this.cut = cutCorridors(g.w);
    this.local = new Subsets(g, dist, proofs);
    if (!pull && cfg['side-dead']) this.side = sideAccess(g.w);
    const shared =
      zoneMode === 'private'
        ? undefined
        : zoneMode === 'read' && proofs
          ? { ...proofs, publish: () => {} }
          : proofs;
    this.zones = new DeadZones(g, dist, cfg, shared, local, zoneMode);
    this.narrow = new Bottlenecks(g);
  }
  deficient(occ: Uint8Array, boxes: number[], p: number, operator: number) {
    const w = this.geometry.w;
    if (
      !w.goal[p] ||
      !this.locks.frozen(occ, p) ||
      w.cells.length * (w.cells.length + w.degree * w.goals.length) > 16777216
    )
      return false;
    const fixed = boxes.filter((x) => this.locks.frozen(occ, x)).sort((a, b) => a - b);
    if (fixed.some((x) => this.locks.dead(occ, x))) return false;
    const key = fixed.join(',');
    let level = this.hall.get(key);
    if (!level) {
      if (this.hall.size >= 256) this.hall.clear();
      this.hall.set(key, (level = hallLevel(w, fixed, true)));
    }
    return level.deficit(boxes, operator) > 0;
  }
  inverse(m: TestEnd, inefficient: boolean) {
    if (pullFreeze(this.geometry, m.occ, this.dist, m.to)) return 1;
    if (inefficient && this.narrow.pull(m.occ, m.to, m.from)) return 7;
    return 0;
  }
  forward(boxes: number[], m: TestEnd, hf = false, target?: Uint8Array, required?: Uint8Array) {
    const { to: t, occ, walk } = m,
      { geometry: g, cfg, locks, side, local } = this,
      w = g.w;
    if (g.block(occ, t)) return 2;
    if (locks.dead(occ, t)) return 3;
    if (locks.area(occ, t)) return 4;
    if (local.pair(occ, t)) return 5;
    const at = w.back(t, m.side);
    if (side && walk.has(at))
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i]!;
        if (!w.goal[b] && side.dead(b, at)) return 6;
      }
    if (cfg.inefficient && !required?.[t] && this.narrow.inefficient(occ, t, m.player)) return 7;
    if (hf && cfg['hf-fest-ineff'] && this.narrow.festival(occ, t, walk, target)) return 7;
    if ((cfg['diag-dead'] === 'true' || (hf && cfg['diag-dead'] === 'target')) && g.diagonal(occ, t, at))
      return 11;
    if (cfg['pair-side'] && walk.has(at) && local.pair(occ, t, at)) return 8;
    if (
      cfg['cluster-dead'] &&
      !cfg['lazy-cluster'] &&
      walk.has(at) &&
      local.cluster(occ, t, at, (y) => walk.has(y)) < 0
    )
      return 9;
    if (cfg['corridor-flow'] && this.cut.blocked(occ, t, walk)) return 10;
    if (cfg['frozen-hall'] && this.deficient(occ, boxes, t, at)) return 12;
    return 0;
  }
  deferred(state: State, move: RouteEnd) {
    const w = this.geometry.w;
    if (this.cfg['cluster-dead'] && this.cfg['lazy-cluster']) {
      const walk = w.walk(state);
      if (this.local.cluster(w.mask(state.boxes), move.to, move.player, (p) => walk.has(p)) < 0)
        return 'cluster';
    }
    if (this.zones.dead(state)) return 'zone';
  }
}

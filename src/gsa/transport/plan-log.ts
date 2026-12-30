import type { BaseSearch, Layout, Proposal } from './plan-v2.ts';
import type { Walk, World } from './world.ts';
import type { Diagnostics } from './diagnostics.ts';

function site(w: World, p: number) {
  const x = w.labels[p]!;
  return w.stride ? Math.trunc(x / w.stride) - 1 + ',' + ((x % w.stride) - 1) : String(x);
}

/** One recorder per trial, shared by its resumable planners and retries.
 * Writes no data into proposals, even when recording discarded layouts. */
export class PlanLog {
  readonly debug?: (text: string) => void;
  readonly trace?: (text: string) => void;
  private reached = 0;
  private selected = 0;
  private eligible = new Set<number>();
  constructor(d: Diagnostics, emit: (text: string) => void) {
    if (d.plan) this.debug = emit;
    if (d.planTrace) this.trace = emit;
  }
  gate(p: BaseSearch, n: Layout, sites: number[], area: Walk) {
    if (!this.debug || p.expanded >= 40) return;
    this.eligible = new Set(sites);
    const blocked = n.free
      .map((i) => p.w.start.boxes[i]!)
      .filter((x) => this.eligible.has(x) && !area.has(x));
    const prefix = blocked.map((x) => ' U' + p.w.labels[x]).join('');
    this.debug(
      `${prefix} dbg onbase ${this.reached} onelim ${this.selected} exp ${p.expanded} nb ${n.boxes.length} free ${n.free.length} elim ${sites.length} unreach ${blocked.length} sinks ${sites.length > 0 && !blocked.length}`,
    );
  }
  visit(n: Layout, base: number, to: number) {
    if (!n.free.includes(base)) return;
    this.reached++;
    if (this.eligible.has(to)) this.selected++;
  }
  pick(p: BaseSearch, prior: Layout, n: Layout, m: Proposal, weight: number, id: number) {
    if (!this.trace || p.expanded >= 400) return;
    const key = (p.cfg['plan4-bestpast'] ? n.past : n.key).slice(0, 3).join(',');
    const q = p.cell.get(p.single ? '*' : key)!;
    const best = !(p.iteration & 1) && p.cell.get(prior.key.slice(0, 3).join(',')) === q;
    const path = site(p.w, m.from) + '->' + site(p.w, m.to);
    this.trace(
      `T ${id} ${best ? 'B' : 'R'} par ${n.id} ${path} ${id < 0 ? 'D' : 'E'} w=${weight} cell=${p.queues.indexOf(q)}`,
    );
  }
}

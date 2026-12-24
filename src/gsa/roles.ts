import { alternatives, relevance } from './deliberate.ts';
import { composeSubgoals } from './subgoals.ts';
import { deliveryPlan, counterPlan } from './delivery.ts';
import { RoleRepair } from './role-repair.mjs';
import { move as advance, represents as confirms } from './contact-motion.mjs';
import { directions, readBoard, type Board as Pose } from '../sic/context-board.ts';
import { exposeGround } from '../sic/context-delivery.ts';
import { relayAxes } from '../sic/observed-relay-plan.ts';
import type { Board, Prediction } from './autonomous.ts';

const distance = (a: number, b: number) => Math.abs((a >> 6) - (b >> 6)) + Math.abs((a % 64) - (b % 64));
const rotate = (p: Pose) => ({ ...p, active: (p.active + 1) % p.positions.length });
type Node = { pose: Pose; path: number[]; rank: number };
const image = (p: Pose) =>
  JSON.stringify([
    p.positions,
    p.active,
    p.cells,
    p.under,
    p.delivery?.layers,
    p.delivery?.links,
    p.delivery?.support,
    p.delivery?.ground,
  ]);
function deficit(p: Pose) {
  const { grid, positions, delivery, cells } = p;
  let total = 0;
  for (const [actor, role] of grid.roles.entries()) {
    const pos = positions[actor]!;
    const targets = delivery?.targets[actor] ?? [];
    const missing = targets.filter((site) => cells[site] !== role.load);
    if (missing.length) {
      const loads = Object.keys(cells)
        .map(Number)
        .filter((n) => cells[n] === role.load);
      if (!loads.length) return Infinity;
      for (const site of missing) total += Math.min(...loads.map((n) => distance(n, site))) + 2;
      total += Math.min(...loads.map((n) => distance(n, pos)));
    } else if (!delivery || delivery.arrivals.includes(actor)) total += distance(pos, role.goal);
  }
  return total;
}
// Bounded, best-first joint simulation. The model's transition primitive
// returns states only. No native plan, objective selector or ticket enters.
export function search(start: Pose, limit: number, max = 32000) {
  const queue: Node[] = [{ pose: start, path: [], rank: 0 }];
  const reached = new Map<string, number>([[image(start), 0]]);
  for (let count = 0; queue.length && count < max; count++) {
    const current = queue.shift()!;
    if (deficit(current.pose) === 0) return current.path;
    if (current.path.length >= limit) continue;
    for (const axis of [...relayAxes, 0]) {
      const pose = axis ? advance(current.pose, { actor: current.pose.active, axis }) : rotate(current.pose);
      if (!pose) continue;
      const steps = current.path.length + 1;
      const signature = image(pose);
      if ((reached.get(signature) ?? Infinity) <= steps) continue;
      reached.set(signature, steps);
      const score = deficit(pose);
      if (!Number.isFinite(score)) continue;
      const rank = steps + score * 2;
      let lo = 0,
        hi = queue.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (queue[mid]!.rank <= rank) lo = mid + 1;
        else hi = mid;
      }
      queue.splice(lo, 0, { rank, pose, path: [...current.path, axis] });
    }
  }
}
export class Roles {
  private repair = new RoleRepair();
  share(world: unknown) {
    this.repair = new RoleRepair(world);
  }
  private stage: number;
  private fold?: number;
  private source?: NonNullable<ReturnType<typeof counterPlan>>['proof'];
  private expanded = false;
  private segment?: 'joint' | 'local';
  private alternative?: number;
  private choices = 0;
  constructor(stage = 0, fold?: number) {
    this.stage = stage;
    this.fold = fold;
  }
  private pose?: Pose;
  private route: number[] = [];
  private stopped = false;
  private knowledge = new Map<string, Set<number>>();
  private remembered = new Map<string, number>();
  private layout?: string;
  private confirmed = new Set<string>();
  private visited = new Map<string, Set<string>>();
  reset() {
    this.repair.reset();
    if (this.pose && this.confirmed.size === directions.length) {
      this.remembered.clear();
      for (const [name, axes] of this.knowledge)
        if (axes.size === 1) this.remembered.set(name, [...axes][0]!);
    }
    this.pose = undefined;
    this.source = undefined;
    this.expanded = false;
    this.segment = undefined;
    this.alternative = undefined;
    this.choices = 0;
    this.stopped = false;
    this.route = [];
    this.knowledge.clear();
    this.visited.clear();
    this.confirmed.clear();
  }
  predict(b: Board): Prediction | undefined {
    if (this.stopped || !directions.every((a) => b.o.available_action_refs.includes(a))) return;
    const switches = b.o.available_action_refs.filter(
      (a) => /^ACTION[1-5]$/.test(a) && !directions.includes(a),
    );
    if (switches.length !== 1) return;
    if (!this.pose) {
      const p = readBoard(b.rows);
      if (!p || !confirms(p, b.rows)) {
        this.stopped = true;
        return;
      }
      this.pose = p;
      const layout = JSON.stringify([p.grid.pitch, p.positions.length, directions, switches]);
      if (layout !== this.layout) this.remembered.clear();
      this.layout = layout;
      for (const action of directions) this.knowledge.set(action, new Set(relayAxes));
    }
    let before = this.pose;
    if (!confirms(before, b.rows) || b.left < 1) {
      this.stopped = true;
      return;
    }
    if (!this.route.length) {
      this.segment = undefined;
      this.route = search(before, b.left) ?? [];
      if (!this.route.length && this.stage >= 40) {
        const model = alternatives(before, b.left, b.o.observation_ref, this.fold);
        if (model) {
          this.expanded = true;
          this.route = model.steps;
          this.pose = before = model.board;
          this.source = model.proof;
          this.choices = model.choices;
          this.alternative = model.actor;
        }
      } else if (!this.route.length && this.stage >= 26 && before.delivery) {
        this.expanded = true;
        this.route = deliveryPlan(before, b.left, 16500) ?? [];
        if (!this.route.length && this.fold !== undefined) {
          const rival = counterPlan(before, b.left, this.fold);
          if (rival) {
            this.route = rival.steps;
            this.pose = before = rival.rival;
            this.source = rival.proof;
          }
        }
      }
    }
    if (!this.route.length && before.delivery) {
      const plan = this.repair.propose(before, b.left, b.o.observation_ref);
      if (plan) {
        this.pose = before = plan.board;
        this.route = plan.steps;
        this.expanded = true;
        this.source = undefined;
        this.alternative = undefined;
      }
    }
    if (!this.route.length && before.delivery) {
      const route = composeSubgoals(before, b.left);
      if (route) {
        this.pose = before = route.pose;
        this.route = route.steps;
        this.segment = route.complete ? 'joint' : 'local';
        this.source = undefined;
        this.alternative = route.actor;
      }
    }
    const axis = this.route[0];
    if (axis === undefined) {
      this.stopped = true;
      return;
    }
    const visited = this.visited.get(b.o.frame_hash) ?? new Set<string>();
    const probes = directions.filter((a) => !visited.has(a) && this.knowledge.get(a)!.has(axis));
    const known = probes.find((a) => this.knowledge.get(a)!.size === 1);
    const proposed =
      axis === 0
        ? switches[0]
        : (known ??
          probes.find((a) => this.remembered.get(a) === axis) ??
          probes.find((a) => relayAxes[directions.indexOf(a)] === axis) ??
          probes[0]);
    if (!proposed) {
      this.stopped = true;
      return;
    }
    const intent = this.repair.trace(before, this.route, b.o.observation_ref);
    const causal = this.stage >= 40 ? relevance(before, this.route, b.o.observation_ref, b.left) : undefined;
    return {
      ...(this.stage >= 40
        ? {
            induction: {
              kind: this.source ? 'rear' : 'model',
              ...this.source,
              ...(intent ? { intent } : {}),
              plans: this.choices,
              alternative: this.alternative,
              causal,
            },
          }
        : this.source
          ? { induction: { kind: 'rear', ...this.source } }
          : {}),
      rule: this.segment ? 'subgoal-' + this.segment : this.expanded
        ? axis === 0
          ? 'stance-focus'
          : known
            ? 'stance-plan'
            : 'stance-test'
        : axis === 0
          ? 'focus'
          : known
            ? 'role-plan'
            : 'role-test',
      cost: this.route.length,
      support: 12,
      command: { action_ref: proposed, data: {} },
      operations: ['C01', 'R03', 'S03', 'R02', 'S06', 'P03', ...(causal ? ['J01'] : [])],
      test: (next) => {
        const selected = axis === 0;
        const options = selected ? [0] : [...this.knowledge.get(proposed)!];
        const fits = options.flatMap((a) => {
          const p = a === 0 ? rotate(before) : advance(before, { actor: before.active, axis: a });
          if (!p) return [];
          const pose = confirms(p, next.rows)
            ? p
            : p.delivery
              ? exposeGround(before, p, next.rows)
              : undefined;
          return pose && confirms(pose, next.rows) ? [{ a, pose }] : [];
        });
        if (fits.length !== 1) {
          if (!selected && !fits.length && confirms(before, next.rows)) {
            visited.add(proposed);
            this.visited.set(b.o.frame_hash, visited);
            const possibilities = this.knowledge.get(proposed)!;
            for (const a of options)
              if (advance(before, { actor: before.active, axis: a })) possibilities.delete(a);
            if (!possibilities.size) this.stopped = true;
            return false;
          }
          this.stopped = true;
          return;
        }
        const { a, pose } = fits[0]!;
        if (!selected) {
          this.knowledge.set(proposed, new Set([a]));
          this.confirmed.add(proposed);
          for (const [name, axes] of this.knowledge) if (name !== proposed) axes.delete(a);
          if (this.remembered.get(proposed) !== a) this.remembered.delete(proposed);
        }
        this.pose = pose;
        if (this.source && (--this.source.distance <= 0 || a !== axis)) this.source = undefined;
        if (a === axis) {
          this.route.shift();
          const revised = this.repair.receive(before, pose, this.route, b.o.observation_ref, next.o.observation_ref);
          if (revised) {
            this.route = [];
            this.pose = revised;
            this.source = undefined;
          }
          if (!this.route.length) this.segment = undefined;
        }
        else {
          this.route = [];
          this.segment = undefined;
        }
        return a === axis;
      },
    };
  }
}

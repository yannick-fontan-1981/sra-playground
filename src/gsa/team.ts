import { actorStudy, type ActorStudy } from './actor-study.mjs';
import { bestFirst } from './best-first.ts';
import { readActorField } from '../sic/observed-actor-composition.ts';
import {
  relayAxes,
  relaySingleSteps,
  relayControlOccupied,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from '../sic/observed-relay-plan.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { click, same, type Board, type Prediction } from './autonomous.ts';
type Field = NonNullable<ReturnType<typeof readActorField>>;
const cell = (k: string) => {
  const [x, y] = k.split(',').map(Number);
  return x! + 64 * y!;
};
// A load on a control can lose its corners. Compare its actual central
// row and column to observed cargo instead of assuming it vanished.
const cross = (pixels: readonly number[]) => {
  const n = Math.sqrt(pixels.length),
    mid = n >> 1;
  return pixels.filter((_, i) => i % n === mid || Math.floor(i / n) === mid).join();
};
const coords = (p: number) => [p % 64, p >> 6].join();
const sort = (xs: number[]) => xs.sort((a, b) => a - b);
const key = (s: RelayState) => [s.actors, s.loads, s.reflectors, s.supports].join('/');
const command = (i: number) => 'ACTION' + (i + 1);
const occupied = (s: RelayState, p: number) => relayControlOccupied(s, p);
const aim = (field: Field, p: number) => {
  const { phase, pitch } = field.shape;
  return click([phase[0] + (p % 64) * pitch + (pitch >> 1), phase[1] + (p >> 6) * pitch + (pitch >> 1)]);
};

function world({ scene, shape }: Field, reduced = false) {
  const actors = scene.actors.map((a) => cell(a.cell));
  const goals = scene.goals.map(cell),
    plate = scene.plates.length ? cell(scene.plates[0]!) : null;
  const minimum = reduced ? 1 : 2;
  if (actors.length < minimum || actors.length > 4 || goals.length < minimum || goals.length > actors.length) return;
  const state: RelayState = { actors, loads: [], reflectors: [], supports: [] };
  const model: RelayModel = {
    floor: new Set([...actors, ...goals]),
    water: new Set(),
    plate,
    gates: [],
    goals,
    arms: [],
    capacity: actors.map(() => 2),
    nearestReflection: true,
    allowIntermediatePeerPush: true,
    trigger: 'ACTION5',
    controls: actors.map(() => relayAxes.map((axis, i) => ({ axis, action: command(i) }))),
  };
  const arms: number[][] = [];
  for (const [at, t] of scene.tiles) {
    const p = cell(at);
    if (t.gate) {
      model.gates.push({
        cell: p,
        closedWhenPressed: t.gate.open,
        control:
          scene.plates.map(cell).find((k) => scene.tiles.get(coords(k))?.plateAccent === t.gate?.accent) ??
          plate ??
          undefined,
      });
      model.floor.add(p);
    } else if (t.mirror) {
      state.reflectors.push(p);
      arms.push(t.mirror.map(([x, y]) => x + 64 * y));
      model.floor.add(p);
    } else if (t.object) {
      state.loads.push(p);
      model.floor.add(p);
    } else if (t.passable || t.plate) model.floor.add(p);
    else if (t.uniform && t.pixels[0] !== shape.backing && !model.floor.has(p)) model.water.add(p);
  }
  model.arms = arms;
  sort(state.loads);
  return { model, state };
}

// Repeated control markers matching a closed gate suggest a conjunction.
// This hypothesis competes with the single-control model only if it
// supplies a complete continuation, including selections.
export function obligations(m: RelayModel, f: Field) {
  const required = new Set<number>();
  const gates = m.gates.map((g) => {
    const gate = f.scene.tiles.get(coords(g.cell))?.gate;
    if (!gate || gate.open) return g;
    const cells = f.scene.plates.filter((p) => f.scene.tiles.get(p)?.plateAccent === gate.accent).map(cell);
    if (cells.length < 2) return g;
    cells.forEach((p) => required.add(p));
    return { ...g, opensWhen: (s: RelayState) => cells.every((p) => occupied(s, p)) };
  });
  return { required: [...required], gates };
}

function maps(m: RelayModel, start: RelayState) {
  const links = new Map<number, number[]>();
  for (const [i, p] of start.reflectors.entries()) {
    const [a, b] = m.arms[i]!;
    for (let n = 1; n < 32; n++) {
      const u = p + n * a!,
        v = p + n * b!;
      if ((!m.floor.has(u) && !m.water.has(u)) || (!m.floor.has(v) && !m.water.has(v))) break;
      if (m.floor.has(u) && m.floor.has(v)) {
        links.set(u, [...(links.get(u) ?? []), v]);
        links.set(v, [...(links.get(v) ?? []), u]);
      }
    }
  }
  return m.goals.map((target) => {
    const dist = new Map([[target, 0]]);
    for (const [p, d] of dist)
      for (const next of [...relayAxes.map((k) => p + k), ...(links.get(p) ?? [])]) {
        if (m.floor.has(next) && !dist.has(next)) dist.set(next, d + 1);
      }
    return dist;
  });
}
const edge = (s: RelayState, active: number, action: string) => [key(s), active, action].join(':');
// Enumerate places where a reflector could link a reachable stance to
// a goal component. A geometric alignment alone is never a movement permit.
function spans(m: RelayModel, s: RelayState) {
  const targets = new Set(m.goals);
  for (const p of targets) for (const d of relayAxes) if (m.floor.has(p + d)) targets.add(p + d);
  const candidates: number[] = [];
  if (s.reflectors.length !== 1 || s.actors.every((p) => targets.has(p))) return candidates;
  const [a, b] = m.arms[0]!;
  for (const r of m.floor) {
    if (targets.has(r)) continue;
    for (let n = 1; n < 32; n++) {
      const x = r + a! * n,
        y = r + b! * n;
      if ((!m.floor.has(x) && !m.water.has(x)) || (!m.floor.has(y) && !m.water.has(y))) break;
      if ((targets.has(x) && m.floor.has(y)) || (targets.has(y) && m.floor.has(x))) {
        candidates.push(r);
        break;
      }
    }
  }
  return candidates;
}
const distance = (a: number, b: number) => Math.abs((a >> 6) - (b >> 6)) + Math.abs((a % 64) - (b % 64));
// Back-chain from a landing on the far side of a disconnected goal.
// Protect the alignment while moving cargo into gaps along the near bank.
function bridge(m: RelayModel, s: RelayState, who: number, left: number, blocked: Set<string>) {
  const r = s.reflectors[0]!;
  const area = new Set(m.goals);
  for (const p of area) for (const d of relayAxes) if (m.floor.has(p + d)) area.add(p + d);
  const [a, b] = m.arms[0]!;
  for (let n = 1; n < 32; n++) {
    const endpoints = [r + n * a!, r + n * b!];
    if (endpoints.some((p) => !m.floor.has(p) && !m.water.has(p))) break;
    const origin = endpoints.find((p) => m.floor.has(p) && !area.has(p));
    if (origin === undefined || !endpoints.some((p) => area.has(p)) || s.actors.includes(origin)) continue;
    const near = new Set(s.actors.filter((p) => !area.has(p)));
    for (const p of near)
      for (const d of relayAxes) if (m.floor.has(p + d) || s.supports.includes(p + d)) near.add(p + d);
    if (near.has(origin)) continue;
    for (const d of relayAxes) {
      const gap: number[] = [];
      let cell = origin + d;
      while (m.water.has(cell) && gap.length < 8 && !near.has(cell)) {
        gap.push(cell);
        cell += d;
      }
      if (!near.has(cell) || !gap.length || gap.length > s.loads.length) continue;
      const target = gap[gap.length - 1]!;
      const model = { ...m, trigger: '' };
      type State = { x: RelayState; i: number };
      const toward = (p: number) => Math.min(...gap.map((g) => distance(g, p)));
      const route = bestFirst<State, RelayStep>(
        { x: s, i: who },
        (p) => key(p.x) + ':' + p.i,
        ({ x }) =>
          x.loads.reduce((cost, p) => cost + 4 * toward(p), 0) +
          Math.min(...x.actors.map((a) => distance(a, target))),
        ({ x }) => x.supports.includes(target),
        ({ x, i }) =>
          relaySingleSteps(model, x)
            .filter(
              (t) =>
                t.after.reflectors[0] === r &&
                t.after.supports.every((k) => s.supports.includes(k) || gap.includes(k)) &&
                !blocked.has(edge(x, t.actor, t.action)),
            )
            .map((step) => ({
              step,
              pose: { x: step.after, i: step.actor },
              price: 1 + Number(i !== step.actor),
            })),
        left,
        45000,
      );
      if (route?.length) return route;
    }
  }
}
type Focus = { at: number; load: boolean; mirror?: boolean; clear?: number };
function plan(
  m: RelayModel,
  start: RelayState,
  active: number,
  budget: number,
  blocked: Set<string>,
  focus?: Focus,
  cap = 50000,
) {
  const ds = maps(m, start);
  const target = focus?.at ?? 0;
  const dist = (p: number) => Math.abs((target >> 6) - (p >> 6)) + Math.abs((target % 64) - (p % 64));
  type Joint = { pose: RelayState; actor: number };
  return bestFirst<Joint, RelayStep>(
    { pose: start, actor: active },
    (x) => key(x.pose) + ':' + x.actor,
    ({ pose }) =>
      focus?.clear !== undefined
        ? (pose.loads.length - focus.clear) * 4
        : focus?.mirror
          ? distance(pose.reflectors[0]!, target) * 5 +
            Math.min(...pose.actors.map((a) => distance(a, pose.reflectors[0]!))) * 1.5
          : focus
            ? Math.min(...(focus.load ? pose.loads : pose.actors).map(dist)) * 2
            : minimumAssignment(pose.actors, ds, 40) * 3.5,
    ({ pose }) =>
      focus?.clear !== undefined
        ? pose.loads.length <= focus.clear
        : focus?.mirror
          ? pose.reflectors[0] === target
          : focus
            ? (focus.load ? pose.loads : pose.actors).includes(target)
            : m.goals.every((p) => pose.actors.includes(p)),
    ({ pose, actor }) =>
      relaySingleSteps(m, pose).flatMap((step) => {
        if (
          (step.action !== m.trigger &&
            !same(pose.reflectors, step.after.reflectors) &&
            blocked.has('mirror/' + step.actor)) ||
          (step.action === m.trigger && step.actor !== actor) ||
          blocked.has(edge(pose, step.actor, step.action))
        )
          return [];
        return [
          { step, pose: { pose: step.after, actor: step.actor }, price: 1 + Number(step.actor !== actor) },
        ];
      }),
    budget,
    cap,
  );
}

// Match a role by its public appearance and interface. A remapped input is
// retained only after a measured one-cell translation of the selected actor.
export class AxisMemory {
  private learned = new Map<string, Map<string, { axis: number; source: string; after: string }>>();
  observe(role: string, action: string, axis: number, source: string, after: string) {
    if (!relayAxes.includes(axis) || source === after) return;
    const row = this.learned.get(role) ?? new Map();
    for (const [a, v] of row) if (v.axis === axis) row.delete(a);
    row.set(action, { axis, source, after });
    this.learned.set(role, row);
  }
  bind(role: string) {
    const row = this.learned.get(role);
    const moves = relayAxes.map((axis, i) => ({ axis, action: command(i) }));
    for (const [a, value] of row ?? []) {
      const old = moves.find((t) => t.action === a),
        next = moves.find((t) => t.axis === value.axis);
      if (old && next) {
        const other = next.action;
        next.action = a;
        old.action = other;
      }
    }
    return moves;
  }
}
const price = (path: RelayStep[], active: number) =>
  path.reduce((sum, t, i) => sum + 1 + Number(t.actor !== (path[i - 1]?.actor ?? active)), 0);

export function interactionRoute(
  m: RelayModel,
  start: RelayState,
  active: number,
  budget: number,
  blocked: Set<string>,
  required: number[],
) {
  if (!required.length || start.loads.length < required.length || start.actors.length !== m.goals.length)
    return;
  const reached = (s: RelayState) => required.every((p) => s.loads.includes(p));
  type Node = { pose: RelayState; actor: number };
  const setup = bestFirst<Node, RelayStep>(
    { pose: start, actor: active },
    (x) => key(x.pose) + ':' + x.actor,
    ({ pose }) =>
      required.reduce((sum, p) => sum + Math.min(20, ...pose.loads.map((x) => distance(p, x))) * 5, 0),
    (x) => reached(x.pose),
    ({ pose, actor }) =>
      relaySingleSteps({ ...m, trigger: '' }, pose).flatMap((step) => {
        if (
          blocked.has(edge(pose, step.actor, step.action)) ||
          step.after.loads.length < required.length ||
          required.some((p) => pose.loads.includes(p) && !step.after.loads.includes(p))
        )
          return [];
        return [
          { pose: { pose: step.after, actor: step.actor }, step, price: 1 + Number(actor !== step.actor) },
        ];
      }),
    budget,
    6000,
  );
  if (!setup) return;
  const end = setup.at(-1);
  // One explanatory model is that cargo seated on its mark stays in
  // place. A displaced weight or a closed gate will revoke this suffix.
  // Include a test of one continuous shove through a peer and a queue of
  // free loads. This is a local hypothesis, never a learned strength.
  const seated = end?.after ?? start;
  let train = 0;
  for (const p of seated.loads)
    for (const axis of relayAxes) {
      let length = 0;
      for (let q = p; seated.loads.includes(q) && !required.includes(q); q += axis) length++;
      train = Math.max(train, length);
    }
  const finish = plan(
    {
      ...m,
      heldLoadControls: required,
      capacity: m.capacity.map((n) => Math.max(n, train + 1)),
      trigger: '',
    },
    end?.after ?? start,
    end?.actor ?? active,
    budget - price(setup, active),
    blocked,
    undefined,
    12000,
  );
  if (finish) return [...setup, ...finish];
}

export class Team {
  private study?: ActorStudy;
  share(world: unknown) {
    this.study = actorStudy(world);
  }
  credit(b: Board, p: Prediction, next: Board) {
    if (this.stamp === b.o.observation_ref && p.rule.startsWith('team-'))
      this.study?.credit(p.induction, next.o.observation_ref);
  }
  private cargo = new Set<string>();
  private motion = new Map<string, number>();
  private agenda?: ReturnType<typeof obligations>;
  private pursuing = false;
  private measured = new Set<number>();
  private axes = new AxisMemory();
  private stamp?: string;
  private role(f: Field, i: number, o: Board['o']) {
    const ink = f.scene.actors[i]!.ink;
    return JSON.stringify([
      f.shape.pitch,
      f.shape.mask,
      o.palette?.[ink] ?? ink,
      [...o.available_action_refs].sort(),
    ]);
  }
  private field?: Field;
  private initial?: ReturnType<typeof world>;
  private path: RelayStep[] = [];
  private stop = false;
  private blocked = new Set<string>();
  private sites: number[] = [];
  private pattern?: number[];
  private tested = new Set<number>();
  boundary() {
    this.study?.boundary();
    this.stamp = undefined;
    this.agenda = undefined;
    this.pursuing = false;
    this.measured.clear();
    this.cargo.clear();
    this.pattern = undefined;
    this.field = undefined;
    this.initial = undefined;
    this.path = [];
    this.stop = false;
    this.blocked.clear();
    this.tested.clear();
  }
  // After an isolated directional check, revisit the goals from this
  // observation. Do not take over the exploratory policy for a partial path.
  resume(b: Board, field: Field, axisByAction: ReadonlyMap<string, readonly number[]>) {
    this.boundary();
    const initial = world(field);
    if (!initial || initial.state.actors.length !== initial.model.goals.length) return;
    const { model, state } = initial;
    const who = field.scene.actors.indexOf(field.scene.active);
    if (who < 0) return;
    const moves = model.controls[who]!;
    for (const [action, axis] of axisByAction) {
      const a = moves.find((t) => t.action === action);
      const d = moves.find((t) => t.axis === axis[0]! + 64 * axis[1]!);
      if (a && d) [a.action, d.action] = [d.action, a.action];
    }
    const route = plan(model, state, who, b.left, this.blocked, undefined, 6000);
    if (!route?.length || route[0]!.actor !== who) return;
    this.initial = initial;
    this.field = field;
    this.stamp = b.o.observation_ref;
    this.path = route;
    this.measured.add(who);
    return true;
  }

  continueRoute(b: Board) {
    if (
      !this.path.length ||
      this.stamp !== b.o.observation_ref ||
      price(this.path, this.field!.scene.actors.indexOf(this.field!.scene.active)) > b.left
    )
      return;
    const p = this.predict(b);
    if (p?.induction) return { ...p, rule: 'control-route' };
  }

  predict(b: Board): Prediction | undefined {
    if (this.stop || ![1, 2, 3, 4, 5, 6].every((n) => b.o.available_action_refs.includes('ACTION' + n)))
      return;
    if (this.stamp && this.stamp !== b.o.observation_ref) this.boundary();
    if (!this.field) {
      this.field = readActorField(b.o, b.rows);
      this.initial = this.field && world(this.field);
      if (this.study && (!this.initial || this.initial.state.actors.length > this.initial.model.goals.length)) {
        const reassigned = this.study.recover(b.o, b.rows, !!this.initial);
        if (reassigned) {
          this.field = reassigned;
          this.initial = world(reassigned, true);
        }
      }
      if (this.field && this.initial)
        this.initial.model.controls = this.field.scene.actors.map((_, i) =>
          this.axes.bind(this.role(this.field!, i, b.o)),
        );
      if (this.field && this.initial) {
        const agenda = obligations(this.initial.model, this.field);
        if (agenda.required.length) {
          this.agenda = agenda;
          for (const t of this.field.scene.tiles.values()) if (t.object) this.cargo.add(cross(t.pixels));
        }
      }
      this.sites = this.initial ? spans(this.initial.model, this.initial.state) : [];
      this.pattern = [...(this.field?.scene.tiles.values() ?? [])].find((t) => t.mirror)?.pixels;
    }
    const initial = this.initial,
      f = this.field;
    if (!f || !initial) {
      this.stop = true;
      return;
    }
    const { model: m, state: s } = initial;
    this.stamp = b.o.observation_ref;
    const who = f.scene.actors.indexOf(f.scene.active);
    if (this.study) {
      const roles = s.actors.map((_, i) => this.role(f, i, b.o));
      this.study.prepare(m, s, f, roles, b.o.observation_ref);
      const path = this.study.route(m, s, who, b.left, (t) => !this.blocked.has(edge(t.before, t.actor, t.action)));
      if (path?.length) {
        this.path = path;
        this.pursuing = false;
        this.agenda = undefined;
      }
    }
    // A surplus cross may be a control embedded in the floor.
    if (s.actors.length > m.goals.length) {
      const peer = s.actors.findIndex(
        (p, i) => i !== who && relayAxes.includes(p - s.actors[who]!) && !this.tested.has(p),
      );
      if (peer >= 0) {
        const target = s.actors[peer]!,
          delta = target - s.actors[who]!;
        const shape = { ...f.shape, inks: f.shape.inks.filter((k) => k !== f.scene.actors[peer]!.ink) };
        return {
          rule: 'team-overlap',
          command: { action_ref: m.controls[who]!.find((c) => c.axis === delta)!.action, data: {} },
          cost: 1,
          support: 16,
          operations: ['C01', 'F02'],
          test: (next) => {
            this.stamp = next.o.observation_ref;
            this.tested.add(target);
            const reduced = readActorField(next.o, next.rows, {
              shape,
              goals: f.scene.goals,
              plates: f.scene.plates,
            });
            if (
              !reduced ||
              cell(reduced.scene.active.cell) !== target ||
              reduced.scene.active.ink !== f.scene.active.ink
            ) {
              this.stop = true;
              return false;
            }
            const revised = world(reduced);
            if (!revised) {
              this.stop = true;
              return false;
            }
            for (const p of m.water)
              if (!reduced.scene.tiles.get(coords(p))?.uniform) revised.model.floor.add(p);
            this.field = reduced;
            this.initial = revised;
            this.path = [];
            return true;
          },
        };
      }
    }
    if (!this.path.length && this.agenda) {
      const { gates, required } = this.agenda;
      // Extrapolate measured cargo reach to nearby peers until contradicted.
      const transfer: { id: string; span: number; actor: number }[] = [];
      const jointMotion = s.actors.map((_, i) => {
        const identity = this.role(f, i, b.o);
        const pieceReach = this.motion.get(identity);
        const claim = !pieceReach && !m.jointMotion?.[i] && this.study?.remoteTrace?.range(identity);
        if (claim) {
          transfer.push({ ...claim, actor: i });
          return { pieceReach: claim.span, peerReach: 0 };
        }
        return m.jointMotion?.[i] ?? (pieceReach ? { pieceReach, peerReach: pieceReach } : undefined);
      });
      const route = interactionRoute({ ...m, gates, jointMotion }, s, who, b.left, this.blocked, required);
      if (route?.length) {
        this.path = route;
        if (transfer.length) this.study?.remoteTrace?.assign(route, transfer);
        this.pursuing = true;
      } else this.agenda = undefined;
    }
    if (!this.path.length) {
      const plates = f.scene.plates.map(cell);
      for (const at of plates) {
        if (occupied(s, at) || this.tested.has(at)) continue;
        const load = s.loads.some((n) => relayAxes.includes(n - at));
        this.path = plan(m, s, who, Math.min(14, b.left), this.blocked, { at, load }, 5000) ?? [];
        if (this.path.length) break;
      }
      if (!this.path.length) {
        const range = m.jointMotion?.[who]?.pieceReach;
        const count =
          range &&
          s.loads.filter(
            (p) =>
              Math.max(
                Math.abs((p % 64) - (s.actors[who]! % 64)),
                Math.abs((p >> 6) - (s.actors[who]! >> 6)),
              ) <= range,
          ).length;
        if (range && !count && m.jointMotion && !m.jointMotion[who]?.peerReach)
          m.jointMotion = m.jointMotion.map((v, i) => (i === who ? undefined : v));
        if (count && count >= 2) {
          this.path =
            plan(
              { ...m, controls: m.controls.map((v, i) => (i === who ? v : [])), trigger: '' },
              s,
              who,
              Math.min(10, b.left),
              this.blocked,
              { at: 0, load: true, clear: s.loads.length - count },
              2200,
            ) ?? [];
        }
      }
      if (
        !this.path.length &&
        s.supports.length >= 2 &&
        s.loads.length >= 2 &&
        m.plate !== null &&
        this.sites.length &&
        !this.sites.includes(s.reflectors[0]!)
      ) {
        const region = new Set([s.actors[who]!]);
        for (const x of region)
          for (const a of relayAxes) if (m.floor.has(x + a) || s.supports.includes(x + a)) region.add(x + a);
        for (const [other, p] of s.actors.entries()) {
          if (region.has(p) || !m.controls[other]?.length) continue;
          const local = { ...m, trigger: '', controls: m.controls.map((v, i) => (i === other ? v : [])) };
          this.path =
            bestFirst<RelayState, RelayStep>(
              s,
              key,
              (x) =>
                Math.min(...s.supports.map((p) => distance(x.actors[other]!, p))) * 1.5 -
                x.supports.length * 9,
              (x) => region.has(x.actors[other]!),
              (x) =>
                relaySingleSteps(local, x)
                  .filter((t) => !this.blocked.has(edge(x, other, t.action)))
                  .map((step) => ({ pose: step.after, step, price: 1 })),
              b.left,
              25000,
            ) ?? [];
          if (this.path.length) break;
        }
      }
      if (!this.path.length) {
        const goals = this.sites;
        if (goals.length && !goals.includes(s.reflectors[0]!)) {
          goals.sort((a, b) => distance(a, s.reflectors[0]!) - distance(b, s.reflectors[0]!));
          for (const at of goals.slice(0, 3)) {
            const solo = m.controls.map((v, i) => (this.blocked.has('mirror/' + i) ? [] : v));
            this.path =
              plan(
                { ...m, controls: solo },
                s,
                who,
                Math.min(b.left, 32),
                this.blocked,
                { at, load: false, mirror: true },
                12000,
              ) ?? [];
            if (this.path.length) break;
          }
        }
      }
      if (!this.path.length && s.reflectors.length === 1 && this.blocked.has('mirror/' + who)) {
        const r = s.reflectors[0]!;
        const area = new Set([r]);
        for (const x of area)
          for (const a of relayAxes) if (m.floor.has(x + a) || s.supports.includes(x + a)) area.add(x + a);
        for (const [other, p] of s.actors.entries()) {
          if (area.has(p) || this.blocked.has('mirror/' + other) || !m.controls[other]?.length) continue;
          const local = { ...m, trigger: '', controls: m.controls.map((v, i) => (i === other ? v : [])) };
          this.path =
            bestFirst<RelayState, RelayStep>(
              s,
              key,
              (x) => distance(x.actors[other]!, r) * 1.5 - x.supports.length * 9,
              (x) => area.has(x.actors[other]!),
              (x) =>
                relaySingleSteps(local, x)
                  .filter((t) => !this.blocked.has(edge(x, other, t.action)))
                  .map((step) => ({ pose: step.after, step, price: 1 })),
              b.left,
              40000,
            ) ?? [];
          if (this.path.length) break;
        }
      }
      if (
        !this.path.length &&
        this.sites.includes(s.reflectors[0]!) &&
        s.loads.length &&
        s.supports.length < m.water.size
      ) {
        this.path = bridge(m, s, who, b.left, this.blocked) ?? [];
      }
      if (!this.path.length) this.path = plan(m, s, who, b.left, this.blocked, undefined, 25000) ?? [];
      if (!this.path.length) {
        // A trapped load can be freed by pulling it from a neighboring stance.
        for (const [i, p] of s.actors.entries()) {
          const control = m.controls[i]!.find(
            ({ axis }) =>
              s.loads.includes(p - axis) &&
              (!m.floor.has(p - axis * 2) || s.loads.includes(p - axis * 2)) &&
              m.floor.has(p + axis),
          );
          if (!control || m.pull?.[i] !== undefined || this.blocked.has(edge(s, i, control.action))) continue;
          const pull = [...(m.pull ?? [])];
          pull[i] = true;
          const step = relaySingleSteps({ ...m, pull }, s).find(
            (t) => t.actor === i && t.action === control.action,
          );
          if (step) {
            this.path = [step];
            break;
          }
        }
      }
      if (!this.path.length && m.plate !== null && occupied(s, m.plate) && !m.water.size) {
        for (const actor of s.actors.keys()) {
          if (s.actors[actor] === m.plate) continue;
          const exchanges = [...(m.exchanges ?? [])];
          exchanges[actor] = { actor: b.o.observation_ref, cargo: b.o.observation_ref };
          const route = plan({ ...m, exchanges }, s, who, b.left, this.blocked, undefined, 115000);
          if (route?.length) {
            this.path = route;
            break;
          }
        }
      }
    }
    const step = this.path[0];
    if (!step) {
      this.stop = true;
      return;
    }
    const actor = step.actor,
      select = actor !== who,
      after = select ? s : step.after;
    const rule = select
      ? 'team-select'
      : step.action === m.trigger
        ? 'team-transfer'
        : !same(after.loads, s.loads) || !same(after.reflectors, s.reflectors)
          ? 'team-push'
          : 'team-move';
    const terminal = this.path.at(-1)!.after;
    const full = m.goals.every((p) => terminal.actors.includes(p));
    const horizon = price(this.path, who);
    const forecast = full && horizon <= b.left && m.goals.length === s.actors.length;
    const required = this.pursuing ? this.agenda!.required : [];
    return {
      ...(forecast
        ? {
            induction: {
              intent: {
                actor: f.scene.actors[actor]!.ink,
                measured: this.measured.has(actor),
                role: select
                  ? 'select'
                  : required.some((p) => !s.loads.includes(p))
                    ? 'seat-load'
                    : 'reach-goals',
                goals: m.goals,
                required,
                arrival: terminal.actors,
                horizon,
                win: horizon === 1,
                expected: after.actors,
                loads: after.loads,
                route: this.path.map((t) => [t.actor, t.action]),
                active: who,
                ...this.study?.evidence(step),
              },
            },
          }
        : {}),
      rule,
      ...this.study?.question(step),
      shareReturn: forecast && !!this.study?.evidence(step).inference,
      command: select ? aim(f, s.actors[actor]!) : { action_ref: step.action, data: {} },
      cost: forecast ? horizon : this.path.length + Number(select),
      support: 16,
      operations: ['C01', 'S03', 'R03', 'R02', 'F02'],
      test: (next) => {
        this.stamp = next.o.observation_ref;
        const read = readActorField(next.o, next.rows, {
          shape: f.shape,
          goals: f.scene.goals,
          plates: f.scene.plates,
        });
        if (!read) {
          this.stop = true;
          return false;
        }
        const actors = f.scene.actors.map((a) => read.scene.actors.find((t) => t.ink === a.ink)!);
        if (actors.some((a) => !a)) {
          this.stop = true;
          return false;
        }
        read.scene.actors = actors;
        const actual = actors.map((a) => cell(a.cell));
        const objects = sort(
          [...read.scene.tiles]
            .filter(
              ([k, t]) => t.object && (!after.supports.includes(cell(k)) || after.loads.includes(cell(k))),
            )
            .map(([k]) => cell(k)),
        );
        const mirrors = [...read.scene.tiles].filter(([k, t]) => t.mirror).map(([k]) => cell(k));
        this.study?.reconcile(m, after, read, f, objects, mirrors);
        const pattern = this.pattern;
        if (!mirrors.length && pattern && after.reflectors.length === 1) {
          const fits = [...read.scene.tiles]
            .filter(([k, t]) => pattern.every((v, i) => v === f.shape.floor || v === t.pixels[i]))
            .map(([k]) => cell(k));
          if (fits.length === 1) mirrors.push(fits[0]!);
        }
        if (
          m.plate !== null &&
          after.loads.includes(m.plate) &&
          !objects.includes(m.plate) &&
          m.gates.some((g) => !g.closedWhenPressed && read.scene.tiles.get(coords(g.cell))?.gate?.open)
        )
          objects.push(m.plate);
        for (const p of required) {
          const tile = read.scene.tiles.get(coords(p));
          if (
            !objects.includes(p) &&
            tile &&
            !tile.plate &&
            this.cargo.has(cross(tile.pixels)) &&
            !actual.includes(p)
          )
            objects.push(p);
        }
        sort(objects);
        for (const p of f.scene.plates.map(cell))
          if (actual.includes(p) || objects.includes(p)) this.tested.add(p);
        if (m.plate !== null && actual.includes(m.plate) && !s.actors.includes(m.plate))
          for (const p of m.water) {
            // A visible mark can belong to a different switch. Preserve
            // its conditional status even if a nearby control is held.
            if (m.exchanges?.some(Boolean) && m.platforms?.some((mark) => mark.cell === p)) continue;
            const t = read.scene.tiles.get(coords(p));
            if (
              t &&
              !t.uniform &&
              !t.preview &&
              !actual.includes(p) &&
              !t.object &&
              !t.mirror &&
              !t.gate &&
              !after.supports.includes(p)
            )
              m.floor.add(p);
          }
        const revision = this.study?.observe({
          role: this.role(f, actor, b.o), actor, axis: m.controls[actor]!.find((v) => v.action === step.action)?.axis,
          before: s, after: { actors: actual, loads: objects, reflectors: mirrors, supports: after.supports },
          model: m, ref: next.o.observation_ref, source: b.o.observation_ref, field: read, prior: f, expected: after, select,
        });
        const gatesMatch =
          !this.pursuing ||
          this.agenda!.gates.every((g) => {
            if (!g.opensWhen || actual.includes(g.cell)) return true;
            return read.scene.tiles.get(coords(g.cell))?.gate?.open === g.opensWhen(after);
          });
        // A true level transition was already credited by Autonomous.
        const ok =
          gatesMatch &&
          !(forecast && horizon === 1) &&
          same(actual, after.actors) &&
          actors.indexOf(read.scene.active) === actor &&
          same(objects, after.loads) &&
          same(mirrors, after.reflectors);
        this.field = read;
        if (ok) {
          initial.state = after;
          if (
            !select &&
            relayAxes.includes(actual[actor]! - s.actors[actor]!) &&
            actual.every((p, i) => i === actor || p === s.actors[i])
          )
            this.measured.add(actor);
          if (!select) {
            const d = actual[actor]! - s.actors[actor]!;
            if (
              relayAxes.includes(d) &&
              !s.loads.includes(actual[actor]!) &&
              !s.reflectors.includes(actual[actor]!) &&
              step.action !== m.trigger
            )
              this.axes.observe(
                this.role(f, actor, b.o),
                step.action,
                d,
                b.o.observation_ref,
                next.o.observation_ref,
              );
            if (
              relayAxes.includes(d) &&
              s.loads.includes(s.actors[actor]! - d) &&
              objects.includes(s.actors[actor]!)
            ) {
              m.pull ??= [];
              m.pull[actor] = true;
            }
            this.path.shift();
          }
        } else {
          this.path = [];
          if (this.pursuing) {
            this.pursuing = false;
            this.agenda = undefined;
          }
          if (select || !same(after.actors, actual)) {
            this.blocked.add(edge(s, actor, step.action));
            if (!select && same(actual, s.actors) && step.action !== m.trigger) {
              if (!same(s.reflectors, after.reflectors)) this.blocked.add('mirror/' + actor);
              const n = s.loads.filter((p) => !after.loads.includes(p)).length;
              if (n > 0) m.capacity[actor] = Math.max(0, m.capacity[actor]! - 1);
            }
            if (select) {
              if (!same(actual, s.actors)) this.stop = true;
              else m.controls[actor] = [];
            } else if (!same(s.actors, actual)) {
              const unit = m.controls[actor]!.find((v) => v.action === step.action)?.axis;
              const delta = actual[actor]! - s.actors[actor]!;
              if (
                unit &&
                delta !== unit &&
                relayAxes.includes(delta) &&
                same(s.loads, objects) &&
                same(s.reflectors, mirrors) &&
                actual.every((p, i) => i === actor || p === s.actors[i])
              ) {
                const role = this.role(f, actor, b.o);
                this.axes.observe(role, step.action, delta, b.o.observation_ref, next.o.observation_ref);
                m.controls[actor] = this.axes.bind(role);
                initial.state = { ...s, actors: actual };
              } else if (
                unit &&
                delta === unit &&
                actual.some((p, j) => j !== actor && p - s.actors[j]! === unit)
              ) {
                const reach = Math.max(
                  ...s.actors.map((p, i) =>
                    i === actor || actual[i] === p
                      ? 0
                      : Math.max(
                          Math.abs((p >> 6) - (s.actors[actor]! >> 6)),
                          Math.abs((p % 64) - (s.actors[actor]! % 64)),
                        ),
                  ),
                );
                const group = [...(m.jointMotion ?? [])];
                m.jointMotion = group;
                group[actor] = { peerReach: reach, pieceReach: m.jointMotion[actor]?.pieceReach ?? 0 };
                initial.state = { ...s, actors: actual, loads: objects, reflectors: mirrors };
              } else if (
                unit &&
                delta / unit > 1 &&
                Math.abs(delta) % Math.abs(unit) === 0 &&
                (objects.includes(s.actors[actor]!) || actual.includes(s.actors[actor]!))
              ) {
                m.exchanges ??= [];
                m.exchanges[actor] = { actor: next.o.observation_ref, cargo: next.o.observation_ref };
                initial.state = { ...s, actors: actual, loads: objects, reflectors: mirrors };
              } else if (Math.abs(delta) > 1 && Math.abs(delta) !== 64) {
                initial.state = { ...s, actors: actual, loads: objects, reflectors: mirrors };
                m.floor.add(actual[actor]!);
              } else this.stop = true;
            }
          } else if (revision?.rebuilt) {
            initial.state = { ...after, actors: actual, loads: sort(objects), reflectors: mirrors };
          } else if (mirrors.length === s.reflectors.length) {
            if (
              m.plate !== null &&
              !objects.includes(m.plate) &&
              !actual.includes(m.plate) &&
              m.gates.some((g) => !g.closedWhenPressed && read.scene.tiles.get(coords(g.cell))?.gate?.open)
            ) {
              objects.push(m.plate);
              this.tested.add(m.plate);
            }
            const axis = actual[actor]! - s.actors[actor]!;
            if (relayAxes.includes(axis)) {
              const shifted = s.loads.filter(
                (p) => objects.includes(p + axis) && !s.loads.includes(p + axis) && !objects.includes(p),
              );
              const coupled = shifted.filter(
                (p) =>
                  p !== actual[actor] && p + axis !== s.actors[actor] && distance(p, s.actors[actor]!) > 1,
              );
              if (coupled.length >= 2) {
                const radius = Math.max(
                  ...coupled.map((p) =>
                    Math.max(
                      Math.abs((p % 64) - (s.actors[actor]! % 64)),
                      Math.abs((p >> 6) - (s.actors[actor]! >> 6)),
                    ),
                  ),
                );
                const group = [...(m.jointMotion ?? [])];
                m.jointMotion = group;
                this.motion.set(this.role(f, actor, b.o), radius);
                group[actor] = { pieceReach: radius, peerReach: 0 };
                m.trialSupport = true;
              }
            }
            initial.state = { ...after, loads: sort(objects), reflectors: mirrors };
          } else this.stop = true;
        }
        if (revision) {
          const remaining = revision.observed ?? initial.state.subjects?.filter((p) => !revision.absent?.includes(p));
          initial.state = { ...initial.state };
          if (remaining?.length) initial.state.subjects = remaining;
          else delete initial.state.subjects;
          this.path = [];
          this.pursuing = false;
          this.agenda = undefined;
          return false;
        }
        return ok;
      },
    };
  }
}

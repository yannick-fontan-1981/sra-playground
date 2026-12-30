import { type World, type Endpoint, ordered } from './world.ts';
import type { Analysis } from './features.ts';
import type { State } from '../push-step.ts';
import type { Rules } from './obligations.ts';

export interface Extraction {
  from: number;
  to: number;
  player: number;
  remove: boolean;
}
export interface Phase {
  required: number[];
  player: number;
  transfer?: Extraction;
}
export type PlacementEvent = { from: number; to: number; until: number };
export interface SavedPlan {
  W: number;
  E: number[][];
  init: number;
  P?: number[][];
}
export class EventOrder {
  readonly entries: PlacementEvent[];
  readonly initial: number;
  readonly mode: number;
  sites?: Uint8Array;
  parks: [number, number][] = [];
  constructor(entries: Pick<PlacementEvent, 'from' | 'to'>[], initial: number, mode = 1) {
    this.entries = entries.map((e) => ({ ...e, until: -1 }));
    this.initial = initial;
    this.mode = mode;
    const next = new Map<number, number>();
    for (let i = entries.length - 1; i >= 0; i--) {
      const e = this.entries[i]!;
      e.until = next.get(e.to) ?? -1;
      next.set(e.from, i);
    }
  }
  permanent() {
    const kept = this.entries.filter((e) => e.until < 0);
    return new EventOrder(
      kept.map((e) => ({ to: e.to, from: e.from === -2 ? -2 : -1 })),
      kept.filter((e) => e.from === -2).length,
    );
  }
  count(occ: Uint8Array) {
    const { entries, initial } = this;
    if (this.mode === 3) return entries.reduce((n, e) => n + occ[e.to]!, 0);
    if (this.mode === 2) {
      const i = entries.findIndex((e) => !occ[e.to]);
      return i < 0 ? entries.length : i;
    }
    let need = 0,
      got = 0;
    for (let i = 0; i < initial; i++) {
      const e = entries[i]!;
      if (e.until < 0) {
        need++;
        if (occ[e.to]) got++;
      }
    }
    if (got < need) return got;
    let end = entries.length;
    for (let i = end - 1; i >= initial; i--) {
      const e = entries[i]!;
      if (!occ[e.to] && (e.until < 0 || e.until >= end)) end = i;
    }
    let credit = end;
    for (let i = 0; i < initial; i++) {
      const e = entries[i]!;
      if (!occ[e.to] && e.until >= end) credit--;
    }
    return credit;
  }
  static read(w: World, file: SavedPlan) {
    if (
      !(file.W > 0 && Number.isSafeInteger(file.W)) ||
      !Number.isSafeInteger(file.init) ||
      file.init < 0 ||
      file.init > file.E.length
    )
      throw RangeError('Invalid plan dimensions or initial count');
    const index = new Map(w.labels.map((label, p) => [label, p]));
    function local(x: number) {
      if (!Number.isSafeInteger(x)) throw RangeError('Invalid placement event');
      if (x < 0) return x;
      const label = w.stride ? (Math.floor(x / file.W) + 1) * (file.W + 2) + (x % file.W) + 1 : x;
      const p = index.get(label);
      if (p === undefined || !w.live[p]) throw RangeError('Event outside the transport graph');
      return p;
    }
    const entries = file.E.map((e) => {
      const from = local(e[0]!),
        to = local(e[1]!);
      if (to < 0) throw RangeError('Invalid target in placement event');
      return { from, to };
    });
    const events = new EventOrder(entries, file.init);
    events.sites = w.mask(entries.map((e) => e.to));
    events.parks = (file.P ?? []).map((p) => [local(p[0]!), p[1]!]);
    return events;
  }
  write(w: World): SavedPlan {
    const width = w.stride ? w.stride - 2 : w.size;
    const encode = (p: number) => {
      if (p < 0) return p;
      const label = w.labels[p]!;
      return w.stride ? (Math.floor(label / w.stride) - 1) * width + (label % w.stride) - 1 : label;
    };
    return {
      W: width,
      E: this.entries.map((e) => [encode(e.from), encode(e.to), e.until]),
      init: this.initial,
      P: this.parks.map(([p, t]) => [encode(p), t]),
    };
  }
}

export class Plan {
  readonly phases: Phase[];
  readonly required: Uint8Array;
  readonly expanded: number;
  complete: boolean;
  readonly remaining: number;
  readonly parkings: number;
  private readonly occupied: Uint8Array[];
  readonly w: World;
  order?: EventOrder;
  rules?: Rules;
  compileVisits = 0;
  useEventSites = true;
  constructor(w: World, phases: Phase[], expanded = 0) {
    this.w = w;
    this.phases = phases;
    this.expanded = expanded;
    this.remaining = phases[0]?.required.length ?? w.goals.length;
    this.complete = this.remaining === 0;
    this.parkings = phases.filter((p) => p.transfer && !p.transfer.remove).length;
    this.occupied = phases.map((p) => w.mask(p.required));
    this.required = w.mask(phases.flatMap((p) => p.required));
  }
  status(occ: Uint8Array) {
    let phase = this.phases.length - 1;
    while (phase >= 0 && !this.phases[phase]!.required.every((x) => occ[x])) phase--;
    const packed =
      this.order?.count(occ) ??
      (phase < 0
        ? (this.phases[0]?.required.reduce((n, x) => n + occ[x]!, 0) ?? 0)
        : this.phases[phase]!.required.length);
    return { phase, packed };
  }
  children(occ: Uint8Array, nearOnly = true) {
    const miss = this.phases.map((phase) => phase.required.reduce((n, p) => n + Number(!occ[p]), 0));
    const near: number[] = [];
    for (let i = miss.length - 1; i >= 0; i--) if (!nearOnly || miss[i]! <= 1) near.push(i);
    return (from: number, to: number, used: Uint8Array) => {
      const absent = (i: number) => miss[i]! + this.occupied[i]![from]! - this.occupied[i]![to]!;
      const phase = near.find((i) => absent(i) === 0) ?? -1;
      const packed =
        this.order?.count(used) ??
        (phase >= 0
          ? this.phases[phase]!.required.length
          : this.phases.length
            ? this.phases[0]!.required.length - absent(0)
            : 0);
      return { phase, packed };
    };
  }
  placed(p: number, phase: number) {
    return !!this.occupied[Math.max(0, phase)]?.[p];
  }
  inPlan(p: number, phase: number) {
    if (this.useEventSites && this.order?.sites) return !!this.order.sites[p];
    return this.placed(p, phase);
  }
  prepare(_s: State, occ: Uint8Array, a: Analysis) {
    this.rules?.advise(occ, a);
  }
  events(compact = true, mode = 1) {
    const initial = this.phases[0]?.required ?? [];
    const transfers = this.phases
      .flatMap(({ transfer: m }) => (m ? [{ from: m.remove ? -1 : m.to, to: m.from }] : []))
      .filter((m) => m.from !== m.to);
    const atStart = initial.map((to) => ({ from: -2, to }));
    if (mode >= 2) {
      const fixed = atStart.filter((e) => this.w.goal[e.to]);
      const last = transfers.filter(
        (e, i) => this.w.goal[e.to] && !transfers.some((x, j) => j > i && x.from === e.to),
      );
      return new EventOrder([...fixed, ...last.map((e) => ({ from: -1, to: e.to }))], 0, mode);
    }
    const seq: { from: number; to: number }[] = [];
    for (const m of transfers) {
      const a = seq.at(-1);
      if (a && a.to === m.from) {
        a.to = m.to;
        if (a.to === a.from) seq.pop();
      } else seq.push(m);
    }
    const order = new EventOrder([...atStart, ...seq], initial.length);
    return compact && initial.length === this.w.goals.length && initial.length ? order.permanent() : order;
  }
  static fromSuffix(w: World, end: Endpoint) {
    const arrival = new Map(end.state.boxes.filter((x) => w.goal[x]).map((b) => [b, -1]));
    end.actions.forEach(({ from, dir }, step) => {
      arrival.delete(from);
      const to = w.next(from, dir);
      if (w.goal[to]) arrival.set(to, step);
    });
    const goals = w.goals.slice().sort((a, b) => (arrival.get(a) ?? Infinity) - (arrival.get(b) ?? Infinity));
    return new Plan(
      w,
      Array.from({ length: goals.length + 1 }, (_, k) => ({
        required: ordered(goals.slice(0, k)),
        player: end.state.player,
      })),
    );
  }
}
export function fromExtractions(
  w: World,
  root: number,
  steps: Extraction[],
  expanded: number,
  split = false,
) {
  const boxes = w.goals.slice(),
    phases: Phase[] = [{ required: boxes.slice(), player: root }];
  const save = (m: Extraction) => phases.push({ required: ordered(boxes), player: m.player, transfer: m });
  for (const step of steps) {
    const i = boxes.indexOf(step.from);
    if (i < 0) throw Error('Plan removes a missing item');
    if (step.remove) {
      if (split && step.from !== step.to) {
        boxes[i] = step.to;
        save({ ...step, remove: false });
      }
      boxes.splice(i, 1);
      save(split ? { ...step, from: step.to } : step);
    } else {
      boxes[i] = step.to;
      save(step);
    }
  }
  return new Plan(w, phases.reverse(), expanded);
}

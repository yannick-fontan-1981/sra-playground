import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { composePlan, type ComposableEffect } from './effect-composer.ts';
import { createTemporalEvidence } from './temporal-evidence.ts';
import { inferWitnessedSuffixCycle, type WitnessedCycle } from './witnessed-cycle.ts';

export type LightTiming = {
  samples: string[];
  elapsed: number;
  period: number;
  waitTicks: number;
  stopped: boolean;
  transientEvidence?: Pick<WitnessedCycle<string>, 'onset' | 'witnesses'>;
  waitProof?: string;
  phaseProof?: string;
  currentProof?: string;
  measurements?: { through: number; ref: string }[];
};
export type LightRoute = { point: NativePoint; route: NativePoint[] };
type TimedStep = LightRoute & { wait?: true };
type View = { actor: NativePoint; goal: NativePoint; light: number; guardInk: number; walls: number };
const key = ([x, y]: NativePoint) => x + ',' + y;
const equal = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];

export function exposureMask(rows: NativeRows, view: View, pitch: number): string {
  const width = rows[0]!.length, height = rows.length - pitch;
  const pixels = new Uint8Array(Math.ceil(width * height / 8));
  const mark = (x: number, y: number) => {
    if (x >= 0 && x < width && y >= 0 && y < height) {
      const i = y * width + x;
      pixels[i >> 3] = pixels[i >> 3]! | 1 << (i & 7);
    }
  };
  const [gx, gy] = view.goal;
  let illuminatedAtGoal = false;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const ink = rows[y]![x];
    if (ink !== view.light && ink !== view.guardInk) continue;
    mark(x, y);
    if (x >= gx - 1 && x <= gx + pitch && y >= gy - 1 && y <= gy + pitch) illuminatedAtGoal = true;
    if (ink !== view.guardInk || rows[y]![x + 2] !== ink || rows[y + 2]?.[x] !== ink || rows[y + 2]?.[x + 2] !== ink) continue;
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) mark(x + dx, y + dy);
  }
  // The exit sprite hides its floor. Treat light along its edge as possible exposure beneath it.
  if (illuminatedAtGoal) for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) mark(gx + dx, gy + dy);
  return btoa(String.fromCharCode(...pixels));
}

export function collectLightTiming(timing: LightTiming | null, before: NativeRows, after: NativeRows, frames: readonly NativeRows[],
  view: View, pitch: number, allowWitnessedTransient = false, returnRef?: string): LightTiming | null {
  if (frames.length < 4 || frames.some(rows => rows[1]?.[1] !== view.walls)) return null;
  const observed = frames.map(rows => exposureMask(rows, view, pitch));
  const ticks = observed.length - 2;
  const first = exposureMask(before, view, pitch), last = exposureMask(after, view, pitch);
  if (observed[0] !== first || observed.at(-1) !== last || observed.at(-2) !== last
    || (timing && (timing.waitTicks !== ticks
      || (timing.period ? timing.samples[timing.elapsed % timing.period] : timing.samples.at(-1)) !== first))) return null;
  const measurements = returnRef && !timing?.period
    ? [...(timing?.measurements ?? []), { through: (timing?.elapsed ?? 0) + ticks, ref: returnRef }]
    : timing?.measurements ?? [];
  const proofs = (period: number) => returnRef ? { waitProof: timing?.waitProof ?? returnRef, measurements,
    ...(period ? { phaseProof: timing?.phaseProof ?? returnRef, currentProof: returnRef } : {}) } : {};
  if (timing?.period) {
    const start = timing.elapsed;
    if (!observed.slice(1, -1).every((mask, index) => mask === timing.samples[(start + index + 1) % timing.period])) return null;
    return { ...timing, elapsed: start + ticks, ...proofs(timing.period) };
  }
  const samples = [...(timing?.samples ?? [first]), ...observed.slice(1, -1)];
  const origin = samples[0]!;
  const confirmation = pitch * 2 + 1;
  let period = 0;
  for (let length = 2; length + confirmation <= samples.length; length++) {
    if (samples[length] !== origin || !samples.slice(0, length).some(mask => mask !== origin)) continue;
    if (samples.every((mask, i) => i < length || mask === samples[i - length])) { period = length; break; }
  }
  if (!period && allowWitnessedTransient) {
    const cycle = inferWitnessedSuffixCycle(samples);
    if (cycle) {
      const { onset, phases, witnesses } = cycle;
      const rotated = phases.map((_, index) => phases[(index - onset % phases.length + phases.length) % phases.length]!);
      return { samples: rotated, elapsed: samples.length - 1, period: phases.length, waitTicks: ticks, stopped: false,
        transientEvidence: { onset, witnesses }, ...proofs(phases.length) };
    }
  }
  if (!period && returnRef && samples.length >= 25) {
    const learned = createTemporalEvidence({ maxPeriod: 24, minimumSpan: 24 });
    const masks = [...new Set(samples)], ids = new Map(masks.map((mask, index) => [mask, index]));
    let receipt = 0;
    samples.forEach((mask, tick) => {
      while (measurements[receipt] && tick > measurements[receipt]!.through) receipt++;
      const ref = measurements[receipt]?.ref;
      if (ref) learned.observe({ tick, value: ids.get(mask)!, ref, reliable: true });
    });
    const periods = learned.hypotheses();
    const candidate = periods[0];
    // Compare each pair over the product of their periods to cover the entire joint cycle.
    if (candidate && periods.every(other => Array.from({ length: other.period * candidate.period }, (_, i) =>
      candidate.phases[i % candidate.period] === other.phases[i % other.period]).every(Boolean))) {
      return { samples: candidate.phases.map(id => masks[id]!), elapsed: samples.length - 1, period: candidate.period,
        waitTicks: ticks, stopped: false, ...proofs(candidate.period) };
    }
  }
  return { samples: period ? samples.slice(0, period) : samples, elapsed: samples.length - 1,
    period, waitTicks: ticks, stopped: !period && samples.length >= 320, ...proofs(period) };
}

export function sampledExposureSites(samples: readonly string[], points: readonly NativePoint[], width: number, pitch: number): string[] {
  const masks = samples.map(mask => atob(mask));
  return points.filter(([x, y]) => masks.some(mask => {
    for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) {
      const i = (y + dy) * width + x + dx;
      if (mask.charCodeAt(i >> 3) & (1 << (i & 7))) return true;
    }
    return false;
  })).map(key);
}

export function searchLightTiming(timing: LightTiming, view: View, pitch: number, width: number, height: number,
  routes: (start: NativePoint) => Map<string, LightRoute>, remaining: number): TimedStep | null {
  return composeLightTiming(timing, view, pitch, width, height, routes, remaining)?.step ?? null;
}

export function composeObservedLightAccess(timing: LightTiming, view: View, pitch: number, width: number, height: number,
  routes: (start: NativePoint) => Map<string, LightRoute>, remaining: number, currentRef: string, visibleMask: string) {
  if (!timing.waitProof || !timing.phaseProof || timing.currentProof !== currentRef
    || timing.samples[timing.elapsed % timing.period] !== visibleMask) return null;
  const inputs = { control: timing.waitProof, phase: timing.phaseProof, access: currentRef };
  const result = composeLightTiming(timing, view, pitch, width, height, routes, remaining,
    [inputs.control, inputs.phase, inputs.access, ...timing.measurements?.map(measurement => measurement.ref) ?? []]);
  return result && { ...result, inputs };
}

function composeLightTiming(timing: LightTiming, view: View, pitch: number, width: number, height: number,
  routes: (start: NativePoint) => Map<string, LightRoute>, remaining: number,
  evidence: readonly string[] = []) {
  const { period, elapsed, waitTicks, samples } = timing;
  if (!period || elapsed < 0 || remaining < 1) return null;
  const masks = samples.map(mask => atob(mask));
  const clear = masks.map(() => new Uint8Array(width * height));
  const safe = (x: number, y: number, at: number) => {
    if (x < 0 || y < 0 || x + pitch > width || y + pitch > height) return false;
    const phase = at % period, i = y * width + x, cache = clear[phase]!;
    if (cache[i]) return cache[i] === 1;
    const mask = masks[phase]!;
    for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) {
      const p = (y + dy) * width + x + dx;
      if (mask.charCodeAt(p >> 3) & (1 << (p & 7))) { cache[i] = 2; return false; }
    }
    cache[i] = 1;
    return true;
  };
  const routeSafe = (start: NativePoint, at: number, route: NativePoint[]) => {
    let [x, y] = start;
    for (const [nx, ny] of route) {
      const dx = Math.sign(nx - x), dy = Math.sign(ny - y);
      for (let step = 0; step < pitch; step++) {
        x += dx;
        y += dy;
        if (!safe(x, y, ++at)) return false;
      }
    }
    return true;
  };
  const toExit = routes(view.goal);
  const ordered = new Map<string, LightRoute[]>();
  type State = { point: NativePoint; at: number };
  function* choices({ point, at }: State): Generator<ComposableEffect<State, TimedStep>> {
    const id = key(point);
    let options = ordered.get(id);
    if (!options) {
      options = [...routes(point).values()].filter(route => route.route.length && toExit.has(key(route.point)))
        .sort((a, b) => toExit.get(key(a.point))!.route.length - toExit.get(key(b.point))!.route.length);
      ordered.set(id, options);
    }
    for (const option of options) {
      yield { action: option, after: { point: option.point, at: at + option.route.length * pitch }, evidence,
        requires: [{ relation: 'route_footprint_clear_each_phase', holds: before => routeSafe(before.point, before.at, option.route) }] };
    }
    yield { action: { point, route: [], wait: true }, after: { point, at: at + waitTicks }, evidence,
      requires: [{ relation: 'stopping_footprint_clear_during_observed_wait', holds: before =>
        Array.from({ length: waitTicks }, (_, tick) => safe(before.point[0], before.point[1], before.at + tick + 1)).every(Boolean) }] };
  }
  const plan = composePlan({ initial: { point: view.actor, at: elapsed },
    key: state => key(state.point) + '/' + state.at % period,
    goal: { relation: 'safe_exit_reached', holds: state => equal(state.point, view.goal) },
    choices, budget: { commands: remaining, states: 4000 } });
  const step = plan?.effects[0]?.action;
  return step ? { step, evidence: [...new Set(plan.effects.flatMap(effect => effect.evidence ?? []))],
    commands: plan.effects.length, explored: plan.explored } : null;
}

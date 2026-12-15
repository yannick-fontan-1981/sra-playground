import { compareTimedReturn, scheduledRoute } from './inner-voice-scheduled-route.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedPeriod } from './phase-continuation.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';

export type LightTiming = {
  samples: string[];
  elapsed: number;
  period: number;
  waitTicks: number;
  stopped: boolean;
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
  view: View, pitch: number): LightTiming | null {
  if (frames.length < 4 || frames.some(rows => rows[1]?.[1] !== view.walls)) return null;
  const observed = frames.map(rows => exposureMask(rows, view, pitch));
  const ticks = observed.length - 2;
  const first = exposureMask(before, view, pitch), last = exposureMask(after, view, pitch);
  if (observed[0] !== first || observed.at(-1) !== last || observed.at(-2) !== last
    || (timing && (timing.waitTicks !== ticks || timing.samples.at(-1) !== first))) return null;
  const samples = [...(timing?.samples ?? [first]), ...observed.slice(1, -1)];
  const period = observedPeriod(samples, pitch * 2 + 1);
  return { samples: period ? samples.slice(0, period) : samples, elapsed: samples.length - 1,
    period, waitTicks: ticks, stopped: !period && samples.length >= 320 };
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

export function planLightTiming(timing: LightTiming, view: View, pitch: number, width: number, height: number,
  routes: (start: NativePoint) => Map<string, LightRoute>, remaining: number) {
  const { period, elapsed, waitTicks, samples } = timing;
  if (!period || samples.length !== period || elapsed < 0 || remaining < 1 || pitch < 1 ||
    ![pitch, waitTicks, width, height].every(Number.isSafeInteger) ||
    waitTicks < 0 || width < pitch || height < pitch || timing.stopped) return null;
  const bytes = Math.ceil(width * height / 8);
  if (samples.some(s => !/^[A-Za-z0-9+/]+={0,2}$/.test(s) || s.length !== 4 * Math.ceil(bytes / 3))) return null;
  const masks = samples.map(mask => atob(mask));
  if (masks.some(mask => mask.length !== bytes)) return null;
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
      if ((x !== nx && y !== ny) || Math.abs(nx-x) + Math.abs(ny-y) !== pitch) return false;
      const dx = Math.sign(nx - x), dy = Math.sign(ny - y);
      for (let step = 0; step < pitch; step++) {
        x += dx;
        y += dy;
        if (!safe(x, y, ++at)) return false;
      }
    }
    return true;
  };
  const goalKey = key(view.goal), toExit = routes(view.goal);
  const ordered = new Map<string, LightRoute[]>();
  const firstExposure = (point: NativePoint, at: number, duration: number) => {
    for (let i = 1; i <= duration; i++) if (!safe(point[0], point[1], at + i)) return at + i;
    return null;
  };
  const plan = scheduledRoute<NativePoint, TimedStep>({
    start: view.actor, now: elapsed, period, remaining, identity: key, limit: 4000,
    accepts: point => equal(point, view.goal),
    *advance(point, at) {
      const id = key(point);
      let options = ordered.get(id);
      if (!options) {
        options = [...routes(point).values()].filter(route => route.route.length && toExit.has(key(route.point)))
          .sort((a, b) => toExit.get(key(a.point))!.route.length - toExit.get(key(b.point))!.route.length);
        ordered.set(id, options);
      }
      for (const action of options) {
        if (equal(action.point, action.route.at(-1)!) && routeSafe(point, at, action.route))
          yield { to: action.point, duration: action.route.length * pitch, action };
      }
      if (waitTicks > 0 && firstExposure(point, at, waitTicks) === null) {
        yield { to: point, duration: waitTicks, action: { point, route: [], wait: true } };
      }
    },
  });
  if (!plan?.first) return null;
  let at = elapsed, origin = view.actor;
  const legs=plan.steps.slice(0,maximumCommittedActions).map((step,index)=>{
    const direct = ordered.get(key(origin))?.find(option => key(option.point) === goalKey);
    const suffix = plan.steps.slice(index);
    const comparison = direct && suffix.length>1 && !suffix.some(s=>s.wait)
      ? compareTimedReturn({
        departure: key(origin), now: at, period, remaining:remaining-index, waitTicks,
        steps: suffix.map(s=>s.route.map(key)), direct: direct.route.map(key), tickPerStep: pitch,
        interrupted: duration => firstExposure(origin, at, duration),
      }) : undefined;
    const through=at+(step.wait?waitTicks:step.route.length*pitch);
    const leg={origin,at,through,point:step.point,route:step.route,...(step.wait?{wait:true as const}:{}),
      ...(comparison ? {comparison} : {})};
    origin=step.point;
    at=through;
    return leg;
  });
  return { first: plan.first, commands: plan.depth, arrival: plan.tick, legs };
}

export type TimedLeg = NonNullable<ReturnType<typeof planLightTiming>>['legs'][number];

export function searchLightTiming(...input: Parameters<typeof planLightTiming>): TimedStep | null {
  return planLightTiming(...input)?.first ?? null;
}

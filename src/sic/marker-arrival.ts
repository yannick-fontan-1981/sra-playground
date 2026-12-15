import type { NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import { commonWindow, type observedTrack } from './inner-voice-windows.ts';
import { scheduledRoute } from './inner-voice-scheduled-route.ts';

export type MarkerCycle = {
  positions: NativePoint[];
  phase: number;
  cadence?: NonNullable<ReturnType<typeof observedTrack>>;
};
type Move = { command: NativeCommand; x: number; y: number };
const key = (point: NativePoint) => point.join(',');

// The spatial reader supplies measured movements. A stationary operation
// must be explicitly available as a neutral step in that reader's model.
export function markerArrival(input: {
  at: NativePoint;
  sites: ReadonlySet<string>;
  moves: readonly Move[];
  remaining: number;
  blocked?: (at: NativePoint, command: NativeCommand) => boolean;
  fixed?: ReadonlySet<string>;
  cycle?: MarkerCycle;
}) {
  const { at, sites, moves, remaining, blocked, fixed, cycle } = input;
  if (!sites.has(key(at)) || Boolean(fixed) === Boolean(cycle)) return;
  const period = cycle?.positions.length ?? 1;
  if (!period || (cycle && (cycle.phase >= period || cycle.phase < 0))) return;
  const masks = new Map<string, boolean[]>();
  if (cycle)
    for (const [i, p] of cycle.positions.entries()) {
      const k = key(p),
        mask = masks.get(k) ?? Array<boolean>(period).fill(false);
      mask[i] = true;
      masks.set(k, mask);
    }
  const selected = scheduledRoute({
    start: at,
    now: cycle?.phase ?? 0,
    period,
    remaining: remaining - 2,
    identity: key,
    accepts: (p, tick) => {
      if (fixed) return fixed.has(key(p));
      const phases = masks.get(key(p));
      return !!phases && commonWindow([{ start: tick, end: tick + 1, phases }], 2).status === 'ready';
    },
    *advance(p) {
      for (const { command, x, y } of moves) {
        const to: NativePoint = [p[0] + x, p[1] + y];
        if (!sites.has(key(to)) || blocked?.(p, command)) continue;
        yield { to, duration: 1, action: { command, landing: x || y ? to : null } };
      }
    },
  });
  if (!selected) return;
  return {
    at: selected.state,
    first: selected.first,
    depth: selected.depth,
    ...(selected.delay ? { delay: selected.delay } : {}),
  };
}

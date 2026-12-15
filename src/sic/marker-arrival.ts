import type { NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import { commonWindow, type observedTrack } from './inner-voice-windows.ts';
import { orderedRoles, reconsiderCadence } from './inner-voice-cadence.ts';
import { scheduledRoute } from './inner-voice-scheduled-route.ts';

export type MarkerCycle = {
  positions: NativePoint[];
  phase: number;
  cadence?: NonNullable<ReturnType<typeof observedTrack>>;
};
type Move = { command: NativeCommand; x: number; y: number };
const key = (point: NativePoint) => point.join(',');

// Re-identify an ordered track by its repeated roles. The old coordinates
// may differ. The current phase and location still need a local observation.
export function recallTrack(cycle: MarkerCycle, at: string, visible: boolean) {
  const old = cycle.cadence;
  if (
    !old ||
    old.period !== cycle.positions.length ||
    !Number.isInteger(cycle.phase) ||
    !cycle.positions[cycle.phase]
  )
    return;
  const values = cycle.positions.map(key);
  const first = values.findIndex((v, i) => i > 0 && v !== values[i - 1]);
  const claim = old.question.evidence[0]?.terms;
  if (first < 1 || !claim?.[1] || !claim[2]) return;
  const learned = [claim[1], claim[2]] as const;
  const present = [values[first - 1]!, values[first]!] as const;
  const shape = orderedRoles(values).join('/');
  // Archived tracks predate the role sequence. They can only bind the
  // original measured transition. No new spatial transfer is inferred.
  const roles = old.roles?.join('/') ?? (learned[0] === present[0] && learned[1] === present[1] ? shape : '');
  return reconsiderCadence(at, old.question, {
    unit: 'command',
    learned,
    present,
    scope: roles,
    currentScope: shape,
    rebound: visible,
  });
}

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

import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { Recording } from './recorded-replay-access.ts';

export type TargetRole = 'measure_shift' | 'hold_contact';
export type Priority = readonly [TargetRole, TargetRole] | null;
type Prefix = Pick<Recording, 'scene' | 'preparation' | 'preparations' | 'path' | 'paths' | 'lane' |
  'lanePreparation' | 'transferPlan' | 'pending' | 'pendingPulse'>;
type Target = { position: NativePoint; role: TargetRole };
type Measured = { position: NativePoint; ref: string; tick: number; retained: boolean };
export type TargetInputs = { status: 'ready'; targets: Target[]; measured: Measured[] }
  | { status: 'unknown'; reason: string };
const key = (p: NativePoint) => JSON.stringify(p);

// Called only when replanning. No proposed node, command, route or outcome is an input.
// The specialist recognizes the displacement sites. A null event is a positive
// indication of an untried site, not an inference from a missing observation.
export function recordingTargetInputs(s: Prefix): TargetInputs | undefined {
  if (s.paths.length || s.scene.slots.length < 2 || s.lane || s.lanePreparation || s.transferPlan
    || s.pending.length || s.pendingPulse || (!s.preparation && !s.preparations)
    || (s.scene.transfer && !s.preparations)) return;
  const probes = s.preparations ?? [s.preparation!];
  const sites = new Set(s.scene.nodes.map(n => key(n.position)));
  const assigned = new Set<string>();
  const measured: Measured[] = [];
  const targets: Target[] = [];
  if (!probes.length || s.preparation && s.preparations || sites.size !== s.scene.nodes.length)
    return { status: 'unknown', reason: 'ambiguous_scene' };
  for (const { node: { position }, event } of probes) {
    if (!sites.has(key(position)) || assigned.has(key(position)))
      return { status: 'unknown', reason: 'ambiguous_binding' };
    assigned.add(key(position));
    if (event === null) targets.push({ position, role: 'measure_shift' });
    else {
      if (!event?.ref || !event.changes?.length || typeof event.retained !== 'boolean'
        || !Number.isSafeInteger(event.tick) || event.tick < 1 || event.tick >= s.path.length
        || key(s.path[event.tick]!) !== key(position))
        return { status: 'unknown', reason: 'unverified_measurement' };
      measured.push({ position, ref: event.ref, tick: event.tick, retained: event.retained });
    }
  }
  for (const { position } of s.scene.nodes) {
    if (!assigned.has(key(position))) targets.push({ position, role: 'hold_contact' });
  }
  return { status: 'ready', targets, measured };
}

// Stable order preserves the planner's tie breaker. No change to feasibility checks.
export function eligibleTargets(targets: readonly Target[], priority: Priority) {
  if (!priority || !targets.some(t => t.role === priority[0])) return targets;
  return targets.filter(t => t.role !== priority[1]);
}

export type TargetDecision = {
  origin: 'specialist' | 'compiled' | 'unresolved';
  before: string;
  inputs: TargetInputs;
  applied: Priority;
  offered: readonly NativePoint[];
};

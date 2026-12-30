import type { Lease, Checkpoint } from '../search-coordinator.ts';
import type { Shift } from './world.ts';
import type { Session, Outcome, Trial, Run } from './run.ts';

export interface Slot {
  start: (options: Trial) => Session;
  weight?: number;
  maxNodes?: number;
  label: string;
}
export interface SwitchPolicy {
  next?: (finished: number, live: number[], pulses: (Checkpoint<Shift> | undefined)[]) => number;
  onEnd?: (slot: number, out: Outcome) => void;
  /** A sibling waiting to start observes cancellation at its first
   * search turn. Its planner may issue several zero-work checkpoints. */
  finishFirstTurn?: boolean;
  preferPrimary?: boolean;
  /** The alternating macro engines divide the live quota evenly. Dive
   * retains its half even when the second search has already finished. */
  divide?: 'live' | 'fixed';
}
/** Co-operative lane sharing. Only one search executes at once, and every
 * suspended queue keeps its reservation until it is disposed. */
export function* interleave(run: Run, slots: Slot[], policy: SwitchPolicy = {}): Session {
  const leases: Lease<Shift>[] = slots.map(() => ({ bytes: 0, mail: [], proofs: run.lease.proofs }));
  const jobs = slots.map(({ start, maxNodes }, i) =>
    start({
      ...run.trial,
      lease: leases[i],
      deadline: run.deadline,
      maxNodes: maxNodes ?? run.trial.maxNodes,
    }),
  );
  const pulses: (Checkpoint<Shift> | undefined)[] = slots.map(() => undefined);
  const results: (Outcome | undefined)[] = slots.map(() => undefined);
  const open = new Set(slots.map((_, i) => i));
  let active = 0,
    last: Outcome | undefined;
  const distribute = () => {
    const floor = Array.from(open, (i) => pulses[i]?.stored ?? 0).reduce((s, n) => s + n, 0);
    const total = Array.from(open, (i) => slots[i]!.weight ?? 1).reduce((s, n) => s + n, 0);
    for (const i of open) {
      const spare = Math.max(run.lease.bytes - floor, 0);
      leases[i]!.bytes = policy.divide
        ? Math.floor(run.lease.bytes / (policy.divide === 'live' ? open.size : slots.length))
        : (pulses[i]?.stored ?? 0) + Math.floor(((slots[i]!.weight ?? 1) * spare) / total);
    }
    return floor;
  };
  try {
    while (open.size) {
      const stored = distribute();
      if (stored > run.lease.bytes) return run.end('memory');
      const step = jobs[active]!.next();
      if (step.done) {
        last = results[active] = step.value;
        open.delete(active);
        policy.onEnd?.(active, last);
        pulses[active] = undefined;
        if (last.route && policy.finishFirstTurn) {
          for (const i of open) {
            if (pulses[i]) continue;
            while (!run.trial.stopped?.() && performance.now() < run.deadline) {
              if (distribute() > run.lease.bytes) break;
              const pending = jobs[i]!.next();
              if (pending.done) {
                results[i] = pending.value;
                pulses[i] = undefined;
                open.delete(i);
                policy.onEnd?.(i, pending.value);
                break;
              }
              const pulse = (pulses[i] = pending.value);
              if (pulse.expanded) break;
              if (run.trial.lease) yield { ...pulse, stored: distribute(), expanded: last.stats.work };
            }
          }
        }
        if (last.route || last.end === 'canceled') break;
      } else {
        const c = (pulses[active] = step.value);
        for (const i of open)
          if (i !== active && leases[i]!.mail.length < 128) leases[i]!.mail.push(...c.witnesses);
        if (run.trial.lease) {
          yield {
            ...c,
            expanded: pulses.reduce((s, p, i) => s + (p?.expanded ?? results[i]?.stats.work ?? 0), 0),
            stored: distribute(),
            request: pulses.reduce((s, p) => s + (p?.request ?? 0), 0),
            witnesses: c.witnesses,
          };
          const mail = run.lease.mail.splice(0);
          for (const i of open) if (leases[i]!.mail.length < 128) leases[i]!.mail.push(...mail);
        }
      }
      if (open.size) {
        const live = [...open];
        const next = policy.next?.(active, live, pulses);
        active = next !== undefined && open.has(next) ? next : (live.find((i) => i > active) ?? live[0]!);
      }
    }
    if (!last) return run.end('inapplicable');
    if (policy.preferPrimary && !last.route && last.end !== 'canceled' && results[0]) {
      active = 0;
      last = results[0];
    }
    const stats = last.stats;
    let total = 0;
    for (const [i, s] of slots.entries()) {
      const read = results[i]?.stats.work ?? pulses[i]?.expanded ?? 0;
      stats.extra['work_' + s.label] = read;
      const finished = results[i];
      if (finished) {
        (stats.details ??= {})['end_' + s.label] = finished.route ? '' : finished.end;
        if (finished.stats.details?.restarts)
          stats.details['restarts_' + s.label] = finished.stats.details.restarts;
      }
      total += read;
    }
    stats.ms = Math.trunc(performance.now() - run.started);
    stats.work = total;
    stats.extra.slot = active;
    stats.bytes += pulses.reduce((n, p) => n + (p?.stored ?? 0), 0);
    return last;
  } finally {
    for (const i of open) jobs[i]!.return(run.end('canceled'));
  }
}

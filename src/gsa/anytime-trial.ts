import type { Trial } from './relay-portfolio.ts';
import type { Lease } from './search-coordinator.ts';

// Race a planner with a provisional order. Only complete plans replace
// the provisional search. Both allocations count against the same limit.
export function anytimeTrial<S, A, P>(
  build: (
    start: S,
    target: S | undefined,
    limit: number,
    bytes: number,
  ) => Generator<number, { expanded: number; plan?: P }>,
  trial: (plan?: P) => Trial<S, A>,
  { initial = 64, ratio = 8, plannerShare = 0.2 } = {},
): Trial<S, A> {
  if (
    !Number.isSafeInteger(initial) ||
    initial < 0 ||
    !Number.isFinite(ratio) ||
    ratio <= 0 ||
    !(plannerShare > 0 && plannerShare < 1)
  )
    throw RangeError('Invalid anytime schedule');
  return function* (start, target, limit, lease) {
    const cap = Math.floor(limit * plannerShare);
    const reserve = Math.floor(lease.bytes * plannerShare);
    if (!cap || !reserve) return yield* trial()(start, target, limit, lease);
    const planner = build(start, target, cap, reserve);
    const memory: Lease<A> = { bytes: lease.bytes - reserve, mail: [] };
    let running: ReturnType<Trial<S, A>> | undefined;
    let planned = 0,
      used = 0,
      done = false,
      finished = false;
    for (;;) {
      const goal = finished ? Infinity : initial + ratio * used;
      while (!done && (planned < goal || planned === cap)) {
        const p = planner.next();
        const n = p.done ? p.value.expanded : p.value;
        if (!Number.isSafeInteger(n) || n < planned || n > cap) throw Error('Invalid planning count');
        planned = n;
        if (p.done) {
          done = true;
          if (p.value.plan !== undefined) {
            running?.return({ status: 'budget', expanded: used });
            const offset = planned + used;
            const next = trial(p.value.plan)(start, target, limit - offset, lease);
            for (;;) {
              const s = next.next();
              if (s.done) return { ...s.value, expanded: s.value.expanded + offset };
              yield { ...s.value, expanded: s.value.expanded + offset };
            }
          }
        }
      }
      if (finished) return { status: 'budget', expanded: planned + used };
      memory.bytes = lease.bytes - (done ? 0 : reserve);
      memory.mail = lease.mail.splice(0);
      running ??= trial()(start, target, limit - (done ? planned : cap), memory);
      const s = running.next();
      used = s.value.expanded;
      if (s.done) {
        if (s.value.status === 'solved' || done) return { ...s.value, expanded: planned + used };
        finished = true;
        continue;
      }
      const held = done ? 0 : reserve;
      yield {
        ...s.value,
        expanded: planned + used,
        stored: s.value.stored + held,
        request: s.value.request + held,
      };
    }
  };
}

import type { Trial } from './relay-portfolio.ts';
import type { Witness, Lease } from './search-coordinator.ts';

// Sources build orders cooperatively. The enclosing relay keeps a fixed
// engine running beside this stream. An order is never proof of a solution.
export function planStream<S, A, P>(
  sources: readonly ((
    start: S,
    target: S | undefined,
    cap: number,
    bytes: number,
  ) => Generator<number, { plan?: P; expanded: number }>)[],
  options: {
    signature: (p: P) => string;
    trial: (p: P) => Trial<S, A>;
    credit: (w: Witness<A>, target: S | undefined) => number;
    slice?: number;
  },
): Trial<S, A> {
  const { slice = 2048 } = options;
  if (!sources.length || !Number.isSafeInteger(slice) || slice < 1) throw RangeError('Invalid plan stream');
  return function* (start, target, limit, lease) {
    const signatures = new Set<string>();
    const lanes = sources.map((build, i) => {
      const cap = Math.floor(limit / sources.length) + Number(i < limit % sources.length);
      const memory: Lease<A> = { bytes: Math.floor(lease.bytes / sources.length), mail: [] };
      const source = build(start, target, cap, memory.bytes);
      function* search() {
        let point = source.next();
        while (!point.done) {
          yield {
            expanded: point.value,
            stored: memory.bytes,
            request: memory.bytes,
            witnesses: [] as Witness<A>[],
          };
          point = source.next();
        }
        const { plan, expanded } = point.value;
        if (plan === undefined || expanded >= cap) return { status: 'budget' as const, expanded };
        const id = options.signature(plan);
        if (signatures.has(id)) return { status: 'budget' as const, expanded };
        signatures.add(id);
        const trial = options.trial(plan)(start, target, cap - expanded, memory);
        let step = trial.next();
        while (!step.done) {
          yield { ...step.value, expanded: expanded + step.value.expanded };
          step = trial.next();
        }
        return { ...step.value, expanded: expanded + step.value.expanded };
      }
      return { it: search(), memory, used: 0, done: !cap, score: 0, cap };
    });
    let expanded = 0;
    for (let quantum = slice; lanes.some((l) => !l.done); quantum = Math.min(limit, quantum * 2)) {
      lanes.sort((a, b) => b.score - a.score);
      for (const lane of lanes) {
        if (lane.done) continue;
        const end = lane.used + quantum;
        do {
          const mail = lease.mail.splice(0);
          if (mail.length)
            for (const peer of lanes)
              if (!peer.done) peer.memory.mail = peer.memory.mail.concat(mail).slice(-32);
          const step = lane.it.next();
          if (step.value.expanded < lane.used || step.value.expanded > lane.cap)
            throw Error('Invalid stream count');
          expanded += step.value.expanded - lane.used;
          lane.used = step.value.expanded;
          if (step.done) {
            lane.done = true;
            if (step.value.status === 'solved') return { ...step.value, expanded };
            break;
          }
          for (const w of step.value.witnesses)
            if (!w.reverse) lane.score = Math.max(lane.score, options.credit(w, target));
          // Suspended builders and searches keep their entire reservation.
          const stored = lanes.reduce((n, l) => n + (l.done ? 0 : l.memory.bytes), 0);
          yield { expanded, stored, request: stored, witnesses: step.value.witnesses };
        } while (lane.used < end);
      }
    }
    return { status: 'budget', expanded };
  };
}

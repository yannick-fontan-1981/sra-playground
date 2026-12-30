import type { RelayModel, Trial } from './relay-portfolio.ts';
import type { Lease } from './search-coordinator.ts';

// Only a denied memory request permits a fresh frontier. Each phase
// inherits the remaining work allowance. A different root requires a
// replayable prefix, and exhaustion there says nothing about the start.
export function reverseRing<S, A>(
  model: RelayModel<S, A>,
  phaseTrial: (phase: number) => Trial<S, A>,
  { retries = 3, seedFirst = false, all = false, capacity = 16 } = {},
): Trial<S, A> {
  if (!Number.isSafeInteger(retries) || retries < 0 || !Number.isSafeInteger(capacity) || capacity < 1)
    throw RangeError('Invalid reverse ring bounds');
  return function* (start, target, limit, lease) {
    const posts = new Map<string, { state: S; actions: A[] }>();
    const groups = new Set<string>();
    function replay(s: S, path: A[]) {
      for (const a of path) {
        if (model.solved(s)) return;
        const t = model.apply(s, a);
        if (t === undefined) return;
        s = t;
      }
      return s;
    }
    function receive() {
      for (const w of lease.mail.splice(0)) {
        if (w.reverse || !w.actions.length || w.actions.length > 512) continue;
        const state = replay(start, w.actions);
        if (state === undefined || model.key(state) !== w.key || model.solved(state)) continue;
        const group = all ? w.key : (model.group?.(state) ?? w.key);
        if (groups.has(group)) continue;
        posts.delete(group);
        if (posts.size >= capacity) posts.delete(posts.keys().next().value!);
        posts.set(group, { state, actions: w.actions });
      }
    }
    let spent = 0;
    for (let phase = 0; phase <= retries && spent < limit; phase++) {
      receive();
      const latest = phase || seedFirst ? [...posts].at(-1) : undefined;
      if (latest) {
        posts.delete(latest[0]);
        groups.add(latest[0]);
      }
      const root = latest?.[1] ?? { state: start, actions: [] };
      const child: Lease<A> = { bytes: lease.bytes, mail: [] };
      const it = phaseTrial(phase)(root.state, target, limit - spent, child);
      let denied = false;
      for (;;) {
        const step = it.next();
        const expanded = spent + step.value.expanded;
        if (expanded > limit || expanded < spent || !Number.isSafeInteger(expanded))
          throw Error('Invalid phase count');
        if (step.done) {
          const result = step.value;
          if (result.status === 'solved') {
            const actions = root.actions.concat(result.actions);
            const end = replay(start, actions);
            if (
              end !== undefined &&
              (target === undefined ? model.solved(end) : model.key(end) === model.key(target))
            )
              return { status: 'solved', actions, expanded };
            return { status: 'budget', expanded };
          }
          if (result.status === 'exhausted') return { status: latest ? 'budget' : 'exhausted', expanded };
          if (!denied) return { status: 'budget', expanded };
          spent = expanded;
          break;
        }
        yield { ...step.value, expanded, witnesses: step.value.witnesses.filter((w) => w.reverse) };
        receive();
        child.bytes = lease.bytes;
        denied ||= child.bytes < step.value.request;
      }
    }
    return { status: 'budget', expanded: spent };
  };
}

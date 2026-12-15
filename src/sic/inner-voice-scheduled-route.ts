// P21. An action and an instant are different units. A later return to
// the same useful state can be the only way to reach the required phase.
// Identity must include every non-temporal resource the reader can change.
export type TimedMove<S, A> = { to: S; duration: number; action: A };
export type Delay = { start: number; end: number; elapsed: number; before: number; after: number };
type Node<S, A> = { state: S; key: string; tick: number; depth: number; prior?: Node<S, A>; action?: A };
type ClockProblem<S, A> = {
  start: S;
  now: number;
  period: number;
  remaining: number;
  identity: (state: S) => string;
  accepts: (state: S, tick: number) => boolean;
  advance: (state: S, tick: number) => Iterable<TimedMove<S, A>>;
  limit?: number;
};

export function scheduledRoute<S, A>(problem: ClockProblem<S, A>) {
  const { start, now, period, remaining, identity, accepts, advance, limit } = problem;
  if (![now, period, remaining, limit ?? 0].every((t) => Number.isSafeInteger(t) && t >= 0) || !period)
    return;
  const root: Node<S, A> = { state: start, key: identity(start), tick: now, depth: 0 };
  if (!root.key) return;
  const queue = [root],
    seen = new Map<string, Set<number>>([[root.key, new Set([now % period])]]);
  function plan(last: Node<S, A>) {
    const chain: Node<S, A>[] = [];
    for (let n: Node<S, A> | undefined = last; n; n = n.prior) chain.push(n);
    chain.reverse();
    // Keep the longest closed segment. Nested reversals on its return leg
    // are not additional elapsed time.
    const first = new Map<string, Node<S, A>>();
    let delay: Delay | undefined;
    for (const n of chain) {
      const prior = first.get(n.key);
      if (!prior) first.set(n.key, n);
      else if (!delay || n.tick - prior.tick > delay.elapsed) {
        delay = {
          start: prior.depth,
          end: n.depth,
          elapsed: n.tick - prior.tick,
          before: prior.tick % period,
          after: n.tick % period,
        };
      }
    }
    return {
      state: last.state,
      depth: last.depth,
      tick: last.tick,
      first: chain[1]?.action ?? null,
      steps: chain.slice(1).map((n) => n.action!),
      ...(delay ? { delay } : {}),
    };
  }
  if (accepts(start, now)) return plan(root);
  for (let i = 0; i < queue.length; i++) {
    if (limit !== undefined && i >= limit) return;
    const n = queue[i]!;
    if (n.depth >= remaining) continue;
    for (const next of advance(n.state, n.tick)) {
      const tick = n.tick + next.duration,
        key = identity(next.to);
      if (!key || !Number.isSafeInteger(tick) || tick <= n.tick) continue;
      const phases = seen.get(key) ?? new Set<number>(),
        phase = tick % period;
      if (phases.has(phase)) continue;
      phases.add(phase);
      seen.set(key, phases);
      const node = { state: next.to, key, tick, depth: n.depth + 1, prior: n, action: next.action };
      if (accepts(node.state, tick)) return plan(node);
      queue.push(node);
    }
  }
}

// A crossing inside a command is not an additional decision point.
// Compare only an identical residual route over the same useful state.
// The reader certifies that each step has the stated duration and that
// stationary commands preserve every non-temporal resource being compared.
export function compareTimedReturn(input: {
  departure: string;
  now: number;
  period: number;
  remaining: number;
  steps: readonly (readonly string[])[];
  direct: readonly string[];
  tickPerStep: number;
  waitTicks: number;
  interrupted: (duration: number) => number | null;
}) {
  const { departure, now, period, remaining, steps, direct, tickPerStep, waitTicks, interrupted } = input;
  if (
    !departure ||
    !direct.length ||
    !steps.length ||
    steps.some((s) => !s.length || s.some((p) => !p)) ||
    ![now, period, remaining, tickPerStep, waitTicks].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    !period ||
    !tickPerStep ||
    steps.length > remaining
  )
    return;
  const route = steps.flat();
  const index = route.length - direct.length;
  if (index < 1 || route[index - 1] !== departure || direct.some((v, i) => v !== route[index + i])) return;
  const elapsed = index * tickPerStep,
    arrival = now + route.length * tickPerStep;
  if (!Number.isSafeInteger(arrival)) return;
  let boundary = 0;
  const crossing = steps.findIndex((s) => (boundary += s.length) >= index) + 1;
  const result = {
    elapsed,
    before: now % period,
    after: (now + elapsed) % period,
    crossing,
    inside: boundary !== index,
    arrival,
    commands: steps.length,
  };
  if (!waitTicks || elapsed % waitTicks) return { ...result, alternative: 'unavailable' as const };
  const waits = elapsed / waitTicks;
  const blocked = interrupted(elapsed);
  if (blocked !== null) {
    if (!Number.isSafeInteger(blocked) || blocked <= now || blocked > now + elapsed) return;
    return { ...result, waits, alternative: 'interrupted' as const, blocked };
  }
  return {
    ...result,
    waits,
    alternative: waits + 1 > remaining ? ('over-budget' as const) : ('possible' as const),
  };
}

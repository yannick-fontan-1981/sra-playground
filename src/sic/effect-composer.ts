export type Condition<State> = {
  relation: string;
  holds: (state: State) => boolean;
};

export type ComposableEffect<State, Action> = {
  action: Action;
  after: State;
  requires?: readonly Condition<State>[];
  maintains?: readonly Condition<State>[];
  ensures?: readonly Condition<State>[];
  during?: readonly State[];
  evidence?: readonly string[];
};

export type CompositionProblem<State, Action> = {
  initial: State;
  key: (state: State) => string | number;
  goal: Condition<State>;
  choices: (state: State) => Iterable<ComposableEffect<State, Action>>;
  /** An optional admissible lower bound on the remaining commands. */
  lowerBound?: (state: State) => number;
  /** States counts examined positions, including the initial position. */
  budget: { commands: number; states: number };
};

export type Composition<State, Action> = {
  end: State;
  effects: ComposableEffect<State, Action>[];
  explored: number;
};

type Entry<State, Action> = {
  state: State;
  depth: number;
  effect?: ComposableEffect<State, Action>;
  previous?: Entry<State, Action>;
};

function accepts<State, Action>(before: State, effect: ComposableEffect<State, Action>): boolean {
  if (effect.requires?.some(condition => !condition.holds(before))) return false;
  if (effect.maintains?.some(condition => !condition.holds(before) || !condition.holds(effect.after)
    || effect.during?.some(state => !condition.holds(state)))) return false;
  return !effect.ensures?.some(condition => !condition.holds(effect.after));
}

function planFrom<State, Action>(entry: Entry<State, Action>, explored: number): Composition<State, Action> {
  const effects: ComposableEffect<State, Action>[] = [];
  for (let node: Entry<State, Action> | undefined = entry; node?.effect; node = node.previous) effects.push(node.effect);
  return { end: entry.state, effects: effects.reverse(), explored };
}

function guidedPlan<State, Action>(
  problem: CompositionProblem<State, Action>, lowerBound: (state: State) => number,
): Composition<State, Action> | undefined {
  const { initial, key, goal, choices, budget } = problem;
  const buckets = new Map<number, Entry<State, Action>[]>();
  const bestDepth = new Map<string | number, number>();
  let nextPriority = Infinity;
  function offer(entry: Entry<State, Action>) {
    const identity = key(entry.state);
    if ((bestDepth.get(identity) ?? Infinity) <= entry.depth) return;
    const bound = lowerBound(entry.state);
    const priority = entry.depth + (Number.isFinite(bound) && bound >= 0 ? Math.ceil(bound) : 0);
    if (priority > budget.commands) return;
    bestDepth.set(identity, entry.depth);
    const bucket = buckets.get(priority);
    if (bucket) bucket.push(entry);
    else buckets.set(priority, [entry]);
    nextPriority = Math.min(nextPriority, priority);
  }
  offer({ state: initial, depth: 0 });
  for (let examined = 0; buckets.size && examined < budget.states;) {
    const bucket = buckets.get(nextPriority)!;
    const entry = bucket.pop()!;
    if (!bucket.length) {
      buckets.delete(nextPriority);
      nextPriority = Math.min(Infinity, ...buckets.keys());
    }
    if (entry.depth !== bestDepth.get(key(entry.state))) continue;
    ++examined;
    if (goal.holds(entry.state)) return planFrom(entry, examined);
    if (entry.depth >= budget.commands || examined >= budget.states) continue;
    // Equal estimates use a stack. Keep its next sibling in caller order.
    const admissible = new Map<string | number, ComposableEffect<State, Action>>();
    for (const effect of choices(entry.state)) {
      if (!accepts(entry.state, effect)) continue;
      const identity = key(effect.after);
      if (!admissible.has(identity)) admissible.set(identity, effect);
    }
    const effects = Array.from(admissible.values());
    for (let index = effects.length - 1; index >= 0; --index) {
      const effect = effects[index]!;
      offer({ state: effect.after, depth: entry.depth + 1, effect, previous: entry });
    }
  }
}

/** Finds a shortest admissible composition within the given search budget. */
export function composePlan<State, Action>(problem: CompositionProblem<State, Action>): Composition<State, Action> | undefined {
  if (problem.lowerBound) return guidedPlan(problem, problem.lowerBound);
  const { initial, key, goal, choices, budget } = problem;
  const frontier: Entry<State, Action>[] = [{ state: initial, depth: 0 }];
  const seen = new Set([key(initial)]);
  for (let index = 0; index < frontier.length && index < budget.states; index++) {
    const entry = frontier[index]!;
    if (goal.holds(entry.state)) return planFrom(entry, index + 1);
    if (entry.depth >= budget.commands || index + 1 >= budget.states) continue;
    for (const effect of choices(entry.state)) {
      if (!accepts(entry.state, effect)) continue;
      const identity = key(effect.after);
      if (seen.has(identity)) continue;
      seen.add(identity);
      frontier.push({ state: effect.after, depth: entry.depth + 1, effect, previous: entry });
    }
  }
}

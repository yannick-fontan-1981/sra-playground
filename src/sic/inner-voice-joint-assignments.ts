// P18. Decide over one shared assignment. Each later variable may depend
// on earlier ones. [] rules out a prefix, undefined means the model is missing.
// The first axes are choices and the rest are compatible, uncertain effects.
type Domain = readonly number[] | ((prefix: readonly number[]) => readonly number[] | undefined);
type Requirement = { id: string; holds: (state: readonly number[]) => boolean };
type Option = {
  values: number[];
  witness: number[];
  // One counterexample is enough to rule out guaranteed success.
  counter?: { state: number[]; failed: string };
};
export type JointAnswer =
  | { status: 'incomplete'; reason: 'budget' | 'model'; visited: number }
  | { status: 'conflict'; first: string | null; visited: number }
  | { status: 'supported'; possible: Option[]; fixed: { index: number; value: number }[]; visited: number };

export function jointAssignments(
  choices: readonly Domain[],
  effects: readonly Domain[],
  goals: readonly Requirement[],
  budget: number,
): JointAnswer {
  const axes = [...choices, ...effects];
  if (
    !choices.length ||
    !goals.length ||
    axes.length > 64 ||
    !Number.isSafeInteger(budget) ||
    budget < 0 ||
    goals.some((g) => !g.id) ||
    new Set(goals.map((g) => g.id)).size !== goals.length
  )
    throw Error('Invalid joint problem');
  let visited = 0,
    deepest = -1;
  let incomplete: 'budget' | 'model' | undefined;
  const state: number[] = [];
  const possible: Option[] = [];
  let witness: number[] | undefined;
  let counter: Option['counter'];

  function explore() {
    const depth = state.length;
    if (depth === choices.length) {
      witness = undefined;
      counter = undefined;
    }
    if (depth === axes.length) {
      const failed = goals.findIndex((g) => !g.holds(state));
      if (failed === -1) witness ??= [...state];
      else {
        deepest = Math.max(deepest, failed);
        counter ??= { state: [...state], failed: goals[failed]!.id };
      }
    } else {
      const axis = axes[depth]!;
      const values = typeof axis === 'function' ? axis(state) : axis;
      if (!values || !values.every(Number.isSafeInteger)) {
        incomplete = 'model';
        return;
      }
      for (const value of values) {
        if (visited === budget) {
          incomplete = 'budget';
          return;
        }
        visited++;
        state.push(value);
        explore();
        state.pop();
        if (incomplete) return;
      }
    }
    if (depth === choices.length && witness) {
      possible.push({ values: [...state], witness, ...(counter ? { counter } : {}) });
    }
  }
  explore();
  // Partial results cannot certify a common condition, even if every
  // completion so far agrees. Absence of any feasible state is separate.
  if (incomplete) return { status: 'incomplete', reason: incomplete, visited };
  if (!possible.length) return { status: 'conflict', first: goals[deepest]?.id ?? null, visited };
  const fixed = possible[0]!.values.flatMap((value, index) =>
    possible.every((option) => option.values[index] === value) ? [{ index, value }] : [],
  );
  return { status: 'supported', possible, fixed, visited };
}

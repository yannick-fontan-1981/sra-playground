export type TransitionReturn = {
  observation: string;
  reference: string;
  availableAfter?: readonly string[];
};

export type TransitionMemory = Record<string, TransitionReturn[]>;

export function recordTransition(memory: TransitionMemory, key: string, outcome: TransitionReturn) {
  const previous = memory[key] ?? [];
  if (previous.at(-1)?.reference === outcome.reference) return;
  memory[key] = [...previous.slice(-2), outcome];
}

export function repeatedReturns(memory: TransitionMemory | undefined, key: string) {
  const returns = memory?.[key];
  return returns?.length === 3 && returns.every(result => result.observation === returns[0]!.observation)
    ? returns.map(result => result.reference)
    : undefined;
}

export function reviseSubgoal<T>(ordered: readonly T[], memory: TransitionMemory | undefined,
  key: (choice: T) => string, cause: readonly string[] | undefined) {
  const current = ordered[0];
  if (current === undefined || !cause) return { choice: current };
  const repeated = repeatedReturns(memory, key(current));
  if (!repeated) return { choice: current };
  const next = ordered.slice(1).find(choice => !repeatedReturns(memory,key(choice)));
  return next === undefined
    ? { choice: current }
    : { choice: next, evidence: [...new Set([...cause, ...repeated])] };
}

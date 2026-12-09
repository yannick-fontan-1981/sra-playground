/** A decision-time check of the already selected route, using its own model.
 * It neither chooses an input nor changes the route. The omitted step is not
 * executed; no public return from that step is available to this calculation. */
export interface RetainedRouteDependency {
  result: 'blocked' | 'incomplete' | 'complete';
  remaining: number;
}
export function retainedRouteDependencies<State, Operation>(
  before: readonly State[], operations: readonly Operation[],
  project: (state: State, operation: Operation) => State | null,
  complete: (state: State) => boolean, limit = 16,
): RetainedRouteDependency[] {
  if(!operations.length)return [];
  const selectedEnd=project(before[operations.length-1]!,operations.at(-1)!);
  // A failing suffix is informative only when the selected route itself is a
  // complete witness. A truncated route does not prove that a step is needed.
  if(selectedEnd===null||!complete(selectedEnd))return [];
  return operations.slice(0, limit).map((_operation, index) => {
    let state: State | null = before[index]!;
    for (let later = index + 1; later < operations.length && state !== null; later++) state = project(state, operations[later]!);
    return { result: state === null ? 'blocked' : complete(state) ? 'complete' : 'incomplete', remaining: operations.length - index - 1 };
  });
}

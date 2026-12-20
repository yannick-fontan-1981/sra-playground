// The caller supplies a typed input adapter. Never pass a missing result to a later stage.
export type Step<I, O> = {
  readonly ids: readonly string[];
  run: (input: I) => O | undefined;
  then<P>(next: Step<O, P>): Step<I, P>;
};
function sequence<I, O>(ids: readonly string[], run: Step<I, O>['run']): Step<I, O> {
  return Object.freeze({
    ids: Object.freeze(ids),
    run,
    then<P>(next: Step<O, P>) {
      return sequence<I, P>([...ids, ...next.ids], (input) => {
        const output = run(input);
        return output === undefined ? undefined : next.run(output);
      });
    },
  });
}
export function stage<I, O>(id: string, calculate: (input: I) => O | undefined): Step<I, O> {
  if (!id.trim()) throw Error('Missing operation');
  return sequence<I, O>([id], (input) => {
    const result = calculate(input);
    return result;
  });
}

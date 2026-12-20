import { stage, type Step } from './gsa-composition.ts';
export { algebra } from './gsa-modules.ts';
export * as native from './gsa-native-library.ts';
export { stage };

export type Construction = {
  readonly id: string;
  readonly name: string;
  readonly group: string;
  readonly contract: string;
  readonly proof: string;
  readonly verdict: string;
  readonly module: string;
  readonly method: string;
  readonly signature: string;
};
type Operation = (...args: unknown[]) => unknown;
export type Outcome =
  | { kind: 'answer'; value: unknown }
  | { kind: 'abstain'; reason: string; details: unknown };

// A capability selects a construction, not a default input or a fabricated solution.
// A non-total search result is visible to the caller but may not feed another stage.
export function library(entries: ReadonlyArray<readonly [Construction, Operation]>) {
  const lookup = new Map<string, readonly [Construction, Operation]>();
  for (const [entry, op] of entries) {
    if (!entry.id || lookup.has(entry.id) || typeof op !== 'function')
      throw Error('Invalid construction ' + entry.id);
    lookup.set(entry.id, [Object.freeze({ ...entry }), op]);
  }
  function resolve(id: string) {
    const binding = lookup.get(id);
    if (!binding) throw RangeError('Unknown capability ' + id);
    return binding;
  }
  function call(id: string, ...args: unknown[]): Outcome {
    const value = resolve(id)[1](...args);
    if (value === undefined || value === null)
      return { kind: 'abstain', reason: String(value), details: value };
    if ((typeof value === 'object' || typeof value === 'function') && value !== null) {
      const r = value as { status?: string; interrupted?: boolean; complete?: boolean };
      if (
        r.interrupted === true ||
        r.complete === false ||
        ['incomplete', 'interrupted', 'unknown', 'abstain', 'outside', 'undefined'].includes(r.status ?? '')
      ) {
        return { kind: 'abstain', reason: r.status ?? 'incomplete', details: value };
      }
    }
    return { kind: 'answer', value };
  }
  function adapt<I, O>(
    id: string,
    encode: (input: I) => readonly unknown[] | undefined,
    decode: (raw: unknown) => O | undefined,
  ): Step<I, O> {
    resolve(id);
    return stage<I, O>(id, (input) => {
      const args = encode(input);
      if (!args) return;
      const outcome = call(id, ...args);
      return outcome.kind === 'answer' ? decode(outcome.value) : undefined;
    });
  }
  return Object.freeze({
    catalog: Object.freeze([...lookup.values()].map((v) => v[0])),
    describe: (id: string) => resolve(id)[0],
    call,
    adapt,
  });
}

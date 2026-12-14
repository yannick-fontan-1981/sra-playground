import { assessHypothesisPartition } from './discriminating-experiment.ts';

export type ControlReading = {
  readonly inputs: readonly (boolean | null)[];
  readonly output: boolean | null;
  readonly ref: string;
};

// One table per scope and per set of simultaneous, ordered observations.
// Every unobserved row remains free, including the all-off and all-on cases.
export function inferControlTable(width: number, observations: readonly ControlReading[]) {
  if (!Number.isInteger(width) || width < 1 || width > 4)
    throw new RangeError('Expected one to four candidate controls.');
  const states = Array.from({ length: 2 ** width }, (_, i) => i.toString(2).padStart(width, '0'));
  const known = new Map<string, { value: boolean; ref: string }>();
  const changes: { state: string; ref: string; output: boolean; before: number; after: number }[] = [];
  let missing = 0;
  const count = () => 2 ** (states.length - known.size);
  const key = (inputs: ControlReading['inputs']) => inputs.map((x) => Number(x)).join('');
  for (const { inputs, output, ref } of observations) {
    if (inputs.length !== width) throw new RangeError('The controls changed within this scope.');
    if (!ref || inputs.includes(null) || output === null) {
      missing++;
      continue;
    }
    const state = key(inputs);
    const prior = known.get(state);
    if (prior) {
      if (prior.value !== output)
        return {
          status: 'inconsistent' as const,
          remaining: 0,
          state,
          refs: [prior.ref, ref],
          missing,
          changes,
        };
      continue;
    }
    const before = count();
    known.set(state, { value: output, ref });
    changes.push({ state, ref, output, before, after: count() });
  }
  const remaining = count();
  const direct = Array.from({ length: width }, (_, index) => index).flatMap((index) =>
    [false, true].flatMap((inverted) =>
      [...known].every(([state, e]) => ((state[index] === '1') !== inverted) === e.value)
        ? [{ index, inverted }]
        : [],
    ),
  );
  const table = states.map((state) => ({
    state,
    output: known.get(state)?.value ?? null,
    ref: known.get(state)?.ref,
  }));
  const separation = remaining > 1 ? assessHypothesisPartition([remaining / 2, remaining / 2]) : null;
  const missingRows = table.filter((row) => row.output === null);
  const last = observations.at(-1)?.inputs;
  const distance = (state: string) =>
    last?.reduce((n, x, i) => n + Number(x !== null && x !== (state[i] === '1')), 0) ?? 0;
  const best = Math.min(...missingRows.map((r) => distance(r.state)));
  const questions = missingRows.filter((row) => distance(row.state) === best).map((row) => row.state);
  return {
    status: remaining === 1 ? ('determined' as const) : ('partial' as const),
    remaining,
    missing,
    table,
    direct,
    changes,
    questions,
    worstRemaining: separation?.remaining,
    causal: false as const,
  };
}

import { predictionContrast } from './coherence-probe.ts';
import { review } from './inner-voice-common.ts';

type Law = 'sequence' | 'column';
type Source = { before: string; action: string; column: number; value: number };
export type PlacementProof = Source & { after: string; law: Law; pivot: number; outcomes: [number, number] };

const same = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

/** Both readings concern insertion into a vacant cell. Outside that domain
 * column is untested, including when a compacting palette becomes shorter. */
export function predictPlacement(
  source: Source,
  cells: readonly number[],
  empty: number,
  prior?: PlacementProof,
) {
  const { before, action, column, value } = source;
  const index = cells.indexOf(empty);
  if (
    !before ||
    !action ||
    !Number.isSafeInteger(column) ||
    column < 0 ||
    index < 0 ||
    cells.slice(index).some((v) => v !== empty) ||
    value === empty ||
    ![...cells, value].every(Number.isSafeInteger)
  )
    return;
  const choices: { law: Law; cells: number[] }[] = [];
  const add = (law: Law, i: number) => {
    if ((prior && law !== prior.law) || cells[i] !== empty) return;
    const predicted = [...cells];
    predicted[i] = value;
    choices.push({ law, cells: predicted });
  };
  add('sequence', index);
  add('column', column);
  if (!choices.length) return;
  const contrast = predictionContrast(
    [action],
    action,
    choices.map((c) => (c.law === 'sequence' ? 0 : 1)),
    choices.map((c) => c.cells),
  );
  return { source: { ...source }, initial: [...cells], choices, ...(contrast ? { contrast } : {}) };
}

export type Placement = NonNullable<ReturnType<typeof predictPlacement>>;

export function reviewPlacement(
  plan: Placement,
  source: Source,
  after: string,
  first: readonly number[] | null,
  second: readonly number[] | null,
) {
  const { choices, contrast } = plan;
  const bound =
    source.before === plan.source.before &&
    source.action === plan.source.action &&
    source.column === plan.source.column &&
    source.value === plan.source.value &&
    !!after &&
    after !== source.before;
  const measured =
    !!first &&
    same(plan.initial, first) &&
    !!second &&
    second.length === first.length &&
    [...second].every(Number.isSafeInteger);
  const { verdicts, propose } = review({
    premises: { bound, measured },
    claims: choices.map((c) => ({
      id: c.law,
      needs: ['bound', 'measured'],
      tested: true,
      witness: second && same(c.cells, second),
    })),
    goal: choices[0]!.law,
    boundary: true,
    handled: true,
  });
  const proof: PlacementProof | undefined =
    contrast && propose.keep.length === 1
      ? {
          ...source,
          after,
          law: choices.find((c) => c.law === propose.keep[0])!.law,
          pivot: contrast.pivot,
          outcomes: contrast.outcomes,
        }
      : undefined;
  return { verdicts, proof };
}

import { reserveFor, type Obligation } from './inner-voice-reserves.ts';
import { projectCompensation, tokenBalance, type ResourceQuestion } from './resource-questions.ts';
import { expectationFor } from './expected-coherences.ts';
import type { SlotState } from '../logos-engine/v6-slot-substitution.ts';

type Value = string | number;
const key = (v: Value) => 'mark/' + JSON.stringify(v);
export const slotTotals = ([stock, placed]: SlotState<Value>): [number, number] => [
  stock.filter(Boolean).length,
  placed.filter((v) => v !== null).length,
];

// C04 supplies the projected mark, C18 the proposed transfer. The still
// visible selected token is reserved once; only placement spends it.
export function slotReserve(
  source: string,
  questions: readonly ResourceQuestion[],
  targets: readonly Value[],
  values: readonly Value[],
  state: SlotState<Value>,
  commands: number,
) {
  const [available, contents, selected] = state;
  if (
    !source ||
    targets.length !== contents.length ||
    values.length !== available.length ||
    contents.some((v, i) => v !== null && v !== targets[i])
  )
    return;
  const missing = contents.flatMap((v, i) => (v === null ? [i] : []));
  if (!missing.length) return;
  const active = selected === null ? 0 : missing.findIndex((i) => targets[i] === values[selected]);
  if (active < 0 || (selected !== null && !available[selected])) return;
  if (active > 0) missing.unshift(...missing.splice(active, 1));
  const counts = slotTotals(state),
    balance = projectCompensation(source, questions, tokenBalance, counts, 1);
  if (!balance) return;
  const stock: Record<string, number> = { commands, inventory: counts[0], placements: counts[1] };
  for (const slot of missing) stock[key(targets[slot]!)] = 0;
  for (const [i, v] of values.entries()) {
    if (!available[i] || !Object.hasOwn(stock, key(v))) continue;
    const token = 'token/' + i;
    const claims = questions.filter((q) => q.id === 'C04' && q.source === source && q.probe[2] === token);
    if (claims.length !== 1 || !claims[0]!.evidence.every((e) => e.source === source)) return;
    const test = expectationFor('C04', source, ...claims[0]!.evidence.map((e) => e.terms));
    if (
      !test ||
      test.probe[1] !== 'place/' + i ||
      test.probe[2] !== token ||
      test.forecasts[0]?.[2] !== 'mark' ||
      test.forecasts[0]?.[3] !== JSON.stringify(v)
    )
      return;
    stock[key(v)]!++;
  }
  const steps: Obligation[] = missing.map((slot, j) => ({
    name: 'slot/' + slot,
    take: { commands: j === 0 && selected !== null ? 1 : 2, inventory: 1, [key(targets[slot]!)]: 1 },
    give: { placements: 1 },
  }));
  steps.push({ name: 'submit', take: { commands: 1 }, keep: { placements: targets.length } });
  const reserve = reserveFor(source, stock, steps);
  return reserve ? { reserve, missing, stock } : undefined;
}

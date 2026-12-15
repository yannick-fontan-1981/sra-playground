import { expectationFor } from './expected-coherences.ts';
import { verifiedDependency } from './inner-voice-release.ts';
import { type ControlQuestion } from './control-questions.ts';
import { compareReserves, reserveFor } from './inner-voice-reserves.ts';
import { examineRecovery, compareRecovery } from './inner-voice-recovery-value.ts';
import { arbitrateReturn, recoverInference } from './inner-voice-return.ts';

// C04 is posed before the trial, about the size of the original
// population. A different visible product may still have another use.
export function countBefore(source: string, kind: string, stock: number, action: string) {
  if (!Number.isSafeInteger(stock) || stock <= 0 || !kind || !action) return;
  return expectationFor(
    'C04',
    source,
    ['mesuré', kind, 'count', String(stock)],
    ['transformation', action, kind],
  );
}
export type Change = {
  before: string;
  after: string;
  priorImage: string;
  returnedImage: string;
  kind: string;
  product: string;
  action: string;
  initial: number;
  remaining: number;
};
export function conversion(c: Change, question: ControlQuestion) {
  const { before, after, priorImage, returnedImage, kind, product, action, initial, remaining } = c;
  if (
    !after ||
    before === after ||
    !priorImage ||
    !returnedImage ||
    priorImage === returnedImage ||
    !product ||
    product === kind ||
    remaining !== initial - 1 ||
    question.source !== before ||
    question.id !== 'C04'
  )
    return;
  const initialQuestion = countBefore(before, kind, initial, action);
  if (!initialQuestion || JSON.stringify(initialQuestion) !== JSON.stringify(question)) return;
  return {
    change: c,
    scope: JSON.stringify([priorImage, kind, action]),
    uses: [
      { claim: 'stock', source: before },
      { claim: 'product', source: after },
    ],
  };
}
export type Conversion = NonNullable<ReturnType<typeof conversion>>;
type Demand = {
  control: string;
  effect: string;
  dependency: ControlQuestion;
  // Every one-place way found to reconnect the goal, holding
  // other openings free. A bypass or an unknown route vetoes the cut.
  alternatives: readonly { site: string; access: 'needed' | 'bypass' | undefined; withinOne: boolean }[];
};
export function protectReserve(fact: Conversion, demand: Demand, undo: boolean, budget: number) {
  const { control, effect, dependency, alternatives } = demand;
  const { before, after, priorImage, returnedImage, action, initial, remaining } = fact.change;
  if (
    !verifiedDependency(dependency, after, control, effect) ||
    !alternatives.length ||
    alternatives.some((a) => !a.site || a.access !== 'needed' || a.site === control || a.site === effect) ||
    new Set(alternatives.map((a) => a.site)).size !== alternatives.length
  )
    return;
  const opening = expectationFor(
    'C26',
    after,
    ['bloqué', effect],
    ['commande', control],
    ['indiceLien', control, effect],
  );
  if (!opening) return;
  const tasks = [{ name: 'cross', take: { weight: 1 }, keep: { weight: 1 } }];
  const keep = reserveFor(after, { weight: remaining }, tasks);
  const restore = reserveFor(after, { weight: initial }, tasks);
  if (!keep || !restore || keep.status !== 'short' || restore.status !== 'covered') return;
  const choice = compareReserves(
    [
      { route: 'current', reserve: keep },
      { route: 'restored', reserve: restore },
    ],
    ['weight'],
  );
  if (choice?.best.route !== 'restored') return;
  const recovery = examineRecovery(
    { before, after, priorImage, returnedImage, executed: action, uses: fact.uses },
    undo,
  );
  // Compare readiness to allocate a piece to each role. If a single
  // movement could reassign the product we lack a strict reason to undo.
  const direct = alternatives.some((a) => a.withinOne);
  const comparison = compareRecovery(direct ? 1 : null, 0, budget, {
    ...(!recovery.opposite ? { afterFailedControl: null } : {}),
    ...(!recovery.transferable ? { afterLostEvidence: null } : {}),
  });
  const evidence = [before, after];
  const plans = arbitrateReturn(
    [
      { method: 'continue', available: direct, steps: direct ? 1 : null, evidence },
      { method: 'undo', available: undo && comparison.undo && budget > 1, steps: 0, evidence },
    ],
    budget,
  );
  return { ...plans, opening, keep, restore, comparison, recovery, control, effect, alternatives };
}

export function retainConversion(
  fact: Conversion,
  observed: string,
  restored: string,
  image: string,
  without?: string,
) {
  const { before, after, kind, action } = fact.change;
  const proof = recoverInference(
    { kind: 'relation', scope: fact.scope, verdict: 'confirmed', refs: [before, after] },
    fact.uses,
    {
      observed,
      restored,
      scope: JSON.stringify([image, kind, action]),
      rebound: observed === after && restored !== before,
    },
    without,
  );
  if (proof) return { ...proof, kind, action, product: fact.change.product };
}

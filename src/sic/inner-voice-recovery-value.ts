import { oppositeTest } from './inner-voice-restoration.ts';
import { distinctPremises, traceReadings, type ReadingUse } from './inner-voice-lineage.ts';

// P27. All costs start at the same decision AFTER the experiment. For each
// additional outcome that is still possible, declare its fallback explicitly.
// An absent branch is ruled out by the caller's contract. Null means that
// the outcome is possible and no affordable continuation is established.
export type RecoveryRisk = {
  afterFailedControl?: number | null;
  afterLostEvidence?: number | null;
};
export function compareRecovery(
  keep: number | null,
  restored: number | null,
  budget: number,
  risk: RecoveryRisk = {},
) {
  const admissible = (cost: number | null | undefined, extra: number) =>
    cost != null &&
    Number.isSafeInteger(cost) &&
    cost >= 0 &&
    Number.isSafeInteger(cost + extra) &&
    (Number.isSafeInteger(budget) || budget === Infinity) &&
    cost + extra <= budget
      ? cost + extra
      : null;
  const keepCost = admissible(keep, 0);
  const projected = admissible(restored, 1);
  const outcomes = [projected];
  if ('afterFailedControl' in risk) outcomes.push(admissible(risk.afterFailedControl, 1));
  if ('afterLostEvidence' in risk) outcomes.push(admissible(risk.afterLostEvidence, 1));
  const undoCost = outcomes.some((x) => x === null) ? null : Math.max(...outcomes.map((v) => v!));
  const undo = undoCost !== null && (keepCost === null || undoCost < keepCost);
  return {
    keepCost,
    projected,
    undoCost,
    undo,
    reason: undo
      ? keepCost === null
        ? 'rescue'
        : 'shorter'
      : keepCost === null
        ? 'no_route'
        : undoCost === keepCost
          ? 'tie'
          : 'keep',
  };
}

export type MeasuredDetour = {
  before: string;
  after: string;
  priorImage: string;
  returnedImage: string;
  executed: string;
  uses: readonly ReadingUse[];
};

// C17 is posed about the last acquired command, even for a long prefix.
// C24 checks the premises the next decision would cite. Neither the
// forecast of a return nor this preflight can certify a restoration.
export function examineRecovery(d: MeasuredDetour, available: boolean) {
  const { before, after, executed, priorImage, returnedImage, uses } = d;
  const opposite =
    !!before &&
    !!after &&
    !!executed &&
    !!priorImage &&
    !!returnedImage &&
    priorImage !== returnedImage &&
    !!oppositeTest(
      before,
      after,
      executed,
      'UNDO',
      available ? ['UNDO'] : [],
      { frame: priorImage },
      { frame: returnedImage },
    );
  const trace = traceReadings(after, uses);
  const sources = trace.evidence.map((e) => e.source);
  const transferable =
    !!before &&
    !!after &&
    before !== after &&
    !trace.unresolved.length &&
    distinctPremises(uses, after) &&
    sources.includes(after) &&
    sources.length > 1;
  return { opposite, transferable, sources };
}

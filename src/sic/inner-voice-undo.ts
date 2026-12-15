import { arbitrateReturn } from './inner-voice-return.ts';
import {
  compareRecovery,
  examineRecovery,
  type MeasuredDetour,
  type RecoveryRisk,
} from './inner-voice-recovery-value.ts';
import { review } from './inner-voice-common.ts';

// One possible world. Costs start AFTER the experiment. The paid probe
// is common to both continuations. An impossible continuation has no price.
export type Continuation = { wins: number; cost: number };
export function weighUndo(
  keep: Continuation,
  restored: Continuation,
  budget: number,
  risk: RecoveryRisk = {},
) {
  const { keepCost, undoCost, undo, reason } = compareRecovery(
    keep.wins === 1 ? keep.cost : null,
    restored.wins === 1 ? restored.cost : null,
    budget,
    risk,
  );
  return { keepCost, undoCost, undo, reason };
}

// A forecast is not a licence to undo. Re-evaluate the alternatives for
// the observed world, with the actual control and the evidence still present.
export function reviewUndo(input: {
  available: boolean;
  sameEpisode: boolean;
  before: string;
  after: string;
  verdicts: Record<string, string>;
  keep: Continuation;
  restored: Continuation;
  budget: number;
  detour?: MeasuredDetour;
}) {
  const { available, sameEpisode, before, after, verdicts, keep, restored, budget } = input;
  const confirmed = Object.keys(verdicts).filter((k) => verdicts[k] === 'confirmed');
  const decisive =
    confirmed.length === 1 &&
    Object.keys(verdicts).length > 1 &&
    Object.values(verdicts).every((v) => v === 'confirmed' || v === 'contradicted');
  const check = input.detour && examineRecovery(input.detour, available);
  const linked =
    !!before &&
    !!after &&
    before !== after &&
    (!input.detour || (input.detour.before === before && input.detour.after === after));
  const costs = weighUndo(keep, restored, budget, {
    ...(check && !check.opposite ? { afterFailedControl: null } : {}),
    ...(check && !check.transferable ? { afterLostEvidence: null } : {}),
  });
  const premises = {
    available,
    sameEpisode,
    decisive,
    linked,
    ...(check ? { opposite: check.opposite, transferable: check.transferable } : {}),
  };
  const audit = review({
    premises,
    goal: 'undo',
    boundary: true,
    handled: false,
    claims: [
      { id: 'undo', needs: Object.keys(premises), tested: true, witness: costs.undo },
      {
        id: 'continue',
        needs: ['linked', 'sameEpisode', 'decisive'],
        tested: true,
        witness: costs.keepCost !== null,
      },
    ],
  });
  const arbitration = arbitrateReturn(
    [
      { method: 'continue', available: true, steps: costs.keepCost, evidence: [before, after] },
      {
        method: 'undo',
        available: audit.propose.keep.includes('undo'),
        steps: restored.wins ? restored.cost : null,
        evidence: [before, after],
      },
    ],
    budget,
  );
  return {
    before,
    after,
    ...(check ? { recovery: check } : {}),
    model: decisive ? confirmed[0] : null,
    costs,
    arbitration,
    verdicts: audit.verdicts,
    missing: audit.missing,
    decision: arbitration.chosen === 'undo' ? 'undo' : 'continue',
  };
}

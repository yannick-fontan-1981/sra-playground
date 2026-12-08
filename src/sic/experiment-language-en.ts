import type { ExperimentEffect, ExperimentReturn } from './experiment-grammar.ts';
import { explainClaims, type ExperimentClaim } from './experiment-justification.ts';

const measured: Record<ExperimentEffect, ExperimentClaim> = {
  select_actor: { kind: 'relation', subject: 'the selection mark', verb: 'identified', complement: 'the expected actor' },
  move_actor: { kind: 'relation', subject: 'the actor', verb: 'reached', complement: 'the planned square' },
  move_reflector: { kind: 'relation', subject: 'the reflector', verb: 'moved to', complement: 'the planned square' },
  move_load: { kind: 'relation', subject: 'the movable object', verb: 'reached', complement: 'the planned square' },
  check_holding: { kind: 'relation', subject: 'the returned board', verb: 'showed', complement: 'the object holding the mark and the passage open' },
  check_transfer: { kind: 'relation', subject: 'the returned landing', verb: 'matched', complement: 'the visible preview' },
  check_destinations: { kind: 'relation', subject: 'the actors', verb: 'reached', complement: 'the marked destinations' },
  check_separation: { kind: 'relation', subject: 'the repeated pattern', verb: 'changed as predicted' },
};

const stoppingEvidence: Partial<Record<ExperimentReturn['reason'], ExperimentClaim>> = {
  official_progress: { kind: 'relation', subject: 'the game', verb: 'recorded', complement: 'level completion' },
  contradicted_prediction: { kind: 'relation', subject: 'the return', verb: 'contradicted', complement: 'the predicted arrangement' },
  incomplete_observation: { kind: 'relation', subject: 'the return', verb: 'left', complement: 'the necessary arrangement unverified' },
  changed_premise: { kind: 'relation', subject: 'the next transfer', verb: 'lost', complement: 'its matching landing preview' },
};

export function experimentReturnSentence(decision: ExperimentReturn) {
  return explainClaims({ kind: 'because',
    conclusion: { kind: 'relation', subject: 'SIC', verb: decision.stop ? 'ended' : 'continued', complement: 'the trial' },
    premise: stoppingEvidence[decision.reason] ?? measured[decision.effect],
  });
}

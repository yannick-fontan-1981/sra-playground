import { compileStrategyGraph, resolveStrategyGraph, type StrategyFact } from './strategy-agenda.ts';

/** Public evidence shared by the strategy that measured it and strategies that can bind it. */
export interface ObservedMechanism {
  readonly effect: string;
  readonly epoch: number;
  readonly evidence: string;
  readonly subject: readonly string[];
  readonly context: readonly string[];
  readonly result: readonly string[];
  readonly footprint: readonly [number, number];
  readonly consumesSubject?: true;
  readonly supportsActor?: string;
}

const effectPolicy = compileStrategyGraph({
  id: 'preserve_resources_for_reachable_objectives', version: 1, order: 'FALLBACK',
  priorities: ['recover', 'commit', 'reserve'],
  strategies: {
    recover: [{ fact: 'unplannedConsumption', expected: true, label: 'An observed effect consumed a resource without a justified gain' }],
    commit: [{ fact: 'objectiveGain', expected: true, label: 'The expected effect enables a reachable objective or enabling interaction' }],
    reserve: [{ fact: 'consumptionRisk', expected: true, label: 'The resource can be consumed and the placement has no established gain' }],
  },
}, ['unplannedConsumption', 'objectiveGain', 'consumptionRisk']);

export function mechanismDisposition(input: { evidence: string; consumptionRisk?: boolean; objectiveGain?: boolean; unplannedConsumption?: boolean }) {
  const fact = (value: boolean | undefined): StrategyFact => value === undefined ? { value: 'unknown' }
    : { value, evidence: [input.evidence] };
  return resolveStrategyGraph({ graph: effectPolicy, mode: 'active',
    facts: { consumptionRisk: fact(input.consumptionRisk), objectiveGain: fact(input.objectiveGain),
      unplannedConsumption: fact(input.unplannedConsumption) },
    planners: { recover: () => true, commit: () => true, reserve: () => true } }).selected?.id ?? 'investigate';
}

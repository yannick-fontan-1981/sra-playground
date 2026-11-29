export type EffectUsefulnessMemory = Record<string, string[]>;

export type EffectUsefulnessObservation = {
  before: string;
  after: string;
  outcome: string;
  reference: string;
  confirmed: boolean;
  satisfiesObligation: boolean;
};

const key = (context: string, outcome: string) => JSON.stringify([context, outcome]);

export function recordEffectUsefulness(memory: EffectUsefulnessMemory, observation: EffectUsefulnessObservation): void {
  const { before, after, outcome, reference, confirmed, satisfiesObligation } = observation;
  if (!confirmed || before !== after || satisfiesObligation) return;
  const id = key(before, outcome);
  const previous = memory[id] ?? [];
  if (previous.includes(reference)) return;
  memory[id] = [...previous.slice(-1), reference];
}

export function revisitedEffect(memory: EffectUsefulnessMemory | undefined, context: string, outcome: string): string[] | undefined {
  const references = memory?.[key(context, outcome)];
  return references?.length === 2 ? references : undefined;
}

type OrderedOffer = { score: number; steps: readonly unknown[]; repeatedEffect?: readonly string[] };

export function compareEffectUsefulness(a: OrderedOffer, b: OrderedOffer): number {
  return Number(Boolean(a.repeatedEffect)) - Number(Boolean(b.repeatedEffect))
    || b.score - a.score || a.steps.length - b.steps.length;
}

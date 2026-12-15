import { assessProgress } from './inner-voice-progress.ts';

export type EffectUsefulnessMemory = Record<string, string[]>;

export type EffectUsefulnessObservation = {
  before: string;
  after: string;
  outcome: string;
  reference: string;
  confirmed: boolean;
  satisfiesObligation: boolean;
  transport?: { source: string; expected: string; from: string; command: string; goals: readonly string[];
    learned?: { command: string; source: string } };
};

const key = (context: string, outcome: string) => JSON.stringify([context, outcome]);

export function recordEffectUsefulness(memory: EffectUsefulnessMemory, observation: EffectUsefulnessObservation): void {
  const { before, after, outcome, reference, confirmed, satisfiesObligation } = observation;
  const { transport } = observation;
  if (transport) {
    const { source, expected, from, command, goals, learned } = transport;
    const review = assessProgress({ before: source, after: reference, goal: before, expected,
      observed: confirmed ? outcome : null,
      obligations: goals.map(role => ({ role, before: from === role, after: outcome === role })),
      readings: [{ name: 'transfer', value: command,
        ...(learned ? { prior: { value: learned.command, source: learned.source } } : {}) }] });
    if (!review?.redundant) return;
  }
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

export function orderEffectOffers<T extends OrderedOffer>(offers: T[], isJustifiedAlternative: (offer: T) => boolean): T[] {
  offers.sort((a, b) => b.score - a.score || a.steps.length - b.steps.length);
  if (!offers[0]?.repeatedEffect) return offers;
  const alternative = offers.findIndex(offer => !offer.repeatedEffect && isJustifiedAlternative(offer));
  if (alternative > 0) offers.unshift(offers.splice(alternative, 1)[0]!);
  return offers;
}

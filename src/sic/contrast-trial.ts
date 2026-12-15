import type { PredictionContrast } from './coherence-probe.ts';

export type ContrastTrial = {
  action: string;
  available: number;
  selected?: PredictionContrast;
  comparison?: { policy: 'without_contrast' | 'fixed'; action: string | null };
};
export type ContrastAnswer = {
  at: string;
  after: string;
  outcome: number;
};

export function validContrast(t: ContrastTrial, command: string) {
  if (!Number.isSafeInteger(t.available) || t.available < 1 || t.action !== command) return false;
  const c = t.selected;
  if (!c) return !t.comparison;
  return (
    c.rule === 'C13' &&
    c.action === command &&
    c.models.length === 2 &&
    c.models.every(Number.isSafeInteger) &&
    c.models[0] !== c.models[1] &&
    c.outcomes.length === 2 &&
    c.outcomes.every(Number.isFinite) &&
    c.outcomes[0] !== c.outcomes[1] &&
    Number.isSafeInteger(c.pivot) &&
    c.pivot >= 0
  );
}

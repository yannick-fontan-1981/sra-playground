/** Rival positive pressure conditions, evaluated only over witnessed input domains. */
export type ConditionMode = 'all' | 'any';
export type ObservedCondition = { inputs: number; output: boolean; reference: string };
export type ConditionLaw = { mode: ConditionMode; mask: number; polarity: boolean };

export function conditionOutput(law: ConditionLaw, inputs: number): boolean {
  const common = inputs & law.mask;
  return law.polarity === (law.mode === 'all' ? common === law.mask : common !== 0);
}

export function compatibleConditions(count: number, observations: readonly ObservedCondition[]): ConditionLaw[] {
  if (!Number.isInteger(count) || count < 1 || count > 8) return [];
  const alternatives: ConditionLaw[] = [];
  for (let mask = 1; mask < 1 << count; mask++) {
    const modes: ConditionMode[] = mask & (mask - 1) ? ['all', 'any'] : ['all'];
    for (const mode of modes) for (const polarity of [false, true]) {
      const candidate = { mode, mask, polarity };
      if (observations.every(row => conditionOutput(candidate, row.inputs) === row.output)) alternatives.push(candidate);
    }
  }
  return alternatives;
}

/** Both forecast classes must remain possible. Callers provide reachable assignments. */
export function discriminatingConditionProbe(laws: readonly ConditionLaw[], reachable: readonly number[]) {
  let best: { inputs: number; separatesAtLeast: number } | undefined;
  for (const inputs of reachable) {
    const positive = laws.reduce((total, law) => total + Number(conditionOutput(law, inputs)), 0);
    const separatesAtLeast = Math.min(positive, laws.length - positive);
    if (separatesAtLeast && (!best || separatesAtLeast > best.separatesAtLeast)) best = { inputs, separatesAtLeast };
  }
  return best;
}

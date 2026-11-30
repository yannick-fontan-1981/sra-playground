/** Rival positive conditions, evaluated only over witnessed input domains. */
import { planContingent } from './contingent-plan.ts';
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

/** The caller commits only the first comparison and rebuilds reachability after the return. */
export function plannedConditionProbe(laws:readonly ConditionLaw[], reachable:readonly number[], maxTests:number) {
  const inputs=[...new Set(reachable)];
  if(laws.length<2||!inputs.length||maxTests<2)return;
  const result=planContingent({
    rivals:laws.map((_,index)=>({id:String(index),state:{seen:'',tested:[] as number[]}})),
    observe:state=>state.seen,
    key:state=>JSON.stringify([state.tested,state.seen]),
    commands:state=>inputs.filter(input=>!state.tested.includes(input)),
    advance:({id,state},input)=>({seen:String(conditionOutput(laws[Number(id)]!,input)),
      tested:[...state.tested,input].sort((a,b)=>a-b)}),
    resolved:rivals=>rivals.length===1,
    won:()=>false,
    lost:()=>false,
    budget:{commands:Math.min(maxTests,4),states:192},
  });
  if(!result.policy)return;
  return discriminatingConditionProbe(laws,[result.policy.action]);
}

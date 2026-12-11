import { productionProgram } from './production-program.ts';

export type Truth = 'established' | 'contradicted' | 'unknown';
export type ProductionInputs = { bound: Truth; sustained: Truth; pulse: Truth };
export function compiledProduction(inputs: ProductionInputs): Truth {
  if (inputs.bound === 'contradicted') return 'contradicted';
  const values = productionProgram.map(key => inputs[key]);
  if (values.every(value => value === 'contradicted')) return 'contradicted';
  return inputs.bound === 'established' && values.some(value => value === 'established') ? 'established' : 'unknown';
}

export type ProductionContext = { through: string; complete: boolean; change?: string };
export type ProductionContrast = { prepared?: { before: string; after: string; change: string };
  silentFresh?: { before: string; after: string }; freshSuccess?: { before: string; after: string } };
export function availableProductionChange(context: ProductionContext | undefined, before: string): Truth {
  if (!context || context.through !== before) return 'unknown';
  return context.change ? 'established' : context.complete ? 'contradicted' : 'unknown';
}
export function observeProductionContrast(contrast: ProductionContrast, state: Truth,
  before: string, after: string, realized: boolean, silent: boolean | undefined, change?: string) {
  if (realized && state === 'established' && change) contrast.prepared ??= { before, after, change };
  if (realized && state === 'contradicted') contrast.freshSuccess = { before, after };
  if (!realized && silent === true && state === 'contradicted') contrast.silentFresh ??= { before, after };
}
export function needsProductionChange(contrast: ProductionContrast | undefined, state: Truth): boolean {
  return !!contrast?.prepared && !!contrast.silentFresh && !contrast.freshSuccess && state === 'contradicted';
}

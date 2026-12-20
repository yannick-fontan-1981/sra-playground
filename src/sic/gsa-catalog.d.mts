import type { library } from './gsa-library.ts';
export { algebra, native, stage } from './gsa-library.ts';
export const gsa: ReturnType<typeof library>;
export function requiredRelations(id: string): Record<string, number>;
export const machinePrograms: Readonly<Record<string, unknown>>;
export const routing: ReturnType<typeof import('./gsa-catalog-router.ts').catalogRouter>;
export function observationStream(): ReturnType<typeof import('./gsa-stream.ts').stream>;

// Counterfactual audit on the local simulator. A search cutoff never proves
// impossibility. A relaxed path is not executable until repaired and replayed.
export type AccessDiagnosis =
  | { kind: 'direct' }
  | { kind: 'interleaved'; partial: number; preparations: number }
  | { kind: 'interference'; sites: number[]; first: number; preparation: number }
  | { kind: 'unresolved'; stage: 'relaxation' | 'attribution' | 'repair' | 'replay' };

export async function diagnoseAccess<T>(q: {
  search: (relaxed: boolean) => Promise<T[] | undefined>;
  conflict: (steps: readonly T[]) => { sites: number[]; first: number } | undefined;
  repair: (sites: number[]) => Promise<T[] | undefined>;
  accepts: (steps: readonly T[]) => boolean;
  signal?: AbortSignal;
}): Promise<{ diagnosis: AccessDiagnosis; steps?: T[] }> {
  const direct = await q.search(false);
  if (direct && q.accepts(direct)) return { diagnosis: { kind: 'direct' }, steps: direct };
  const unresolved = (stage: 'relaxation' | 'attribution' | 'repair' | 'replay') => ({
    diagnosis: { kind: 'unresolved' as const, stage },
  });
  if (q.signal?.aborted) return unresolved('relaxation');
  const witness = await q.search(true);
  if (!witness?.length) return unresolved('relaxation');
  const obstruction = q.conflict(witness);
  if (!obstruction?.sites.length) return unresolved('attribution');
  if (q.signal?.aborted) return unresolved('repair');
  const prefix = await q.repair(obstruction.sites);
  if (!prefix?.length) return unresolved('repair');
  const steps = [...prefix, ...witness];
  return q.accepts(steps)
    ? {
        diagnosis: { kind: 'interference', ...obstruction, preparation: prefix.length },
        steps,
      }
    : unresolved('replay');
}

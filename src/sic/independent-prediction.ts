import { traceReadings } from './inner-voice-lineage.ts';

export type PredictionTrial<Value> = {
  readonly address: string;
  readonly hypotheses: readonly string[];
  readonly expected: Value;
  readonly actual: Value | null;
  readonly ref: string;
  // The observed return survives a new name or a different representation.
  readonly source?: string | null;
};

function origin(t: PredictionTrial<unknown>) {
  // Old recorded native returns carried the observation directly. Never
  // substitute a derived identifier for a missing or explicitly unknown root.
  if (Object.hasOwn(t, 'source')) return t.source;
  if (/:epoch:\d+:revision:\d+:frame:[a-f0-9]+$/.test(t.ref)) return t.ref;
}

/** Distinct sites and distinct measured returns are both necessary.
 * Neither condition establishes statistical independence. */
export function independentPredictionSupport<Value>(
  hypotheses: readonly string[],
  trials: readonly PredictionTrial<Value>[],
  at?: string,
  without?: string,
) {
  return hypotheses
    .map((hypothesis) => {
      const eligible = trials.filter((t) => t.ref && t.address && t.hypotheses.includes(hypothesis));
      const origins = new Map<string, Set<string | null | undefined>>();
      const disputed = new Set<string>();
      const observed = new Map<string, Value>();
      for (const t of eligible) {
        const source = origin(t);
        const names = origins.get(t.ref) ?? new Set();
        names.add(source);
        origins.set(t.ref, names);
        if (!source || t.actual === null) continue;
        if (
          !Object.is(t.expected, t.actual) ||
          (observed.has(source) && !Object.is(observed.get(source), t.actual))
        )
          disputed.add(source);
        observed.set(source, t.actual);
      }
      const uses = eligible.map((t, i) => {
        const source = origin(t);
        const valid = source && !disputed.has(source) && origins.get(t.ref)?.size === 1 && t.actual !== null;
        return { claim: JSON.stringify([hypothesis, t.ref, t.address, i]), source: valid ? source : null };
      });
      const lineage = traceReadings(at ?? hypothesis, uses, without);
      const used = new Set<string>(),
        addresses = new Set<string>();
      const accepted = new Map(lineage.evidence.flatMap((e) => e.claims.map((c) => [c, e.source] as const)));
      // A renamed reading may also have a different derived address.
      // Retain the original measurement regardless of the order of the copies.
      const originals = new Set<string>(),
        sites = new Map<string, Set<string>>();
      for (const [i, trial] of eligible.entries()) {
        const source = accepted.get(uses[i]!.claim);
        if (!source) continue;
        const points = sites.get(source) ?? new Set<string>();
        points.add(trial.address);
        sites.set(source, points);
        if (source === trial.ref) originals.add(source);
      }
      const matches = eligible.filter((trial, i) => {
        const source = accepted.get(uses[i]!.claim);
        if (!source || used.has(source) || addresses.has(trial.address)) return false;
        if (originals.has(source) ? trial.ref !== source : sites.get(source)!.size !== 1) return false;
        used.add(source);
        addresses.add(trial.address);
        return true;
      });
      return { hypothesis, matches, lineage };
    })
    .sort((a, b) => b.matches.length - a.matches.length);
}

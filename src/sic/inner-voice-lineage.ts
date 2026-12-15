import { expectationFor } from './expected-coherences.ts';
import { supportGraph, type Justification, type ProofRoot } from './inner-voice-support.ts';

export type ReadingUse = {
  claim: string;
  source?: string | null;
};

// A replayable inference needs a premise that precedes the response.
// Two alternative readings for one claim do not establish both roles.
export function distinctPremises(uses: readonly ReadingUse[], observed: string) {
  const responseClaims = new Set(uses.filter((u) => u.source === observed).map((u) => u.claim));
  return responseClaims.size > 0 && uses.some((u) => !responseClaims.has(u.claim));
}

// P05. Each row is one way of grounding a conclusion in a reading.
// Several different readings for the same claim are alternatives. Repeated
// uses of a reading share one root, even when they have different names.
export function traceReadings(at: string, uses: readonly ReadingUse[], without?: string) {
  const roots = new Map<string, ProofRoot>();
  const edges: Justification[] = [];
  const claims = new Set(uses.map((u) => u.claim));
  const key = (name: string) => JSON.stringify(['claim', name]);
  for (const { claim, source } of uses) {
    if (
      !claim ||
      !source ||
      !expectationFor('C24', at, ['origine', claim, source], ['utilisation', at, claim])
    )
      continue;
    const id = JSON.stringify(['reading', source]);
    roots.set(source, { id, kind: 'observation' });
    edges.push({ claim: key(claim), all: [id], rule: 'C24', version: '1' });
  }
  const origin = without && roots.get(without);
  const full = at && roots.size ? supportGraph(at, [...roots.values()], edges) : undefined;
  const graph = origin ? full?.withdraw(origin.id) : full;
  const bindings = new Map<string, string[]>();
  const unresolved: string[] = [];
  const readings = new Map([...roots].map(([source, r]) => [r.id, source]));
  for (const claim of claims) {
    const label = graph?.explain(key(claim));
    if (label?.status !== 'supported') {
      unresolved.push(claim);
      continue;
    }
    for (const [id] of label.positive) {
      const source = readings.get(id!)!;
      const uses = bindings.get(source) ?? [];
      uses.push(claim);
      bindings.set(source, uses);
    }
  }
  const evidence = [...bindings].map(([source, claims]) => ({ source, claims }));
  return {
    evidence,
    unresolved,
    shared: evidence.filter((e) => e.claims.length > 1).map((e) => e.source),
    independence: 'unknown' as const,
  };
}

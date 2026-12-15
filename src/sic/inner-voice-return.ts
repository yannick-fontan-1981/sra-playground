import { review } from './inner-voice-common.ts';
import { traceReadings, type ReadingUse } from './inner-voice-lineage.ts';

// Compare only routes to the SAME useful state. The caller supplies the cost
// of reaching it, including setup / reselection. A recovery control is extra.
export type ReturnMethod = 'continue' | 'inverse' | 'route' | 'undo' | 'reset';
export type ReturnPlan = {
  method: ReturnMethod;
  available: boolean;
  steps: number | null;
  evidence: readonly string[];
};
export type Lesson = {
  kind: 'relation' | 'position' | 'plan' | 'hypothesis';
  scope: string;
  verdict: 'confirmed' | 'unknown' | 'contradicted';
  refs: readonly string[];
};
export function arbitrateReturn(plans: ReturnPlan[], budget: number) {
  const order: ReturnMethod[] = ['continue', 'inverse', 'route', 'undo', 'reset'];
  const options = plans.map((p) => {
    const cost = p.steps === null ? null : p.steps + Number(p.method === 'undo' || p.method === 'reset');
    const premises = {
      available: p.available,
      witnessed: p.evidence.length > 0 && p.evidence.every(Boolean),
      feasible: cost !== null && Number.isSafeInteger(cost) && p.steps! >= 0,
      affordable: cost !== null && cost <= budget,
    };
    const check = review({
      premises,
      claims: [{ id: p.method, needs: Object.keys(premises), tested: true, witness: true }],
      goal: p.method,
      handled: false,
      boundary: true,
    });
    return { ...p, cost, missing: check.missing[p.method]! };
  });
  const ranked = options
    .filter((p) => !p.missing.length)
    .sort((a, b) => a.cost! - b.cost! || order.indexOf(a.method) - order.indexOf(b.method));
  return { chosen: ranked[0]?.method ?? null, options };
}

// Coordinates and plans belong to a physical state. Only replayable evidence
// of a relation can cross a return, after its subject has been identified.
export function retainedLessons<T extends Lesson>(facts: readonly T[], scope: string, rebound: boolean) {
  return facts.filter(
    (f) =>
      rebound &&
      !!scope &&
      f.scope === scope &&
      f.kind === 'relation' &&
      f.verdict === 'confirmed' &&
      new Set(f.refs.filter(Boolean)).size >= 2,
  );
}

type Recovery = { observed: string; restored: string; scope: string; rebound: boolean };

// P07. The destination supplies a fresh state, never the evidence for what
// was learned on the detour. Each premise needs its own surviving reading.
// Different alternatives for one premise may use the same physical root.
export function recoverInference(
  lesson: Lesson,
  requirements: readonly ReadingUse[],
  at: Recovery,
  without?: string,
) {
  if (
    !at.observed ||
    !at.restored ||
    at.observed === at.restored ||
    lesson.refs.includes(at.restored) ||
    !lesson.refs.includes(at.observed) ||
    !retainedLessons([lesson], at.scope, at.rebound).length
  )
    return;
  const declared = new Set(lesson.refs);
  const uses = requirements.map(({ claim, source }) => ({
    claim,
    source: source && declared.has(source) ? source : null,
  }));
  const responseClaims = new Set(uses.filter((u) => u.source === at.observed).map((u) => u.claim));
  if (!uses.some((u) => !responseClaims.has(u.claim))) return;
  const trace = traceReadings(at.restored, uses, without);
  if (trace.unresolved.length) return;
  const roots = new Set(trace.evidence.map((e) => e.source));
  if (roots.size < 2 || !roots.has(at.observed)) return;
  return {
    refs: [...declared].filter((ref) => roots.has(ref)),
    restored: at.restored,
    evidence: trace.evidence,
  };
}

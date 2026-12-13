import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import type { Coherence } from './coherence-library.ts';
import { review } from './inner-voice-common.ts';
import type { ObservedCommandGraph } from './observed-command-frontier.ts';

type Target = { box: NativeBox | null; shape?: { color: number; area: number }; marker: boolean; repeated: boolean };
type Response = 'stable' | 'changed';
type Forecast = { model: string; action: string; outcome: Response };

// Ground the two distinct models and two distinct outcomes of C13 on one available command.
export function discriminatingTests(available: readonly string[], forecasts: readonly Forecast[]) {
  const results = [];
  for (const action of available) {
    const candidates = forecasts.filter(f => f.action === action);
    for (const [index, a] of candidates.entries()) for (const b of candidates.slice(index + 1)) {
      if (a.model !== b.model && a.outcome !== b.outcome) {
        results.push({ rule: 'C13' as const satisfies Coherence, action, predictions: [a,b] });
      }
    }
  }
  return results;
}

export function reviewResponse(destination: string | null, source: string, evidence: string) {
  return review({
    premises: { readable: !!destination && !!source && !!evidence },
    claims: ['stable','changed'].map(id => ({
      id, needs: ['readable'], tested: true, witness: (destination === source) === (id === 'stable')
    })),
    goal: 'stable', boundary: true, handled: false
  });
}

export function visibleControl(target: Target | undefined) {
  if (!target?.box || !target.shape || target.marker || target.repeated) return;
  const [x,y,r,b] = target.box;
  const width = r-x+1, height = b-y+1;
  if (width === height || width*height !== target.shape.area) return;
  return { width, height, ink: target.shape.color };
}

export type Control = NonNullable<ReturnType<typeof visibleControl>>;
export type ResponseSource = { before: string; ref: string; control: Control };
type Change = { destination: string; action: string; evidence: string; response?: ResponseSource };

// A witnessed local change is compatible with both a single responsive site
// and a shared function. Only a distinct counterpart separates these models.
export function compareProbeClasses(tied: readonly string[], targets: ReadonlyMap<string,Target>,
  graph: ObservedCommandGraph, source: string, change: Change | null) {
  if (!change?.response || change.destination !== source || tied.length < 2) return;
  const { before,ref,control } = change.response;
  const edge = graph[before]?.find(e => e.action === change.action);
  if (!edge || edge.destination !== source || edge.evidence !== change.evidence || !ref || ref === edge.evidence) return;
  const verdict = reviewResponse(edge.destination,before,edge.evidence);
  if (!verdict.propose.keep.includes('changed')) return;
  const original = tied[0]!;
  const match = (action: string) => {
    const other = visibleControl(targets.get(action));
    return action !== edge.action && other && other.ink === control.ink &&
      other.width === control.height && other.height === control.width;
  };
  const forecasts: Forecast[] = tied.flatMap(action => [
    { action, model:'local', outcome:'stable' },
    { action, model:'equivalent', outcome:match(action) ? 'changed' : 'stable' }
  ]);
  const test = discriminatingTests(tied,forecasts)[0];
  if (!test || test.action === original) return;
  return { ...test, original, analogy:'C20' as const satisfies Coherence, control, ref,
    actionTested:edge.action, evidence: edge.evidence, verdicts: verdict.verdicts };
}

export type ProbeComparison = NonNullable<ReturnType<typeof compareProbeClasses>>;

import { learnRole, roleQuestion, transferRole } from './inner-voice-role-transfer.ts';
import { predictExperiment, type PredictionContrast } from './inner-voice-experiment-comparison.ts';
export type { PredictionContrast } from './inner-voice-experiment-comparison.ts';
import { expectationFor } from './expected-coherences.ts';
import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import type { Coherence } from './coherence-library.ts';
import { review } from './inner-voice-common.ts';
import type { ObservedCommandGraph } from './observed-command-frontier.ts';

type Target = { box: NativeBox | null; shape?: { color: number; area: number }; marker: boolean; repeated: boolean };
type Response = 'stable' | 'changed';
type Forecast<T = Response> = { model: string; action: string; outcome: T };

// A forecast pair concerns one decision. The action is a local join key
// when no observation reference is supplied, never a cross-frame receipt.
export function contrastQuestion<T extends Response | number>(source: string, action: string,
  a: Forecast<T>, b: Forecast<T>) {
  if (![a,b].every(f => f.outcome === 'changed' || f.outcome === 'stable' || Number.isFinite(f.outcome))) return;
  return expectationFor('C13', source, ['disponible', action],
    ['prévoit', a.model, a.action, String(a.outcome)], ['prévoit', b.model, b.action, String(b.outcome)]);
}

// Preserve the ordering of commands and witnesses for the caller.
export function discriminatingTests<T extends Response | number>(available: readonly string[], forecasts: readonly Forecast<T>[], source?: string) {
  const results = [];
  for (const action of available) {
    const candidates = forecasts.filter(f => f.action === action);
    for (const [index, a] of candidates.entries()) for (const b of candidates.slice(index + 1)) {
      if (contrastQuestion(source ?? action, action, a, b)?.id === 'C13') {
        results.push({ rule: 'C13' as const satisfies Coherence, action, predictions: [a,b] });
      }
    }
  }
  return results;
}

// Compatibility for single-command readers. They supply no state projection.
export function predictionContrast(
  available: readonly string[], action: string, models: readonly number[],
  forecasts: readonly (readonly number[])[],
): PredictionContrast | undefined {
  return predictExperiment({ source: action, goal: 'reading', horizon: 1, models, available },
    { action, readings: forecasts, effects: null })?.contrast;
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
export type ResponseSource = { before: string; ref: string; control: Control; box: NativeBox };
type Change = { destination: string; action: string; evidence: string; response?: ResponseSource };

// The learned interface is described by the same ink and dimensions
// without an orientation. The two appearances retain their ordered axes.
function appearance(subject: string, c: Control) {
  return { subject, shape:c.width+'x'+c.height,
    port:[c.ink,Math.min(c.width,c.height),Math.max(c.width,c.height)].join('/') };
}
export function interfaceQuestion(source: string, a: string, control: Control, b: string, other: Control) {
  return roleQuestion(source,appearance(a,control),appearance(b,other));
}

function contact(input: string, box: NativeBox, control: Control) {
  const point = /^ACTION6:(\d+),(\d+)$/.exec(input);
  if (!point) return;
  const x=Number(point[1]), y=Number(point[2]), [l,t,r,b]=box;
  if (control.width!==r-l+1 || control.height!==b-t+1) return;
  const site='point/'+x+','+y, subject='region/'+box.join(',');
  const relations=[['aim',input,site]];
  if (x>=l && x<=r && y>=t && y<=b) relations.push(['inside',site,subject]);
  return {input,site,subject,relations,appearance:appearance(subject,control)};
}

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
  const hit = contact(edge.action, change.response.box, control);
  if (!hit || hit.relations.length!==2) return;
  const learned = { rule:learnRole(ref, hit, hit.relations), before:ref, after:edge.evidence, appearance:hit.appearance };
  const match = (action: string) => {
    const target=targets.get(action), other=visibleControl(target);
    if (!other || !target?.box) return;
    const next=contact(action,target.box,other);
    if (!next) return;
    // One point cannot identify which of two matching regions would respond.
    if (next.relations[1]) {
      for (const alternative of targets.values()) {
        if (alternative===target || !alternative.box) continue;
        const c=visibleControl(alternative);
        if (!c || c.ink!==other.ink || c.width!==other.width || c.height!==other.height) continue;
        const also=contact(action,alternative.box,c);
        if (also && also.subject!==next.subject && also.relations[1]) next.relations.push(also.relations[1]);
      }
    }
    return transferRole(learned,{source:edge.evidence,...next});
  };
  const forecasts: Forecast[] = tied.flatMap(action => [
    { action, model:'local', outcome:'stable' },
    { action, model:'equivalent', outcome:match(action) ? 'changed' : 'stable' }
  ]);
  const test = discriminatingTests(tied,forecasts,source)[0];
  if (!test || test.action === original) return;
  return { ...test, original, analogy:'C20' as const satisfies Coherence, control, ref,
    actionTested:edge.action, evidence: edge.evidence, verdicts: verdict.verdicts };
}

export type ProbeComparison = NonNullable<ReturnType<typeof compareProbeClasses>>;

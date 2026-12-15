import { canonical, immutableJson } from '../../logos-engine/canonical.ts';
import { compareHistories } from '../inner-voice-histories.ts';
import { checkBudget, row, type Row } from './relations.ts';
import { bind, fields, type Fields } from './terms.ts';

export type Transformation = {
  input: string;
  when: Fields;
  preserve: readonly string[];
  evidence: readonly string[];
  // Each live hypothesis must supply its own patch, evaluated on the same state.
  effects: (before: Fields) => readonly (Fields | undefined)[];
};
type Step = { input: string; before: Fields; after: Fields; sources: readonly string[] };
export type Projection = {
  source: string;
  steps: readonly Step[];
  status: 'complete' | 'budget' | 'unknown' | 'ambiguous' | 'contradicted';
};
export type ReturnStatus = 'confirmed' | 'contradicted' | 'unknown' | 'boundary';
export type TransitionPilot = {
  planned: (plan: Projection) => void;
  checked: (plan: Projection, index: number, after: string, status: ReturnStatus) => void;
};

export function compareState(expected: Fields, observed: Fields) {
  const known = Object.keys(expected).filter(k => Object.hasOwn(observed, k));
  if (known.some(k => expected[k] !== observed[k])) return 'contradicted';
  return known.length === Object.keys(expected).length ? 'confirmed' : 'unknown';
}

// A prefix is a forecast only. Never enter it in episodic memory or use a
// guessed field to satisfy the next guard. Costs count attempted operations.
export function compose(source: string, initial: Fields, operations: readonly Transformation[], limit: number): Projection {
  checkBudget(limit);
  let state: Row = row(initial, source);
  const steps: Step[] = [];
  const finish = (status: Projection['status']) => immutableJson({source, steps, status});
  for (const op of operations) {
    if (steps.length >= limit) return finish('budget');
    const before = state.values;
    if (!op.input || !op.evidence.length || op.evidence.some(s => !s)) return finish('unknown');
    if (!bind(op.when, before)) return finish(compareState(op.when, before) === 'contradicted' ? 'contradicted' : 'unknown');
    if (op.preserve.some(k => !Object.hasOwn(before,k))) return finish('unknown');
    const keep = Object.fromEntries(op.preserve.map(k => [k,before[k]!]));
    const patches = op.effects(before);
    if (!patches.length || patches.some(p => !p)) return finish('unknown');
    const vote = compareHistories(patches, p => canonical(fields(p!)));
    if (vote.status !== 'common') return finish('ambiguous');
    const patch = patches[0]!;
    if (op.preserve.some(k => Object.hasOwn(patch,k) && patch[k] !== before[k])) return finish('contradicted');
    state = row({...keep, ...patch}, ...state.sources, ...op.evidence);
    if (!Object.keys(state.values).length) return finish('unknown');
    steps.push({input:op.input, before, after:state.values, sources:state.sources});
  }
  return finish('complete');
}

// Use the native proposal index and its bound observation. A terminal screen
// provides no measurement of the predicted intermediate state.
export function reviewStep(plan: Projection, index: number, input: string, before: string, after: string,
  observed: Fields | null | 'contradicted', boundary: boolean): ReturnStatus {
  const step = plan.steps[index];
  if (!step || step.input !== input || !before || !after || before === after || after === plan.source ||
      (index === 0) !== (before === plan.source)) return 'unknown';
  if (boundary) return 'boundary';
  if (observed === 'contradicted') return observed;
  return observed ? compareState(step.after, observed) : 'unknown';
}

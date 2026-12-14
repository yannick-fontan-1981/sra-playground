import { cyclesAsChanges, possibleEdits } from './relation-transitions.ts';
import type { Coherence } from './coherence-library.ts';
import { compilePremises } from './inner-voice-premises.ts';
import { testPersistence, type Intervention } from './selective-dependence.ts';

// Readers supply observations and possible edits, never game or strategy IDs.
// Each rule can be considered independently, including when no edit is available.
export type RelationFacts = {
  correspondence: boolean;
  incomplete: boolean;
  linked: boolean;
  isolated: boolean;
  intervention: boolean;
  retained: boolean;
  contrast: boolean;
};
export const triggers = {
  C01: ['correspondence'],
  C02: ['correspondence', 'incomplete'],
  C08: ['isolated'],
  C11: ['isolated', 'intervention', 'linked'],
  C13: ['contrast'],
  C24: ['linked'],
  C25: ['linked', 'retained'],
} as const satisfies Partial<Record<Coherence, readonly (keyof RelationFacts)[]>>;
export type Rule = keyof typeof triggers;
// Only predicates in this reader's local contract can constrain the probe.
const selective = compilePremises(triggers);
export const rules = Object.keys(triggers) as Rule[];
export const inferRelations = selective.read;

export type Reading = {
  reference: string;
  values: number[];
  source?: Intervention;
  // A reader may explicitly suspend a conclusion without losing its raw observation.
  withdrawn?: readonly Rule[];
  // The event comes from the executed ticket, independently of the suggested action.
  event?: { before: string; after: string; command: string };
  correspondence: boolean;
  incomplete: boolean;
};
export type Edit = { action: string; axis: number; protect: number; expected: number[]; cost: number };

// The historical intervention and the event read from the ticket are
// two paths to the same observation pair. Remove both, keep today's scene.
export function deliberate(reading: Reading, edits: Edit[]) {
  const full = evaluate(reading, edits);
  if (!full.selected || !reading.source) return { ...full, dependence: undefined };
  const {before, after, command} = reading.source;
  const cut = evaluate({...reading, source: undefined, event: undefined}, edits);
  const {edit, trial} = full.selected;
  return {...full, dependence:{
    source:{before,after,command}, rules:full.active, premises:full.proof,
    supported:full.active.filter(id => !cut.active.includes(id)), independent:cut.active,
    withProof: edit.action, withoutProof: cut.selected?.edit.action ?? null,
    predicts:{axis:edit.axis,value:edit.expected[edit.axis]!,protect:trial.protect,retained:trial.retained},
  }};
}

function evaluate(reading: Reading, edits: Edit[]) {
  const { reference, source, event, values } = reading;
  const linked =
    !!source &&
    !!event &&
    !!event.before &&
    !!event.after &&
    source.before === event.before &&
    source.after === reference &&
    event.after === reference &&
    source.command === event.command &&
    source.before !== reference &&
    !!event.command;
  const isolated =
    !!source &&
    source.from.length === source.to.length &&
    source.from.length > 1 &&
    source.from.every(
      (v, i) =>
        Number.isFinite(v) && Number.isFinite(source.to[i]) && (v !== source.to[i]) === (i === source.axis),
    ) &&
    source.axis >= 0 &&
    source.axis < source.from.length &&
    Number.isInteger(source.axis);
  const retained =
    !!source && source.to.length === values.length && values.every((v, i) => v === source.to[i]);
  const candidates = edits.flatMap((edit) => {
    if (
      edit.axis === edit.protect ||
      !Number.isInteger(edit.axis) ||
      edit.axis < 0 ||
      edit.axis >= values.length ||
      edit.expected.length !== values.length ||
      !Number.isFinite(edit.cost) ||
      edit.cost < 0 ||
      !edit.expected.every((v, i) => Number.isFinite(v) && (v !== values[i]) === (i === edit.axis))
    )
      return [];
    const trial = testPersistence(source, reference, values, edit.action, edit.protect);
    return trial ? [{ edit, trial }] : [];
  });
  const { active, missing, admitted, proof } = selective.decide({
    correspondence: reading.correspondence,
    incomplete: reading.incomplete,
    linked,
    isolated: isolated && retained && source?.after === reference,
    intervention: !!event && event.after === reference,
    retained,
    contrast: candidates.length > 0,
  }, candidates.length > 0, reading.withdrawn);
  const selected = admitted
    ? candidates.reduce((best, next) => (next.edit.cost < best.edit.cost ? next : best), candidates[0]!)
    : undefined;
  return {
    active,
    missing,
    proof,
    selected,
    alternatives: candidates.map(({ edit }) => ({ action: edit.action, cost: edit.cost })),
  };
}
export type Deliberation = ReturnType<typeof deliberate>;

// Directed transitions describe one visible change. Prefer a continuation that
// can cover all outstanding goals without revisiting a state. The search has a
// fixed expansion allowance per alternative and never dispatches a future edit.
export function coverageEdits(
  values: number[],
  cycles: number[][],
  actions: string[],
  missing: ReadonlySet<string>,
  limit = 1400,
) {
  if (
    values.length !== cycles.length ||
    cycles.length !== actions.length ||
    new Set(actions).size !== actions.length ||
    cycles.some((c, i) => c.length < 2 || new Set(c).size !== c.length || !c.includes(values[i]!))
  )
    return [];
  const changes = cyclesAsChanges(cycles);
  const edges = (state: number[]) => possibleEdits(state, changes);
  const choices = edges(values).filter((e) => missing.has(e.key));
  return choices.map(({ axis, next, key }) => {
    const left = new Set(missing);
    left.delete(key);
    let allowance = limit;
    function cover(state: number[]): boolean {
      if (!left.size) return true;
      if (--allowance < 0) return false;
      for (const child of edges(state)) {
        if (!left.delete(child.key)) continue;
        const ok = cover(child.next);
        left.add(child.key);
        if (ok) return true;
      }
      return false;
    }
    const complete = choices.length === 1 || left.size > 63 ? false : cover(next);
    return {
      action: actions[axis]!,
      axis,
      protect: axis === 0 ? 1 : 0,
      expected: next,
      cost: complete ? 0 : 1,
    };
  });
}

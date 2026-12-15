import { cyclesAsChanges, possibleEdits } from './relation-transitions.ts';
import { expectedCoherences } from './expected-coherences.ts';
import { testPersistence, type Intervention } from './selective-dependence.ts';
import type { PremiseProof } from './inner-voice-premises.ts';

export const rules = ['C01', 'C02', 'C08', 'C11', 'C13', 'C24', 'C25'] as const;
export type Rule = (typeof rules)[number];
const required: Rule[] = ['C11', 'C13', 'C24'];

export function relationQuestions(source: string, terms: readonly (readonly string[])[]) {
  const questions = [];
  const seen = new Set<Rule>();
  for (const q of expectedCoherences(
    source,
    terms.map((terms) => ({ source, terms })),
  )) {
    const id = rules.find((id) => id === q.id);
    if (id && !seen.has(id)) {
      seen.add(id);
      questions.push({ ...q, id });
    }
  }
  return questions;
}

export function sharedMark(a: readonly number[], b: readonly number[], sign: string) {
  return [
    ['marque', a.join(','), sign],
    ['marque', b.join(','), sign],
  ];
}

export type Reading = {
  reference: string;
  values: number[];
  marks?: readonly (readonly string[])[];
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
  const { before, after, command } = reading.source;
  const cut = evaluate({ ...reading, source: undefined, event: undefined }, edits);
  const { edit, trial } = full.selected;
  return {
    ...full,
    dependence: {
      source: { before, after, command },
      rules: full.used,
      premises: full.proof,
      supported: full.used.filter((id) => !cut.used.includes(id)),
      independent: full.used.filter((id) => cut.used.includes(id)),
      withProof: edit.action,
      withoutProof: cut.selected?.edit.action ?? null,
      predicts: {
        axis: edit.axis,
        value: edit.expected[edit.axis]!,
        protect: trial.protect,
        retained: trial.retained,
      },
    },
  };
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
  // An incomplete plan is not a visible empty site. A value seen twice
  // is not evidence of a releasable control. Keep task guards separate.
  const terms = [...(reading.marks ?? [])];
  const best = candidates.length
    ? candidates.reduce((a, b) => (b.edit.cost < a.edit.cost ? b : a))
    : undefined;
  if (source && linked && isolated && retained) {
    const interval = JSON.stringify([source.before, source.after]);
    const change = JSON.stringify([source.axis, source.from[source.axis], source.to[source.axis]]);
    terms.push(['intervention', source.command, interval], ['changement', change, interval]);
    if (best) {
      const { trial, edit } = best;
      const fact = JSON.stringify(['axis', trial.protect, trial.retained]);
      terms.push(
        ['origine', fact, source.after],
        ['utilisation', edit.action, fact],
        ['disponible', edit.action],
        ...trial.predictions.map((p) => ['prévoit', p.model, p.action, p.outcome]),
      );
    }
  }
  const questions = relationQuestions(reference, terms).filter((q) => !reading.withdrawn?.includes(q.id));
  const active = questions.map((q) => q.id);
  const missing = required.filter((id) => !active.includes(id));
  const selected =
    linked && isolated && retained && reading.correspondence && reading.incomplete && !missing.length
      ? best
      : undefined;
  const used = selected ? [...required] : [];
  const proof: PremiseProof<Rule> | undefined = selected
    ? {
        basis: questions
          .filter((q) => used.includes(q.id))
          .map((q) => ({ id: q.id, facts: q.evidence.map((f) => JSON.stringify(f.terms)) })),
        derived: [],
      }
    : undefined;
  return {
    questions,
    active,
    used,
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

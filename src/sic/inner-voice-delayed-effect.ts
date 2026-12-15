import type { NativeObservation, NativeCommand } from '../logos-engine/v6-native-types.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { expectationFor } from './expected-coherences.ts';
import { adjudicate } from './inner-voice-refutations.ts';
import { phasePlan, type Intent, type Phase } from './decision-phases.ts';

type Stamp = Pick<NativeObservation, 'observation_ref' | 'level_epoch' | 'revision' | 'levels_completed'>;
type Change = { site: string; from: string; to: string; watch: string };
export type DelayedStep = {
  before: string;
  after: string;
  revision: number;
  epoch: number;
  command: string;
  phase: Phase;
  change?: Change;
};
type Contribution = { site: string; command: string; to: string };
export type DelayQuestion = {
  event: string;
  subject: string;
  needs: Contribution[];
  alternatives: { model: string; value: string }[];
};
const session = (ref: string) => ref.split(':epoch:', 1)[0];
const bound = (first: Stamp, last: Stamp) =>
  first.observation_ref &&
  last.observation_ref &&
  first.observation_ref !== last.observation_ref &&
  session(first.observation_ref) === session(last.observation_ref) &&
  Number.isSafeInteger(first.revision) &&
  first.revision >= 0 &&
  last.revision === first.revision + 1;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// A selection and an unsuccessful attempt still occupy one interval.
// They cannot supply the measured change of a preparation. A gap expires
// earlier evidence, without preventing the next change from opening a watch.
export function noteStep(
  trail: readonly DelayedStep[] | undefined,
  before: Stamp,
  after: Stamp,
  planned: NativeCommand,
  issued: NativeCommand,
  phase: Phase,
  change?: Change,
): DelayedStep[] {
  const command = observedCommandKey(issued);
  if (
    !bound(before, after) ||
    before.level_epoch !== after.level_epoch ||
    before.levels_completed !== after.levels_completed ||
    !command ||
    command !== observedCommandKey(planned)
  )
    return [];
  const prior = trail?.at(-1);
  const row: DelayedStep = {
    before: before.observation_ref,
    after: after.observation_ref,
    epoch: before.level_epoch,
    revision: before.revision,
    phase,
    command,
  };
  if (change) {
    const { site, from, to, watch } = change;
    const interval = JSON.stringify([row.before, row.after]);
    if (
      phase === 'selection' ||
      !watch ||
      !site ||
      !from ||
      !to ||
      from === to ||
      !expectationFor('C11', row.after, ['intervention', command, interval], ['changement', site, interval])
    )
      return [];
    row.change = { ...change };
  }
  return prior &&
    prior.epoch === row.epoch &&
    prior.after === row.before &&
    prior.revision + 1 === row.revision
    ? [...trail!.slice(-95), row]
    : [row];
}

function contributors(trail: readonly DelayedStep[], at: Stamp, question: DelayQuestion, input: string) {
  const { needs, event, subject, alternatives } = question;
  if (
    !event ||
    !subject ||
    !input ||
    !needs.length ||
    new Set(needs.map((n) => n.site)).size !== needs.length ||
    alternatives.length < 2 ||
    alternatives.some((a) => !a.model || !a.value) ||
    new Set(alternatives.map((a) => a.model)).size !== alternatives.length
  )
    return;
  const candidates: DelayedStep[] = [];
  for (const { site, command, to } of needs) {
    const r = [...trail].reverse().find((t) => t.change?.site === site);
    if (
      !r?.change ||
      !site ||
      !to ||
      !command ||
      r.command !== command ||
      r.change.to !== to ||
      r.change.watch !== event ||
      r.change.from === to ||
      !r.change.from ||
      r.phase === 'selection'
    )
      return;
    const fact = JSON.stringify([event, subject, site, command, to, r.before, r.after]);
    if (!expectationFor('C24', at.observation_ref, ['origine', fact, r.after], ['utilisation', input, fact]))
      return;
    candidates.push(r);
  }
  const start = Math.min(...candidates.map((c) => trail.indexOf(c)));
  const intervals = trail.slice(start);
  const visited = new Set<string>();
  for (const [i, t] of intervals.entries()) {
    const next = intervals[i + 1];
    if (
      !t.command ||
      !t.before ||
      !t.after ||
      t.before === t.after ||
      visited.has(t.before) ||
      t.epoch !== at.level_epoch ||
      session(t.before) !== session(at.observation_ref) ||
      t.revision !== at.revision - intervals.length + i ||
      t.after !== (next?.before ?? at.observation_ref)
    )
      return;
    visited.add(t.before);
  }
  if (visited.has(at.observation_ref)) return;
  return { supports: candidates.map((c) => c.after), intervals };
}

// The event fixes the deadline. The producer and the command that
// makes its consequence readable may belong to different decisions.
export function askDelay(
  at: Stamp,
  index: number,
  command: NativeCommand,
  trail: readonly DelayedStep[] | undefined,
  question: DelayQuestion | undefined,
) {
  if (
    !question ||
    !trail ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= 16 ||
    !Number.isSafeInteger(at.revision)
  )
    return;
  const input = observedCommandKey(command);
  const evidence = contributors(trail, at, question, input);
  if (!evidence) return;
  const { supports, intervals } = evidence;
  return {
    source: at.observation_ref,
    revision: at.revision,
    epoch: at.level_epoch,
    index,
    input,
    deadline: at.revision + index + 1,
    question: structuredClone(question),
    supports,
    proof: [...new Set(intervals.flatMap((t) => [t.before, t.after]))],
    intervals: structuredClone(intervals),
  };
}
export type DelayedTest = NonNullable<ReturnType<typeof askDelay>>;

export function delayPlan(
  family: string,
  commands: readonly NativeCommand[],
  tests: readonly (DelayedTest | undefined)[],
) {
  const active = tests.filter((q): q is DelayedTest => !!q);
  if (!active.length) return;
  const first = active[0]!,
    proof = [...new Set(active.flatMap((t) => t.proof))];
  const steps = tests.map((t, i): Intent | null =>
    i > active.at(-1)!.index
      ? null
      : t
        ? {
            phase: 'intervention',
            rules: ['C24'],
            question: JSON.stringify([t.question, t.supports, t.deadline]),
          }
        : {
            phase: 'preparation',
            rules: ['C24'],
            question: JSON.stringify(['prefix', i, active.find((q) => q.index > i)?.question.subject]),
          },
  );
  return phasePlan(family, first.source, first.supports[0]!, proof, [...commands], steps);
}

// No official credit is read here. Agreement is relative to the stated
// rivals. A joint preparation never establishes a single indispensable part.
export function settleDelay(
  test: DelayedTest | undefined,
  trail: readonly DelayedStep[] | undefined,
  question: DelayQuestion | undefined,
  proof: readonly string[] | undefined,
  before: Stamp,
  after: Stamp,
  index: number,
  issued: NativeCommand,
  observed: string | null,
) {
  if (
    !test ||
    !trail ||
    !question ||
    !proof ||
    !bound(before, after) ||
    !same(question, test.question) ||
    test.index !== index ||
    test.deadline !== after.revision ||
    test.epoch !== before.level_epoch ||
    test.input !== observedCommandKey(issued) ||
    test.proof.some((r) => !proof.includes(r))
  )
    return;
  const base = { ...before, observation_ref: test.source, revision: test.revision };
  const n = trail.length - index;
  if (n < 1 || !same(test, askDelay(base, index, issued, trail.slice(0, n), question))) return;
  // The prefix is part of the experiment, but its later steps are never
  // available as evidence for a decision made before it began.
  let at = test.source;
  for (const [i, t] of trail.slice(n).entries()) {
    if (
      t.before !== at ||
      t.epoch !== test.epoch ||
      t.revision !== test.revision + i ||
      !t.command ||
      !t.after ||
      t.after === at ||
      session(t.after) !== session(at) ||
      question.needs.some((c) => c.site === t.change?.site)
    )
      return;
    at = t.after;
  }
  if (at !== before.observation_ref) return;
  const trial = { source: at, subject: question.subject, input: test.input };
  const verdict = adjudicate(
    { ...trial, predictions: question.alternatives.map((c) => ({ model: c.model, values: [c.value] })) },
    { ...trial, after: after.observation_ref, value: observed },
  );
  if (!verdict) return;
  return {
    ...verdict,
    supports: test.supports,
    proof: [...new Set([...test.proof, ...trail.slice(n).map((t) => t.after), at, verdict.after])],
    intervening: trail
      .slice(n - test.intervals.length)
      .filter((t) => !test.supports.includes(t.after))
      .map((t) => t.command),
  };
}

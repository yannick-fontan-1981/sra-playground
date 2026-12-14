import { generalizeProof, transferProof, type Schema } from './inner-voice-proof-transfer.ts';
import { expectationFor } from './expected-coherences.ts';
import type { RelayState, RelayStep } from './observed-relay-plan.ts';

// Reuse of a projected path by a substitute is a question, not a learned
// equivalence of every load and actor. The path must be forecast anew.
type Replacement = { before: string; after: string; subject: string; proofs: string[] };
export type ProjectionMemory = {
  input: string;
  from: number;
  to: number;
  subject: string;
  before: string;
  after: string;
  rule: Schema;
  replacement?: Replacement;
};

function bodies(state: RelayState) {
  const occupants = new Map<number, string>();
  state.actors.forEach((n, i) => occupants.set(n, 'actor/' + i));
  state.loads.forEach((n) => occupants.set(n, 'load'));
  return occupants;
}
function situation(input: string, subject: string, from: number, to: number) {
  const a = 'site/' + from,
    b = 'site/' + to;
  return [
    ['occupies', subject, a],
    ['projects', input, a, b],
    ['outlined', b],
  ];
}
export function trackProjection(
  memory: ProjectionMemory | undefined,
  prior: RelayState,
  current: RelayState,
  input: string,
  targets: readonly number[],
  before: string,
  after: string,
  proofs: readonly string[],
): ProjectionMemory | undefined {
  if (!before || !after || before === after || !input) return;
  const a = bodies(prior),
    b = bodies(current);
  const changes = [...new Set([...a.keys(), ...b.keys()])].filter((n) => a.get(n) !== b.get(n));
  if (targets.length) {
    const to = targets[0]!,
      from = changes.find((n) => n !== to);
    if (targets.length !== 1 || changes.length !== 2 || from === undefined || a.has(to) || b.has(from))
      return;
    const subject = a.get(from);
    if (!subject || b.get(to) !== subject) return;
    const [occupies, projects, outlined] = situation(input, subject, from, to);
    const rule = generalizeProof(
      {
        start: { atom: occupies!, source: before, time: 0, parents: [] },
        path: { atom: projects!, source: before, time: 0, parents: [] },
        hint: { atom: outlined!, source: before, time: 0, parents: [] },
        trial: { atom: ['try', input, subject, 'site/' + to], time: 1, parents: ['start', 'path', 'hint'] },
      },
      'trial',
    );
    return { input, subject, from, to, before, after, rule };
  }
  if (!memory || memory.replacement || a.get(memory.to) !== memory.subject) return;
  if (!changes.includes(memory.to)) return memory;
  const other = changes.find((n) => n !== memory.to);
  const subject = b.get(memory.to);
  if (
    changes.length !== 2 ||
    other === undefined ||
    !subject ||
    subject !== a.get(other) ||
    b.get(other) !== memory.subject ||
    (subject === 'load') === (memory.subject === 'load') ||
    !proofs.length ||
    proofs.some((t) => !t)
  )
    return;
  return { ...memory, replacement: { before, after, subject, proofs: [...proofs] } };
}

export function reuseProjection(memory: ProjectionMemory, step: RelayStep, source: string) {
  const swap = memory.replacement;
  if (
    !source ||
    !swap ||
    swap.after !== source ||
    !swap.before ||
    !memory.before ||
    !memory.after ||
    memory.before === memory.after ||
    swap.before === swap.after ||
    memory.after === swap.after ||
    !swap.proofs.length ||
    swap.proofs.some((t) => !t) ||
    step.action !== memory.input ||
    step.projected.length !== 1 ||
    step.projected[0] !== memory.from
  )
    return;
  const prior = bodies(step.before),
    next = bodies(step.after);
  if (
    prior.get(memory.to) !== swap.subject ||
    prior.has(memory.from) ||
    next.has(memory.to) ||
    next.get(memory.from) !== swap.subject
  )
    return;
  if (memory.rule.needs.some((leaf) => leaf.source !== memory.before)) return;
  const facts = situation(step.action, swap.subject, memory.to, memory.from).map((atom) => ({
    atom,
    source,
    time: 0,
    truth: true,
  }));
  const result = transferProof(memory.rule, facts, 0);
  const answer = result.answers[0];
  if (
    result.status !== 'supported' ||
    JSON.stringify(answer?.atom) !== JSON.stringify(['try', step.action, swap.subject, 'site/' + memory.from])
  )
    return;
  const slot = 'site/' + memory.to;
  const refs = [...new Set([memory.before, memory.after, swap.before, swap.after, ...swap.proofs])];
  for (const ref of refs) {
    const fact =
      ref === memory.before
        ? 'outline/' + memory.to
        : ref === memory.after
          ? 'projected/' + memory.to
          : ref === swap.after
            ? 'replaced/' + memory.to
            : ref === swap.before
              ? 'occupied/' + memory.to
              : 'exchange/' + swap.subject;
    if (!expectationFor('C24', source, ['origine', fact, ref], ['utilisation', step.action, fact])) return;
  }
  if (
    !expectationFor(
      'C20',
      source,
      ['forme', memory.subject, memory.subject === 'load' ? 'load' : 'actor'],
      ['forme', swap.subject, swap.subject === 'load' ? 'load' : 'actor'],
      ['interface', memory.subject, slot],
      ['interface', swap.subject, slot],
    )
  )
    return;
  return refs;
}

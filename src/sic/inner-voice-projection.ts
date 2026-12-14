import { learnRole, transferRole } from './inner-voice-role-transfer.ts';
import type { Schema } from './inner-voice-proof-transfer.ts';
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
    const rule = learnRole(
      before,
      { input, subject, site: 'site/' + to },
      situation(input, subject, from, to),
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
  const port = 'site/' + memory.to;
  const atPort = (subject: string) => ({ subject, shape: subject === 'load' ? 'load' : 'actor', port });
  return transferRole(
    { ...memory, appearance: atPort(memory.subject) },
    {
      source,
      input: step.action,
      site: 'site/' + memory.from,
      appearance: atPort(swap.subject),
      relations: situation(step.action, swap.subject, memory.to, memory.from),
    },
    [
      { fact: 'occupied/' + port, ref: swap.before },
      { fact: 'replaced/' + port, ref: swap.after },
      ...swap.proofs.map((ref) => ({ fact: 'exchange/' + swap.subject, ref })),
    ],
  );
}

import { createdAccess, useCreatedAccess, type CreatedAccess } from './inner-voice-created-access.ts';
import { assessHandover } from './inner-voice-handover.ts';
import type { supportPriority } from './replacement-use.ts';

type Move = { extent: number; source_support_index: number; destination_support_index: number };
type Stacks = readonly (readonly number[])[];
type Priority = NonNullable<ReturnType<typeof supportPriority>>;
const unique = (stacks: Stacks, piece: number) => stacks.flat().filter((x) => x === piece).length === 1;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// The ordering hypothesis is weaker than a plan. Bind the exact port
// only if the first two transfers in the witness actually use that port.
export function planReplacement(
  source: string,
  epoch: number,
  stacks: Stacks,
  target: number,
  priority: Priority | undefined,
  [move, next]: readonly Move[],
) {
  if (!priority || !move || !next) return;
  const { proof, keepFree, holder, destination } = priority;
  const stack = stacks[target];
  if (
    !stack?.length ||
    source !== proof.source ||
    !source ||
    priority.source !== target ||
    move.source_support_index !== target ||
    move.destination_support_index !== destination ||
    move.extent !== stack.at(-1) ||
    next.source_support_index !== keepFree ||
    next.destination_support_index !== target ||
    next.extent !== holder ||
    !unique(stacks, holder) ||
    !unique(stacks, move.extent) ||
    move.extent === holder ||
    stacks[keepFree]?.at(-1) !== holder ||
    stacks[destination]?.at(-1) !== priority.load ||
    proof.contact !== 'support/' + target + '/' + (stack.length - 1) ||
    proof.occupant !== 'piece/' + target + '/' + (stack.length - 1) ||
    proof.keep !== 'piece/' + keepFree + '/' + (stacks[keepFree]!.length - 1) ||
    !proof.replacements.some(
      ({ question: q }) =>
        q.source === source &&
        q.id === 'C19' &&
        q.probe[1] === proof.occupant &&
        q.probe[2] === proof.keep &&
        q.probe[3] === proof.contact,
    )
  )
    return;
  return {
    epoch,
    source,
    target,
    contact: proof.contact,
    occupant: proof.occupant,
    substitute: proof.keep,
    base: stack.slice(0, -1),
    outgoing: move.extent,
    incoming: holder,
    keepFree,
    destination,
    load: priority.load,
  };
}
export type Replacement = NonNullable<ReturnType<typeof planReplacement>>;
export type Vacancy = { plan: Replacement; access: CreatedAccess; selection: string };
function vacant(p: Replacement, stacks: Stacks, target: number) {
  return (
    target === p.target &&
    same(stacks[target], p.base) &&
    stacks[p.keepFree]?.at(-1) === p.incoming &&
    stacks[p.destination]?.at(-1) === p.outgoing &&
    stacks[p.destination]?.at(-2) === p.load &&
    unique(stacks, p.incoming) &&
    unique(stacks, p.outgoing)
  );
}

// Invoked on a verified deposit. A successful selection alone cannot open it.
export function releasedPlace(
  plan: Replacement,
  epoch: number,
  selection: string,
  after: string,
  producer: string,
  stacks: Stacks,
  target: number,
): Vacancy | undefined {
  if (
    !selection ||
    selection === plan.source ||
    selection === after ||
    epoch !== plan.epoch ||
    !vacant(plan, stacks, target)
  )
    return;
  const access = createdAccess(plan.source, after, producer, [], [plan.contact]);
  if (access) return { plan, access, selection };
}

export function receiveAt(
  open: Vacancy | undefined,
  epoch: number,
  source: string,
  stacks: Stacks,
  target: number,
  move: Move,
  input: string,
) {
  if (!open) return;
  const { plan, access } = open;
  if (
    plan.epoch !== epoch ||
    plan.source !== access.before ||
    plan.contact !== access.role ||
    !vacant(plan, stacks, target) ||
    move.extent !== plan.incoming ||
    move.source_support_index !== plan.keepFree ||
    move.destination_support_index !== target
  )
    return;
  const use = useCreatedAccess(access, source, [plan.contact], input);
  if (use) return { open, use };
}
export type Reception = NonNullable<ReturnType<typeof receiveAt>>;

// The intermediate empty place is observed, not inferred from the route.
// Selections are deliberately missing readings of occupancy. An alien
// base or a non-unique width leaves identity unresolved.
export function observedReplacement(
  receipt: Reception,
  epoch: number,
  selection: string,
  after: string,
  scene?: { configuration: Stacks; target: number },
) {
  const {
    open: { plan: p, selection: first, access },
  } = receipt;
  const observations = [p.source, first, access.after, selection, after];
  if (epoch !== p.epoch || observations.some((r) => !r) || new Set(observations).size !== observations.length)
    return;
  const stack = scene?.configuration[p.target];
  const comparable =
    scene && scene.target === p.target && stack && same(stack.slice(0, p.base.length), p.base);
  const occupied = comparable ? stack!.length > p.base.length : null;
  const replaced =
    comparable && unique(scene!.configuration, p.incoming) ? stack![p.base.length] === p.incoming : null;
  const proof = assessHandover({
    before: p.source,
    after,
    contact: p.contact,
    occupant: p.occupant,
    substitute: p.substitute,
    replaced,
    outputs: [{ id: p.contact, initial: true, during: [null, false, null], final: occupied }],
  });
  if (!proof) return;
  return {
    kind: 'sic_contact_replacement',
    observations,
    contact: p.contact,
    outgoing: p.outgoing,
    incoming: p.incoming,
    use: receipt.use,
    replaced: proof.replaced,
    preserved: proof.preserved,
    continuity: proof.continuity,
    occupancy: proof.labels[0]!.trace,
    vacancy: access.after,
  };
}

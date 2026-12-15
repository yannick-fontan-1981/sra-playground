import { compareReserves, reserveFor, type Obligation, type Reserve } from './inner-voice-reserves.ts';
import { assessCompensation, type projectCompensation } from './resource-questions.ts';
type Encounter = {
  room: number;
  phase: string;
  quota: number | null;
  queue: readonly number[];
  enemy: readonly number[];
};
type Move = {
  kind: 'assign' | 'engage';
  type: number | null;
  expected_context: Encounter;
  projected_context: Encounter | null;
};
type Route = { steps: readonly Move[]; cost: number; survivors: number };
const same = (a: Encounter, b: Encounter) =>
  a.room === b.room &&
  a.phase === b.phase &&
  a.quota === b.quota &&
  JSON.stringify(a.queue) === JSON.stringify(b.queue) &&
  JSON.stringify(a.enemy) === JSON.stringify(b.enemy);

// A grant becomes available only after the previous encounter. An unseen
// counter outside the allocation phase is not an observed zero.
export function queueReserve(
  source: string,
  current: Encounter,
  budget: number,
  plan: Route,
  transfer?: ReturnType<typeof projectCompensation>,
) {
  if (!plan.steps.length || plan.steps.length !== plan.cost) return;
  const schedule: Obligation[] = [];
  let prior: Encounter | null = current;
  for (const [i, step] of plan.steps.entries()) {
    const before = step.expected_context,
      after = step.projected_context;
    if (!prior || !same(prior, before)) return;
    if (step.kind === 'assign') {
      if (
        before.phase !== 'RECRUIT' ||
        !before.quota ||
        !after ||
        step.type === null ||
        JSON.stringify(after.queue) !== JSON.stringify([...before.queue, step.type]) ||
        (before.quota === 1
          ? after.phase !== 'COMBAT' || after.quota !== null
          : after.phase !== 'RECRUIT' || after.quota !== before.quota - 1)
      )
        return;
      if (
        !i &&
        (!transfer ||
          transfer.source !== source ||
          transfer.stock !== 'quota' ||
          transfer.used !== 'queue' ||
          assessCompensation(transfer, [before.quota - 1, after.queue.length]) !== 'confirmed')
      )
        return;
      schedule.push({ name: 'assign', take: { commands: 1, quota: 1 }, give: { queue: 1 } });
    } else {
      if (
        before.phase !== 'COMBAT' ||
        before.quota !== null ||
        (after && (after.phase !== 'RECRUIT' || after.quota === null || after.quota < 1))
      )
        return;
      const remain = after?.queue.length ?? plan.survivors;
      schedule.push({
        name: 'engage',
        take: { commands: 1, queue: before.queue.length - remain },
        give: { quota: after?.quota ?? 0 },
        keep: { queue: 1 },
      });
    }
    prior = after;
  }
  if (prior !== null) return;
  return reserveFor(
    source,
    { commands: budget, queue: current.queue.length, quota: current.phase === 'COMBAT' ? 0 : current.quota },
    schedule,
  );
}

export function rankQueueReserves<T extends Route>(
  source: string,
  current: Encounter,
  budget: number,
  plans: readonly T[],
  transfer?: ReturnType<typeof projectCompensation>,
) {
  const routes: { route: T; reserve: Reserve }[] = [];
  for (const route of plans) {
    const reserve = queueReserve(source, current, budget, route, transfer);
    if (!reserve) return;
    routes.push({ route, reserve });
  }
  return compareReserves(routes, ['commands', 'queue']);
}

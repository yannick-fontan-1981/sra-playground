import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Coherence } from './coherence-library.ts';
import { expectationFor } from './expected-coherences.ts';
import { accessConditions, type AccessCut } from './inner-voice-access-conditions.ts';
import { review } from './inner-voice-common.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { cooperativeSuffix } from './inner-voice-viability.ts';
import { minimumAssignment } from './minimum-assignment.ts';
import {
  relaySingleSteps,
  relayGateClosed,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';

type Effect = { site: number; cells: number[]; kind: 'hold' | 'deposit' };
type Question = NonNullable<ReturnType<typeof expectationFor>>;
type Branch = {
  tasks: Effect[];
  without: AccessCut['without'];
  assignments: number[][];
  questions: Question[];
};
type Mark = { input: number; output: number };
export type AccessEvidence = {
  source: string;
  deposit?: string;
  gate?: string;
  marks: Readonly<Record<number, Mark>>;
};
export type Requirements = { source: string; visited: number; branches: Branch[] };

export const distance = (x: number, y: number) =>
  Math.abs((x % 64) - (y % 64)) + Math.abs((x >> 6) - (y >> 6));
const axes = [-1, 1, -64, 64];

export function positiveControl(source: string, site: number, cell: number, mark: Mark) {
  const control = 'contact/' + site,
    output = 'door/' + cell;
  const link = expectationFor(
    'C08',
    source,
    ['commande', control],
    ['variable', output],
    ['marque', control, String(mark.input)],
    ['marque', output, String(mark.output)],
  );
  const opens =
    link &&
    expectationFor('C26', source, ['bloqué', output], ['commande', control], ['indiceLien', control, output]);
  if (!link || !opens) return;

  return [link, opens] as const;
}

export function accessibleCells(
  origin: number,
  floor: ReadonlySet<number>,
  gates: ReadonlySet<number>,
  supports: readonly number[],
  byCell: ReadonlyMap<number, number> = new Map(),
  active: ReadonlySet<number> = new Set(),
) {
  const reached = new Set([origin]),
    frontier = new Set<number>();
  for (const here of reached)
    for (const axis of axes) {
      const next = here + axis;
      if (reached.has(next) || distance(here, next) !== 1) continue;
      const effect = byCell.get(next);
      if (effect !== undefined && !active.has(effect)) frontier.add(effect);
      else if (effect !== undefined || supports.includes(next) || (floor.has(next) && !gates.has(next)))
        reached.add(next);
    }
  return { reached, frontier };
}

export async function relaySuffix(
  m: RelayModel,
  s: RelayState,
  remaining: number,
  constraints: {
    rank: (z: RelayState, active: number) => number;
    goal?: (z: RelayState) => boolean;
    permits?: (step: RelayStep) => boolean;
    nodes: number;
    width: number;
  },
  host?: NativeExecution,
) {
  if (m.activeActor === undefined || s.actors[m.activeActor] === undefined || remaining < 1) return;
  const { rank, goal, permits, nodes, width } = constraints;
  return cooperativeSuffix<{ z: RelayState; i: number }, RelayStep>(
    { z: s, i: m.activeActor },
    {
      key: ({ z, i }) =>
        JSON.stringify([z.actors, z.reflectors, z.loads, z.supports, z.subjects, z.seated, i]),
      goal: ({ z }) => (goal ? goal(z) : m.goals.every((g) => z.actors.includes(g))),
      rank: ({ z, i }) => rank(z, i),
      expand: function* ({ z, i }) {
        for (const step of relaySingleSteps(m, z))
          if (!permits || permits(step))
            yield {
              after: { z: step.after, i: step.actor },
              cost: 1 + Number(i !== step.actor),
              command: step,
            };
      },
    },
    { gestures: remaining, nodes, width },
    host,
  );
}

export function conservedStock(s: RelayState, obs: Pick<AccessEvidence, 'source' | 'deposit'>) {
  const { source } = obs;
  const stock =
    obs.deposit &&
    expectationFor(
      'C04',
      source,
      ['mesuré', 'stock', 'charges+appuis', String(s.loads.length + s.supports.length)],
      ['transformation', 'déposer', 'stock'],
    );
  return stock;
}

// Under the current hypothesis, a positive contact and a support are both
// ways to make an inaccessible cell traversable. The identity of each load
// remains a choice. Topological sufficiency alone never releases a ticket.
export function relayRequirements(
  m: RelayModel,
  s: RelayState,
  obs: AccessEvidence,
): Requirements | undefined {
  const { source, marks } = obs;
  if (
    !source ||
    !s.loads.length ||
    !s.actors.length ||
    !m.goals.length ||
    !s.actors.every((c) => m.floor.has(c))
  )
    return;
  const gates = new Set(m.gates.map((g) => g.cell)),
    byCell = new Map<number, number>();
  const effects = new Map<number, Effect>(),
    evidence = new Map<number, Question[]>();
  for (const g of m.gates) {
    const site = g.control ?? m.plate,
      mark = marks[g.cell];
    if (
      !obs.gate ||
      g.opensWhen ||
      site === null ||
      g.closedWhenPressed ||
      !mark ||
      !m.floor.has(site) ||
      !relayGateClosed(g, s, m.plate)
    )
      return;
    const pair = positiveControl(source, site, g.cell, mark);
    if (!pair || byCell.has(g.cell)) return;
    const [link, opens] = pair;
    const task = effects.get(site) ?? ({ site, cells: [], kind: 'hold' } as Effect);
    task.cells.push(g.cell);
    effects.set(site, task);
    byCell.set(g.cell, site);
    evidence.set(site, [...(evidence.get(site) ?? []), link, opens]);
  }
  const stock = conservedStock(s, obs);
  if (stock)
    for (const site of m.water) {
      if (s.supports.includes(site)) continue;
      if (m.floor.has(site) || byCell.has(site) || effects.has(site)) return;
      effects.set(site, { site, cells: [site], kind: 'deposit' });
      byCell.set(site, site);
      evidence.set(site, [stock]);
    }
  const explore = (active: ReadonlySet<number>) =>
    accessibleCells(s.actors[0]!, m.floor, gates, s.supports, byCell, active);
  const origin = explore(new Set()).reached;
  if (!s.actors.every((a) => origin.has(a))) return;
  const cuts = accessConditions(m.goals, explore, { effects: s.loads.length, nodes: 8192 });
  if (cuts.status !== 'examined') return;
  const branches: Branch[] = [];
  for (const cut of cuts.plans) {
    const tasks = cut.effects.map((i) => effects.get(i)!);
    const questions = new Set<Question>();
    const ask = (id: Coherence, ...facts: string[][]) => {
      const q = expectationFor(id, source, ...facts);
      if (!q) return false;
      questions.add(q);
      return true;
    };
    const result = (t: Effect) => 'access/' + t.cells.join(',');
    const place = (t: Effect) => t.kind + '/' + t.site;
    let complete = true;
    for (const [i, t] of tasks.entries()) {
      for (const q of evidence.get(t.site)!) questions.add(q);
      complete &&= ask(
        'C28',
        ['requiert', 'cross', result(t)],
        ['manque', result(t)],
        ['produit', place(t), result(t)],
      );
      for (const other of tasks.slice(0, i)) {
        complete &&= ask(
          'C07',
          ['partie', 'cross', result(t)],
          ['partie', 'cross', result(other)],
          ['offre', place(t), result(t)],
          ['offre', place(other), result(other)],
        );
        complete &&= ask(
          'C06',
          ['vise', place(t), 'stock'],
          ['vise', place(other), 'stock'],
          ['ressourceDélimitée', 'stock'],
        );
      }
    }
    if (!complete) continue;
    const joint = jointAssignments(
      tasks.map(() => s.loads),
      [],
      [{ id: 'distinct', holds: (positions) => new Set(positions).size === positions.length }],
      2048,
    );
    if (joint.status !== 'supported') continue;
    branches.push({
      tasks,
      questions: [...questions],
      without: cut.without,
      assignments: joint.possible.map((p) => p.values),
    });
  }
  if (branches.length) return { source, visited: cuts.visited, branches };
}

// Reflection offers a possible shortcut to a contact. Its geometry is only
// used for ordering. Occlusion and the motion itself are checked by the
// ordinary transition model on each projected position.
export function costs(m: RelayModel, s: RelayState, site: number, reflected = false) {
  const entries: number[] = [];
  if (reflected)
    for (const [i, pivot] of s.reflectors.entries()) {
      const arms = m.arms[i];
      if (arms?.length !== 2) continue;
      for (const arm of arms) {
        const span = (site - pivot) / arm;
        if (!Number.isInteger(span) || span <= 0 || distance(site, pivot) !== span) continue;
        const exit = arms.find((a) => a !== arm);
        if (!exit) continue;
        const entrance = pivot + span * exit;
        if (m.floor.has(entrance) && distance(entrance, pivot) === span) entries.push(entrance);
      }
    }
  const map = new Map<number, number>();
  for (const cell of [...m.floor, ...m.water, ...s.supports]) {
    let cost = distance(cell, site);
    for (const entry of entries) cost = Math.min(cost, 1 + distance(cell, entry));
    map.set(cell, cost);
  }
  return map;
}
const done = (t: Effect, z: RelayState) =>
  t.kind === 'hold' ? z.loads.includes(t.site) : z.supports.includes(t.site);

function ordering(m: RelayModel, s: RelayState, requirements: Requirements) {
  const destinations = m.goals.map((g) => costs(m, s, g));
  const branches = requirements.branches.map((b) => ({
    tasks: b.tasks.map((t) => ({ ...t, dist: costs(m, s, t.site, t.kind === 'hold') })),
    slots: b.assignments.map((row) => row.map((cell) => s.loads.indexOf(cell))),
  }));
  const pushers = m.capacity.flatMap((value, i) => (value > 0 ? [i] : []));
  return (z: RelayState) => {
    const end = minimumAssignment(z.actors, destinations);
    let rank = Infinity;
    for (const { tasks, slots } of branches) {
      const missing = tasks.filter((t) => !done(t, z));
      if (!missing.length) return end;
      const free = z.loads.filter((p) => !tasks.some((t) => t.kind === 'hold' && t.site === p));
      if (free.length < missing.length) continue;
      let work = Infinity;
      if (missing.length === tasks.length && free.length === s.loads.length) {
        for (const match of slots) {
          let cost = 0,
            approach = Infinity;
          for (const [i, j] of match.entries()) {
            const load = free[j]!;
            cost += tasks[i]!.dist.get(load) ?? Infinity;
            for (const a of pushers) approach = Math.min(approach, distance(z.actors[a]!, load));
          }
          work = Math.min(work, cost * z.actors.length + approach);
        }
      } else {
        // A consumed load is no longer identifiable. Reassign the remaining
        // interchangeable resources, keeping occupied contacts reserved.
        let approach = Infinity;
        for (const load of free)
          for (const a of pushers) approach = Math.min(approach, distance(z.actors[a]!, load));
        work =
          minimumAssignment(
            free,
            missing.map((t) => t.dist),
          ) *
            z.actors.length +
          approach;
      }
      rank = Math.min(rank, work + end / axes.length + (missing.length * end) / z.actors.length);
    }
    return rank;
  };
}

export async function solveRequirements(
  m: RelayModel,
  s: RelayState,
  obs: AccessEvidence,
  remaining: number,
  host?: NativeExecution,
) {
  if (m.activeActor === undefined || s.actors[m.activeActor] === undefined || remaining < 1) return;
  const requirements = relayRequirements(m, s, obs);
  if (!requirements) return;
  const rank = ordering(m, s, requirements);
  const result = await relaySuffix(m, s, remaining, { rank, nodes: 50000, width: 192 }, host);
  if (result?.status !== 'witness' || !result.path.length) return;
  const route = result.path.map((t) => t.command);
  // Only a joint witness in the model can support a prediction. None of
  // these checks are observations of what will happen on the board.
  const branch = requirements.branches.find((b) =>
    route.some((step) => b.tasks.every((t) => done(t, step.after))),
  );
  if (!branch) return;
  const claims = branch.tasks.map((t) => ({
    id: t.kind + '/' + t.site,
    needs: [t.kind],
    tested: false,
    witness: null,
  }));
  const projected = review({
    premises: { hold: !!obs.gate, deposit: !!obs.deposit, joint: branch.assignments.length > 0 },
    claims: [
      ...claims,
      {
        id: 'projected-path',
        needs: ['joint', ...branch.tasks.map((t) => t.kind)],
        tested: true,
        witness: route.every(
          (step) =>
            step.after.loads.length + step.after.supports.length === s.loads.length + s.supports.length,
        ),
      },
    ],
    goal: 'projected-path',
    boundary: true,
    handled: false,
  });
  if (projected.verdicts['projected-path'] !== 'confirmed') return;
  const rules = [...new Set(branch.questions.map((q) => q.id as Coherence))];
  return {
    route,
    reason: {
      source: obs.source,
      visited: requirements.visited,
      alternatives: requirements.branches.length,
      branch,
      rules,
      projected: projected.verdicts,
      expanded: result.expanded,
      gestures: result.cost,
    },
  };
}

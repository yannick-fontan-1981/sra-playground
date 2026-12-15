import type { HandoverWatch } from './observed-handover.ts';
import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Coherence } from './coherence-library.ts';
import { expectationFor } from './expected-coherences.ts';
import { explainHandover, handoverObserved } from './inner-voice-passage.ts';
import { accessConditions } from './inner-voice-access-conditions.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import {
  assessMaintenance,
  chooseContinuation,
  verifyRelease,
  type Continuation,
  type MaintenanceAssessment,
  type ReleaseReading,
} from './inner-voice-maintenance.ts';
import { minimumAssignment } from './minimum-assignment.ts';
import {
  projectRelayReflection,
  relayControlOccupied,
  relayGateClosed,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';
import {
  accessibleCells,
  costs,
  distance,
  positiveControl,
  relaySuffix,
  type AccessEvidence,
} from './relay-requirements.ts';

type Control = { site: number; mark: number };
type Use = {
  control: number;
  holder: number;
  receiver: number;
  secured: number;
  outstanding: number;
  pivot: number;
  reflector: number;
  substitute: number;
  trial: Control;
  boundary: number;
  bridge: number;
  releasedAt: number;
};
type Reading = { ref: string; result: boolean | null };
type Contact = { ref: string; result: 'support' | 'inert' | 'unexplained' };
export type Maintenance = {
  source: string;
  use: Use;
  rules: Coherence[];
  expanded: number;
  alternatives: number;
  motion: Pick<
    RelayModel,
    'controls' | 'trigger' | 'capacity' | 'nearestReflection' | 'allowIntermediatePeerPush'
  > & { exchanges: (NonNullable<NonNullable<RelayModel['exchanges']>[number]> | null)[] };
  opening?: string;
  handover?: Reading;
  watch?: HandoverWatch;
  contact?: Contact;
  reading?: ReleaseReading;
  decision?: MaintenanceAssessment;
  release?: ReturnType<typeof verifyRelease>;
  selected?: 'keep' | 'release';
  comparisons?: { keep: boolean; status: string; cost?: number; expanded: number }[];
};

const axes = [-1, 1, -64, 64];
const access = (m: RelayModel, n: number, blocked: Set<number>, supports: number[] = []) =>
  accessibleCells(n, m.floor, blocked, supports).reached;

// The arms permit a bent exchange at unequal distances. Reusing the new
// occupant by reflection has a different range: the image is equidistant.
// Both are hypotheses until the corresponding moves return.
function* alignments(m: RelayModel, s: RelayState, area: ReadonlySet<number>, contact: number, load: number) {
  for (const [reflector, arms] of m.arms.entries()) {
    if (arms.length !== 2) continue;
    for (const pivot of area)
      for (const arm of arms) {
        const other = arms.find((v) => v !== arm),
          span = distance(contact, pivot),
          range = distance(load, pivot);
        if (!other || !span || !range || pivot + span * arm !== contact || pivot + range * other !== load)
          continue;
        const releasedAt = pivot + span * other;
        if (!m.water.has(releasedAt) || s.supports.includes(releasedAt)) continue;
        const clear = (d: number, k: number) => {
          for (let i = 1; i <= k; i++) {
            const cell = pivot + i * d;
            if (distance(pivot, cell) !== i || (!m.floor.has(cell) && !m.water.has(cell))) return false;
          }
          return true;
        };
        if (clear(arm, span) && clear(other, Math.max(span, range))) yield { pivot, reflector, releasedAt };
      }
  }
}

// A contact without a visible output is worth testing if an isolated
// frontier could connect a remaining goal. No hidden mechanism is inserted.
export function maintenanceOptions(m: RelayModel, s: RelayState, obs: AccessEvidence, unknown: Control[]) {
  const control = m.plate;
  if (
    control === null ||
    !obs.gate ||
    !obs.deposit ||
    !obs.source ||
    !unknown.length ||
    !m.gates.length ||
    s.actors.length !== 2 ||
    m.goals.length !== s.actors.length ||
    !s.loads.length ||
    s.reflectors.length !== m.arms.length
  )
    return [];
  for (const g of m.gates) {
    const mark = obs.marks[g.cell];
    if (
      !mark ||
      g.control !== control ||
      g.closedWhenPressed ||
      g.opensWhen ||
      !relayGateClosed(g, s, control) ||
      !positiveControl(obs.source, control, g.cell, mark)
    )
      return [];
  }
  if (
    !expectationFor(
      'C04',
      obs.source,
      ['mesuré', 'stock', 'charges+appuis', String(s.loads.length + s.supports.length)],
      ['transformation', 'déposer', 'stock'],
    )
  )
    return [];
  const closed = new Set(m.gates.map((g) => g.cell));
  const base = access(m, s.actors[0]!, closed, s.supports),
    opened = access(m, s.actors[0]!, new Set(), s.supports);
  if (!s.actors.every((a) => base.has(a))) return [];
  const secured = m.goals.find((g) => !base.has(g) && opened.has(g));
  const outstanding = m.goals.find((g) => !opened.has(g));
  if (secured === undefined || outstanding === undefined) return [];
  const transposers = s.actors.flatMap((_, i) =>
    m.exchanges?.[i]?.bent && m.exchanges[i]?.cargo ? [i] : [],
  );
  const candidates: Use[] = [];
  for (const trial of unknown) {
    if (
      !m.floor.has(trial.site) ||
      opened.has(trial.site) ||
      unknown.some((c) => c !== trial && c.mark === trial.mark)
    )
      continue;
    const island = access(m, trial.site, closed, s.supports);
    if (island.has(outstanding)) continue;
    const joint = jointAssignments(
      [
        transposers,
        s.actors.map((_, i) => i),
        s.loads.filter((n) => island.has(n)),
        s.loads.filter((n) => !opened.has(n)),
      ],
      [],
      [
        { id: 'distinct-actors', holds: ([a, b]) => a !== b },
        { id: 'distinct-material', holds: (q) => q[2] !== q[3] },
      ],
      2048,
    );
    if (joint.status !== 'supported') continue;
    for (const option of joint.possible) {
      const [holder, receiver, substitute, boundary] = option.values as [number, number, number, number];
      for (const alignment of alignments(m, s, opened, control, substitute)) {
        const { releasedAt } = alignment;
        for (const axis of axes) {
          const bridge = boundary + axis;
          if (
            !m.water.has(bridge) ||
            distance(boundary, bridge) !== 1 ||
            bridge === releasedAt ||
            s.supports.includes(bridge)
          )
            continue;
          const openings = new Map([
            [releasedAt, releasedAt],
            [bridge, bridge],
          ]);
          const cuts = accessConditions(
            [outstanding],
            (active) => accessibleCells(trial.site, m.floor, closed, s.supports, openings, active),
            { effects: openings.size, nodes: 8 },
          );
          if (cuts.status !== 'examined' || !cuts.plans.some((p) => p.effects.length === openings.size))
            continue;
          const test = 'press/' + trial.site;
          if (
            !expectationFor(
              'C13',
              obs.source,
              ['prévoit', 'inert', test, 'load/' + boundary],
              ['prévoit', 'motion', test, 'support/' + bridge],
              ['disponible', test],
            )
          )
            continue;
          candidates.push({
            control,
            holder,
            receiver,
            substitute,
            boundary,
            trial,
            secured,
            outstanding,
            bridge,
            ...alignment,
          });
        }
      }
    }
  }
  return candidates;
}

// The prefix ends on the first discriminating contact. No disposition of
// hidden cells or reward is assumed by this projection.
export async function prepareMaintenance(
  m: RelayModel,
  s: RelayState,
  obs: AccessEvidence,
  unknown: Control[],
  remaining: number,
  host?: NativeExecution,
) {
  const candidates = maintenanceOptions(m, s, obs, unknown);
  // Several incompatible forecasts for the same marked contact require a
  // different experiment. Do not resolve the ambiguity by iteration order.
  if (candidates.length !== 1) return;
  const use = candidates[0]!;
  const { holder, receiver, secured, control, pivot, trial, reflector, substitute, boundary } = use;
  const goal = (q: RelayState) =>
    q.actors[receiver] === secured &&
    q.actors[holder] === trial.site &&
    q.loads.includes(control) &&
    q.reflectors[reflector] === pivot;
  const projection = await relaySuffix(
    m,
    s,
    remaining,
    {
      nodes: 32000,
      width: 160,
      goal,
      rank(q) {
        const holding = relayControlOccupied(q, control);
        const next = q.loads.includes(control)
          ? distance(q.actors[holder]!, trial.site)
          : distance(q.actors[holder]!, control) + 1;
        const access = holding
          ? distance(q.actors[receiver]!, secured)
          : distance(q.actors[receiver]!, control) + distance(control, secured);
        return axes.length * distance(q.reflectors[reflector]!, pivot) + q.actors.length * next + access;
      },
      permits({ after: q }) {
        return (
          q.loads.includes(boundary) &&
          (q.loads.includes(substitute) || q.loads.includes(control)) &&
          (!relayControlOccupied(q, trial.site) || goal(q))
        );
      },
    },
    host,
  );
  if (projection?.status !== 'witness') return;
  const route = projection.path.map((t) => t.command);
  const replacements = route.filter((step) =>
    explainHandover(obs.source, [control], step)?.some((t) => t.actor === holder && t.from === substitute),
  );
  if (
    replacements.length !== 1 ||
    !m.gates.every((g) => !relayGateClosed(g, replacements[0]!.after, control))
  )
    return;
  const { controls, trigger, capacity, exchanges, nearestReflection, allowIntermediatePeerPush } = m;
  const reason: Maintenance = {
    source: obs.source,
    use,
    expanded: projection.expanded,
    alternatives: candidates.length,
    motion: {
      controls,
      trigger,
      capacity,
      exchanges: (exchanges ?? []).map((role) => role ?? null),
      nearestReflection: !!nearestReflection,
      allowIntermediatePeerPush: !!allowIntermediatePeerPush,
    },
    rules: ['C08', 'C26', 'C04', 'C19', 'C13'],
  };
  return { reason, route };
}

export function testingContact(use: Use, t: RelayStep) {
  return t.before.actors[use.holder] !== use.trial.site && t.after.actors[use.holder] === use.trial.site;
}

// Only the nominated load and the new support can change outside the
// ordinary transition. An unexplained change suspends the whole local plan.
export function contactResult(
  use: Use,
  step: RelayStep,
  actual: RelayState,
  gate: { open: boolean; accent: number } | null | undefined,
): Contact['result'] {
  if (
    !testingContact(use, step) ||
    !step.before.loads.includes(use.boundary) ||
    !step.after.loads.includes(use.boundary) ||
    step.after.supports.includes(use.bridge)
  )
    return 'unexplained';
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((n, i) => n === b[i]);
  const { after } = step;
  if (
    !same(actual.actors, after.actors) ||
    !same(actual.reflectors, after.reflectors) ||
    !same(actual.subjects ?? [], after.subjects ?? []) ||
    !actual.loads.includes(use.control)
  )
    return 'unexplained';
  const setEqual = (a: number[], b: number[]) => same([...a].sort(), [...b].sort());
  if (!gate && setEqual(actual.loads, after.loads) && setEqual(actual.supports, after.supports))
    return 'inert';
  if (
    gate &&
    !gate.open &&
    gate.accent === use.trial.mark &&
    setEqual(
      actual.loads,
      after.loads.filter((n) => n !== use.boundary),
    ) &&
    setEqual(actual.supports, [...after.supports, use.bridge])
  )
    return 'support';
  return 'unexplained';
}

// Feedback is read only after the public action. The same evidence cannot
// both introduce the dependence and verify a change of occupant.
type GateView = { open: boolean; accent: number };
export function recordMaintenance(
  proof: Maintenance,
  step: RelayStep,
  pose: RelayState | undefined,
  before: string,
  after: string,
  outputs: readonly (GateView | null | undefined)[],
  revealed?: GateView | null,
) {
  if (!before || !after || before === after) return;
  const { use } = proof,
    { control, holder, substitute } = use;
  const open =
    outputs.length && outputs.every((g) => g?.open === true)
      ? true
      : outputs.some((g) => g?.open === false)
        ? false
        : null;
  if (
    !relayControlOccupied(step.before, control) &&
    pose &&
    relayControlOccupied(pose, control) &&
    open === true
  )
    proof.opening = after;
  if (step.before.actors[holder] === control && step.after.loads.includes(control)) {
    const changes = explainHandover(before, [control], step);
    const valid = changes?.length === 1 && changes[0]!.actor === holder && changes[0]!.from === substitute;
    proof.handover = {
      ref: after,
      result: !pose || !valid ? null : handoverObserved(changes, pose) ? open : false,
    };
  }
  if (testingContact(use, step)) {
    proof.contact = { ref: after, result: pose ? contactResult(use, step, pose, revealed) : 'unexplained' };
  }
  if (
    proof.decision &&
    !proof.release &&
    step.before.loads.includes(control) &&
    !step.after.loads.includes(control)
  ) {
    const closed =
      outputs.length && outputs.every((g) => g?.open === false)
        ? true
        : outputs.some((g) => g?.open === true)
          ? false
          : null;
    proof.release = verifyRelease(
      proof.decision,
      after,
      pose ? pose.actors[use.receiver] === use.secured : null,
      !pose ? null : !pose.supports.includes(use.releasedAt) || pose.loads.includes(control) ? false : closed,
    );
  }
}

export function judgeRelease(m: RelayModel, s: RelayState, proof: Maintenance, at: string) {
  const { use, contact, handover, opening } = proof;
  if (
    !at ||
    !contact ||
    contact.ref !== at ||
    contact.result !== 'support' ||
    m.activeActor === undefined ||
    !s.supports.includes(use.bridge) ||
    s.loads.includes(use.boundary) ||
    !s.loads.includes(use.control) ||
    s.actors[use.holder] !== use.trial.site ||
    s.reflectors[use.reflector] !== use.pivot
  )
    return;
  const { control, secured, receiver, holder, trial, outstanding, releasedAt } = use;
  const transfer = projectRelayReflection(m, s, m.activeActor);
  const outputs = m.gates.filter((g) => g.control === control);
  const closes =
    outputs.length > 0 &&
    transfer &&
    outputs.every(
      (g) =>
        !relayGateClosed(g, s, control) &&
        relayGateClosed(g, transfer.after, control) &&
        expectationFor(
          'C25',
          at,
          ['actif', 'door/' + g.cell],
          ['actif', 'contact/' + control],
          ['libérable', 'contact/' + control],
          ['indiceLien', 'contact/' + control, 'door/' + g.cell],
        ),
    );
  const reused =
    transfer?.projected.includes(releasedAt) &&
    s.loads.includes(control) &&
    !transfer.after.loads.includes(control) &&
    !s.supports.includes(releasedAt) &&
    transfer.after.supports.includes(releasedAt);
  // Assess what will remain reachable *after leaving* the experimental
  // contact. A gate whose inverse response is a hypothesis is still checked.
  const connects = (q: RelayState) =>
    access(
      m,
      q.actors[holder]!,
      new Set(
        m.gates.filter((g) => g.control !== trial.site && relayGateClosed(g, q, control)).map((g) => g.cell),
      ),
      q.supports,
    ).has(outstanding);
  const retained = s.actors[receiver] === secured;
  const protect =
    retained &&
    !s.actors.includes(outstanding) &&
    expectationFor(
      'C27',
      at,
      ['satisfaite', 'arrive', String(secured)],
      ['insatisfaite', 'arrive', String(outstanding)],
    );
  const missing =
    reused &&
    !connects(s) &&
    expectationFor(
      'C28',
      at,
      ['requiert', 'reach/' + outstanding, 'support/' + releasedAt],
      ['manque', 'support/' + releasedAt],
      ['produit', 'reflect/' + control, 'support/' + releasedAt],
    );
  const assessment: ReleaseReading = {
    at,
    condition: 'open/' + control,
    resource: 'actor/' + holder,
    replacement: 'load/' + use.substitute,
    dependency: opening ?? '',
    takeover: handover?.ref ?? '',
    observed: handover?.result ?? null,
    alternatives: [
      { id: 'inert', compatible: !s.supports.includes(use.bridge), preserves: null, enables: false },
      {
        id: 'displace',
        compatible: s.supports.includes(use.bridge),
        preserves: !retained
          ? false
          : transfer && protect
            ? transfer.after.actors[receiver] === secured
            : null,
        enables: closes && missing && transfer ? connects(transfer.after) : null,
      },
    ],
  };
  const verdict = assessMaintenance(assessment);
  const rules: Coherence[] = [];
  if (closes) rules.push('C25');
  if (protect) rules.push('C27');
  if (missing) rules.push('C28');
  return { assessment, verdict, rules };
}

export async function continueMaintenance(
  m: RelayModel,
  s: RelayState,
  proof: Maintenance,
  at: string,
  remaining: number,
  host?: NativeExecution,
) {
  const choice = judgeRelease(m, s, proof, at);
  if (!choice) return;
  const { assessment, verdict, rules } = choice;
  const targets = m.goals.map((g) => costs(m, s, g));
  const alternatives: Continuation<RelayStep[]>[] = [];
  const comparisons: NonNullable<Maintenance['comparisons']> = [];
  const { control, secured, receiver } = proof.use;
  for (const keep of [false, true]) {
    const run = await relaySuffix(
      m,
      s,
      remaining,
      {
        nodes: 12000,
        width: 160,
        rank: (q) => minimumAssignment(q.actors, targets),
        permits: (step) =>
          step.after.actors[receiver] === secured && (!keep || step.after.loads.includes(control)),
      },
      host,
    );
    if (!run) return;
    comparisons.push({
      keep,
      status: run.status,
      ...(run.cost !== undefined ? { cost: run.cost } : {}),
      expanded: run.expanded,
    });
    if (run.status !== 'witness' || !run.path.length) continue;
    const plan = run.path.map((t) => t.command);
    const operation = plan.some((t) => !t.after.loads.includes(control)) ? 'release' : 'keep';
    alternatives.push({ operation, cost: run.cost!, plan });
    if (operation === 'keep') break;
  }
  const selected = chooseContinuation(alternatives, verdict);
  proof.reading = assessment;
  proof.decision = verdict;
  proof.comparisons = comparisons;
  if (selected) proof.selected = selected.operation;
  return selected ? { route: selected.plan, rules, alternatives } : undefined;
}

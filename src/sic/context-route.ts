import type {
  NativeExecution,
  NativeObservation,
  NativeProgramHandle,
  NativeProposal,
  NativeRows,
} from '../logos-engine/v6-native-types.ts';
import { contactLibrary, observedContact } from './contact-library.ts';
import { planStances } from './context-support.ts';
import { pushable } from './context-material.ts';
import { relayAxes } from './observed-relay-plan.ts';
import {
  advance,
  confirms,
  connectRoles,
  directions,
  readBoard,
  type Board,
  type Intent,
} from './context-board.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { exposeGround, planDelivery } from './context-delivery.ts';
import type { AccessDiagnosis } from './access-diagnosis.ts';

export type RoleStudy = {
  epoch: number;
  board: Board;
  ref: string;
  controls: Record<string, number>;
  proofs: string[];
  path: Intent[];
  pushes: number[];
  selected?: string;
  confirmedSwitches?: number[];
  stopped?: boolean;
  trial?: { actor: number; mode: 'push' | 'pull' };
  diagnosis?: AccessDiagnosis;
  stance?: { cost: number | undefined; expanded: number; contacts: number };
  contact?: { actor: number; axis: number; mode?: 'push' | 'pull'; ref: string };
  blocked?: Record<string, number[]>;
};
type Step = { input: string; axis?: number; change?: boolean; probe?: boolean; push?: boolean };
export type RoleProposal = NativeProposal & { contextual: RoleStudy; needId: string; motions: Step[] };
export type RoleTransfer = Pick<RoleStudy, 'controls' | 'proofs' | 'selected'> & { pitch: number };
export function retainControls(study: RoleStudy): RoleTransfer | undefined {
  if (study.stopped || !study.selected || !directions.every((d) => study.controls[d])) return;
  return {
    pitch: study.board.grid.pitch,
    controls: study.controls,
    selected: study.selected,
    proofs: study.proofs.slice(-12),
  };
}

function forecast(b: Board, step: Step) {
  if (step.change) return { ...b, active: (b.active + 1) % b.positions.length };
  if (step.axis !== undefined) return advance(b, { actor: b.active, axis: step.axis });
}
function pose(p: RoleProposal, i: number) {
  let b: Board | undefined = p.contextual.board;
  for (const t of p.motions.slice(0, i)) b = b && forecast(b, t);
  return b;
}

export function admitRole(p: RoleProposal, i: number, rows: NativeRows, o: NativeObservation) {
  const b = pose(p, i);
  return (
    !!b &&
    o.level_epoch === p.contextual.epoch &&
    (i > 0 || p.contextual.ref === o.observation_ref) &&
    confirms(b, rows)
  );
}
export function readRole(p: RoleProposal, i: number, rows: NativeRows, before?: NativeRows) {
  const b = pose(p, i),
    t = p.motions[i];
  if (!b || !t) return;
  if (!t.probe) {
    const expected = forecast(b, t);
    if (expected && t.push && b.delivery) {
      const exposed = exposeGround(b, expected, rows);
      if (exposed) {
        const n = exposed.positions[b.active]!;
        return { board: exposed, axis: t.axis, revised: exposed.cells[n] !== expected.cells[n] };
      }
    }
    if (expected && confirms(expected, rows)) return { board: expected, axis: t.axis };
    // A displaced role can contradict the proposed contact without
    // invalidating every calibrated command. Rebind only after full replay.
    if (before && b.delivery?.links && t.axis !== undefined) {
      const rival = observedContact(b, before, rows);
      if (rival?.contact.mode && rival.contact.axis === t.axis) {
        const changed = advance(rival.board, { actor: b.active, axis: t.axis });
        if (changed && confirms(changed, rows))
          return { board: changed, axis: t.axis, contact: rival.contact, revised: true };
      }
    }
    return;
  }
  if (b.delivery?.links && before) {
    const observation = observedContact(b, before, rows);
    if (observation) {
      const { contact, board } = observation;
      const axis = contact.axis;
      if (!relayAxes.some((d) => d === axis)) return;
      const moved = advance(board, { actor: board.active, axis });
      if (moved && confirms(moved, rows)) return { board: moved, axis, contact };
      return;
    }
    if (!confirms(b, rows)) return;
    // A blocked command cannot disambiguate the two contact laws.
    const rival = { ...b, delivery: { ...b.delivery, pulls: [b.active] } };
    const blocked = relayAxes.filter((axis) =>
      [b, rival].some((s) => !advance(s, { actor: b.active, axis })),
    );
    if (blocked.length) return { board: b, axis: undefined, blocked };
    return;
  }
  const outcomes = relayAxes.flatMap((axis) => {
    const predicted = advance(b, { actor: b.active, axis });
    const moved = predicted && (exposeGround(b, predicted, rows) ?? predicted);
    return moved && confirms(moved, rows) ? [{ board: moved, axis }] : [];
  });
  if (b.delivery && !outcomes.length && confirms(b, rows)) {
    const blocked = relayAxes.filter((axis) => !advance(b, { actor: b.active, axis }));
    if (blocked.length) return { board: b, axis: undefined, blocked };
  }
  return outcomes.length === 1 ? outcomes[0] : undefined;
}

export function recordRole(
  p: RoleProposal,
  i: number,
  o: NativeObservation,
  after: NativeObservation,
  rows: NativeRows,
  previous?: RoleStudy,
  before?: NativeRows,
) {
  const study = i === 0 ? p.contextual : previous;
  const t = p.motions[i]!;
  const result = readRole(p, i, rows, before);
  if (
    !study ||
    !result ||
    o.observation_ref !== study.ref ||
    o.level_epoch !== after.level_epoch ||
    (t.probe && Object.values(study.controls).includes(result.axis!))
  )
    return { ...p.contextual, stopped: true };
  if (
    t.probe &&
    result.axis !== undefined &&
    study.blocked?.[t.input] &&
    !study.blocked[t.input]!.includes(result.axis)
  )
    return { ...study, stopped: true };
  const controls =
    t.probe && result.axis !== undefined ? { ...study.controls, [t.input]: result.axis } : study.controls;
  const blocked =
    'blocked' in result && Array.isArray(result.blocked)
      ? {
          ...study.blocked,
          [t.input]: result.blocked.filter((axis: number) => !Object.values(controls).includes(axis)),
        }
      : study.blocked;
  let path = t.change ? study.path : t.probe ? [] : study.path.slice(1);
  const revisedContact = 'revised' in result && result.revised && 'contact' in result && result.contact;
  const { trial, ...current } = study;
  if (revisedContact) path = [];
  else if ('revised' in result && result.revised) {
    let cursor: Board | undefined = result.board;
    for (const step of path) cursor = cursor && advance(cursor, step);
    if (!cursor) path = [];
  }
  return {
    ...current,
    ...(trial && !revisedContact ? { trial } : {}),
    controls,
    ...(blocked ? { blocked } : {}),
    ...('contact' in result && result.contact
      ? {
          contact: {
            actor: result.contact.actor,
            axis: result.contact.axis,
            ...(result.contact.mode ? { mode: result.contact.mode } : {}),
            ref: after.observation_ref,
          },
        }
      : {}),
    board: result.board,
    ref: after.observation_ref,
    path,
    ...(t.change
      ? {
          selected: t.input,
          confirmedSwitches: [...new Set([...(study.confirmedSwitches ?? []), study.board.active])],
        }
      : {}),
    pushes: t.push ? [...new Set([...study.pushes, study.board.active])] : study.pushes,
    proofs:
      t.probe || t.change || t.push || revisedContact
        ? [...study.proofs, o.observation_ref, after.observation_ref]
        : study.proofs,
  };
}

export async function proposeRole(
  idFamily: string,
  decide: NativeProgramHandle | undefined,
  prior: RoleStudy | undefined,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
  execution?: NativeExecution,
  transfer?: RoleTransfer,
): Promise<RoleProposal | null> {
  const keys = o.available_action_refs;
  const switches = keys.filter(
    (k) => !directions.includes(k) && k !== 'ACTION6' && k !== 'ACTION7' && k !== 'RESET',
  );
  if (!directions.every((d) => keys.includes(d)) || switches.length !== 1 || !decide || remaining < 1)
    return null;
  const epoch = o.level_epoch,
    ref = o.observation_ref;
  let study = prior?.epoch === epoch ? prior : undefined;
  if (!study) {
    const board = readBoard(rows);
    if (!board || !confirms(board, rows)) return null;
    const reusable = transfer?.pitch === board.grid.pitch && transfer.selected === switches[0];
    study = {
      epoch,
      board,
      ref,
      proofs: [],
      controls: {},
      path: [],
      pushes: [],
      ...(reusable ? transfer : {}),
    };
  }
  if (study.stopped || study.ref !== ref || !confirms(study.board, rows)) return null;
  let b = study.board;
  const probes = directions.filter((d) => !study!.controls[d]);
  const untested = probes.filter((d) => !study!.blocked?.[d]);
  const testing = b.delivery?.links && untested.length && (study.proofs.length || study.selected);
  const ordinary =
    !testing && !study.path.length && b.delivery ? await planDelivery(b, execution) : undefined;
  let alternate =
    ordinary && !ordinary.steps?.length && b.delivery?.support
      ? await planStances(b, advance, execution)
      : undefined;
  // A cut is not a refutation. Search the nearest rival models without
  // inventing a contact observation or changing the other actors' roles.
  let replacement;
  if (ordinary && !ordinary.steps?.length && !alternate && b.delivery?.links && !probes.length) {
    const rivals = b.positions.flatMap((_, actor) => {
      if (study?.contact?.actor === actor && study.contact.mode) return [];
      const mode = b.delivery!.pulls?.includes(actor) ? ('push' as const) : ('pull' as const);
      const trial = { actor, mode };
      return [{ trial, candidate: contactLibrary.revise.run(b, trial) }];
    });
    // Try the short search for every actor before paying for macro expansion.
    retry: for (const grouped of [false, true])
      for (const { trial, candidate } of rivals) {
        if (execution?.signal?.aborted) return null;
        if (grouped) alternate = await planStances(candidate, advance, execution);
        else replacement = await planDelivery(candidate, execution);
        if (!alternate?.steps?.length && !replacement?.steps?.length) continue;
        b = candidate;
        study = { ...study, board: b, trial };
        break retry;
      }
  }
  const delivery = alternate ?? (replacement?.steps?.length ? replacement : ordinary);
  const path = testing
    ? []
    : study.path.length
      ? study.path
      : delivery
        ? (delivery.steps ?? [])
        : ((await connectRoles(b, execution)) ?? []);
  if (delivery) {
    const { stance: priorStance, ...current } = study;
    study = { ...current, diagnosis: delivery.diagnosis, ...(alternate ? { stance: alternate.stance } : {}) };
  }
  if ((!path.length && !(b.delivery?.links && untested.length)) || execution?.signal?.aborted) return null;
  const width = b.positions.length;
  const changes = path.reduce(
    (n, s, i) => n + ((s.actor - (path[i - 1]?.actor ?? b.active) + width) % width),
    0,
  );
  if (path.length + changes + probes.length > remaining) return null;
  const motions: Step[] = [];
  // Do not move an uncalibrated actor across a potentially irreversible
  // contact when the verified preparation starts with another actor.
  const switchFirst = b.delivery?.links && path.length && path[0]!.actor !== b.active;
  if (untested.length && !switchFirst) motions.push({ input: untested[0]!, probe: true });
  else if (path[0]!.actor !== b.active) {
    // A validated cycle can cross intermediate actors. Never predict
    // through an unmeasured edge. The native guard checks each focus.
    let actor = b.active;
    while (actor !== path[0]!.actor && motions.length < maximumCommittedActions) {
      const known = study.confirmedSwitches?.includes(actor);
      if (!known && motions.length) break;
      motions.push({ input: study.selected ?? switches[0]!, change: true });
      if (!known) break;
      actor = (actor + 1) % width;
    }
  } else
    for (const intent of path.slice(0, maximumCommittedActions)) {
      if (intent.actor !== b.active) break;
      const input = directions.find((key) => study!.controls[key] === intent.axis);
      if (!input && b.delivery && !motions.length) {
        const possible = probes.filter((k) => study!.blocked?.[k]?.includes(intent.axis));
        if (possible.length === 1) motions.push({ input: possible[0]!, probe: true });
        break;
      }
      if (!input && motions.length) break;
      const next = advance(b, intent);
      if (!input || !next) return null;
      const destination = b.positions[b.active]! + intent.axis;
      // A co-located actor is the bearing surface. Its underlying
      // material has not moved and cannot establish a push capability.
      const push =
        (!b.positions.includes(destination) || !!b.delivery?.links) &&
        pushable(b.grid.roles[b.active]!, b.cells[destination]);
      if (push && !study.pushes.includes(b.active) && motions.length) break;
      motions.push({ input, axis: intent.axis, push });
      b = next;
      // A confirmed push can be repeated until a move may reveal an
      // unobserved surface. Its receipt must precede any following intent.
      if (
        push &&
        (!study.pushes.includes(intent.actor) || b.delivery?.covered.includes(b.positions[intent.actor]!))
      )
        break;
    }
  if (!motions.length) return null;
  const probe = !!motions[0]!.probe,
    mode = execution?.reasoningMode ?? (probe ? 'exploration' : 'solving');
  const facts = { routeSupported: !probe, eligibleProbe: probe, knownInteraction: false, mode };
  const decision = await decide.run({ situation: facts }, { signal: execution?.signal });
  const strategy = decision.result;
  if (strategy !== (probe ? 'P05' : 'P07')) return null;
  const parent = 'G_official_completion',
    evidence = [...new Set([ref, ...study.proofs])];
  const objective = {
    kind: 'connect_dependent_routes',
    scope: ref.split(':revision:', 1)[0]!,
    subjects: ['mobile_material', 'conditional_access'],
    parentObjective: parent,
    satisfactionContract: b.delivery
      ? 'official_progress_after_delivery'
      : 'official_progress_after_joint_arrival',
  };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const id = 'role-motion:' + need.id;
  const label = probe
    ? 'Measure which token responds and in which direction'
    : b.delivery
      ? study.diagnosis?.kind === 'interference' && path[0]!.actor !== b.delivery.owner
        ? 'Clear the obstruction on the projected delivery route'
        : 'Deliver the material and reach the associated mark'
      : b.positions.length > 2
        ? 'Use a shared surface while it is available'
        : 'Move a shared material to connect the other route';
  const actions = motions.map((t) => ({ action_ref: t.input, data: {} }));
  return {
    status: 'proposed',
    kind: idFamily,
    contextual: { ...study, path },
    motions,
    needId: need.id,
    actions,
    binding: { observation_ref: ref, level_epoch: epoch },
    steps: actions.map((action, i) => ({
      action,
      expected_after: motions[i],
      resolutionExplanation: {
        why: label,
        expected: motions[i]!.change
          ? 'Check whether the focus mark moves to the next token.'
          : motions[i]!.push
            ? 'Check the displaced material and the exposed surface.'
            : 'Compare the positions and verify the other token stays in place.',
      },
    })),
    sicSrcDecision: {
      workflow: decision.receipt.workflow,
      hash: decision.receipt.src_hash,
      instructions: decision.receipt.instructions,
      edited: 'edited' in decision.receipt && decision.receipt.edited === true,
      situation: facts,
    },
    sicSituationCard: {
      strategy,
      need: 'Connect each route to its mark',
      mode,
      situation: label,
      evidence,
      agenda: [],
      triggerCard: decision.receipt.workflow,
    },
    question: { reason: label, hypothesis_refs: evidence },
    route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy, objective: { id, label, parent }, need },
    bundle_template: {
      operation_key: 'OP18',
      composition_ref: id,
      objective_ref: parent,
      purpose: label,
      preconditions: {},
      preserve_refs: [],
      evidence,
      actions,
      outcome_guard: { path: ['value'], contains: id },
    },
  };
}

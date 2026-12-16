import type { NativeRows, NativeObservation } from '../logos-engine/v6-native-types.ts';
import { jointObjective, contributions, prefer, type Outcome } from './algebra/causal-contribution.ts';
import type { HandleFact, HandlePolicy } from '../logos-engine/v6-handle.ts';
import {
  axes,
  handlePoint,
  readHandleScene,
  onGrid,
  measureHandle,
  type HandleGrid,
  type BodyMark,
  type HandleScene,
} from './handle-observations.ts';
import { expectationFor } from './expected-coherences.ts';
import { review } from './inner-voice-common.ts';

import type { TeamProof } from './inner-voice-cooperation.ts';
import { admitGroup, crew, describeGroup } from './handle-crew.ts';
export type Pose = { actors: number[]; bodies: number[]; active: number };
import {
  changingRoute,
  interactionMatches,
  reconcileInterface,
  relation,
  type Interaction,
  type Change,
} from './handle-transform.ts';
import type { Surface } from './handle-observations.ts';
export type Contact = { index: number; direction: number; pattern: string };
import { layers, observedPose } from './handle-layers.ts';
import { linkedPlan, linkedReturn, type Linked } from './handle-joint.ts';
import { supervise, bindMotion, groupReturn, type GroupTrial } from './handle-participation.ts';
import type { Clearance } from './inner-voice-occupancy.ts';
import {
  accessScene,
  accessGuard,
  accessAfter,
  accessPlan,
  recordAccess,
  type AccessStudy,
} from './handle-access.ts';
import { readNetwork } from './handle-network.ts';
import { readCircuit, type Transfer } from './handle-circuit.ts';
import {
  occlusions,
  revealPlan,
  revealGuard,
  revealReview,
  recordReveal,
  type Occlusions,
} from './handle-exposure.ts';
import { compose, composedGuard, composedCheck, recordComposition } from './handle-composition.ts';
import { readContours } from './contour-geometry.ts';
import { contourPlan, contourGuard, contourCheck, recordContour, type Contours } from './contour-motion.ts';
export type HandleStudy = {
  contours?: Contours;
  fitLaw?: import('./inner-voice-fit.ts').FitLaw;
  occlusions?: Occlusions;
  joint?: import('./inner-voice-proof-transfer.ts').Schema;
  transfer?: Transfer;
  access?: AccessStudy;
  linked?: Linked;
  exceptions?: Record<string, { source: string; outcome: string }>;
  grid: HandleGrid;
  surfaces: Surface[];
  changes: Record<string, Change>;
  control?: { source: string; input: string };
  interact?: string;
  failed: string[];
  intent?: { index: number; goal: number };
  teams: TeamProof[];
  groups: Record<number, { count: number; source: string }>;
  groupFacts: HandleFact[];
  attached: Surface[];
  configProof: Record<number, string>;
  origin: string;
  latest: string;
  ink: number;
  goals: BodyMark[];
  colors: number[];
  marks: Contact[];
  assist: Record<number, string>;
  floor: number[];
  pose: Pose;
  commands: string[];
  known: Record<string, { moves: boolean; source: string; binding?: ReturnType<typeof bindMotion> }>;
  witnesses: HandleFact[];
  rejected: string[];
  verified: string[];
  suspended?: true;
};
export type HandleStep = {
  contribution?: { source: string; selected: string; choices: NonNullable<ReturnType<typeof contributions>> };
  coupled?: number[];
  orientation?: import('./inner-voice-reorientation.ts').OrientationTrial;
  fit?: import('./inner-voice-fit.ts').FitTest;
  assignment?: import('./inner-voice-support-trials.ts').Allocation & {
    team: number;
    carriers: number[];
    law: string;
  };
  pressures?: import('./pressure-hypotheses.ts').PressureTest[];
  trial?: Parameters<typeof import('./inner-voice-refutations.ts').adjudicate>[0];
  predictions?: import('./inner-voice-rivals.ts').Forecast[];
  activation?: boolean;
  groupTrial?: GroupTrial;
  clearance?: Clearance;
  before: Pose;
  after: Pose;
  input: string;
  test?: string;
  intent?: { index: number; goal: number };
  interaction?: Interaction;
  contact?: number;
  actor: number;
  selection: boolean;
  proofs: string[];
};
const key = (p: Pose) => [p.active, ...p.actors, -1, ...p.bodies].join(',');
const transition = (p: Pose, input: string) => key(p) + '/' + input;
const position = (p: Pose, i: number) => p.actors[i]!;
const sorted = (a: string[]) => a.sort().join(';');
const matches = (s: HandleScene, m: HandleStudy, p: Pose) =>
  s.active === position(p, p.active) &&
  sorted(s.actors.map((a) => a.at + ':' + a.ink)) === sorted(p.actors.map((n) => n + ':' + m.ink)) &&
  sorted(s.bodies.map((a) => a.at + ':' + a.ink)) === sorted(p.bodies.map((n, i) => n + ':' + m.colors[i]));
function contacts(m: HandleStudy, p: Pose, actor: number) {
  return m.marks.filter((c) => p.bodies[c.index]! + c.direction === position(p, actor));
}
export function startHandles(
  rows: NativeRows,
  o: NativeObservation,
  policy: HandlePolicy,
  prior?: Pick<
    HandleStudy,
    'known' | 'commands' | 'changes' | 'interact' | 'teams' | 'transfer' | 'joint' | 'fitLaw'
  >,
) {
  const origin = o.observation_ref;
  const scanned = readHandleScene(rows, origin, policy);
  const extra = scanned
    ? (readCircuit(scanned, rows, origin, prior?.transfer, o.available_action_refs) ??
      readNetwork(scanned, rows, origin, prior?.transfer, o.available_action_refs))
    : accessScene(rows, origin, policy);
  const contours = !extra && !scanned ? readContours(rows) : undefined;
  const s = extra?.scene ?? scanned ?? contours;
  const recovered =
    !extra?.access.network && s && prior && prior.interact && o.available_action_refs.includes(prior.interact)
      ? layers(s, rows, prior)
      : undefined;
  if (s && recovered) {
    s.goals = recovered.goals;
    s.surfaces = recovered.surfaces;
  }
  const probe =
    s && !extra && !recovered && prior && prior.commands.every((v, i) => v === 'ACTION' + (i + 1))
      ? occlusions(s, rows, origin, prior.known)
      : undefined;
  if (
    !s ||
    s.goals.length < 2 ||
    (!contours &&
      !probe &&
      !recovered &&
      (s.goals.length !== s.bodies.length ||
        sorted(s.goals.map((g) => String(g.ink))) !== sorted(s.bodies.map((b) => String(b.ink))) ||
        !s.bodies.every((b, i) => s.marks.some((t) => t.body === b.at))))
  )
    return;
  const commands = axes.map((_, i) => 'ACTION' + (i + 1));
  if (!commands.every((c) => o.available_action_refs.includes(c))) return;
  const colors = s.bodies.map((b) => b.ink);
  const marks = s.marks.map((t) => ({
    index: s.bodies.findIndex((b) => b.at === t.body),
    direction: t.direction,
    pattern: t.pattern,
  }));
  const pose = {
    active: s.actors.findIndex((a) => a.at === s.active),
    actors: s.actors.map((a) => a.at),
    bodies: s.bodies.map((b) => b.at),
  };
  const m: HandleStudy = {
    grid: s.grid,
    surfaces: s.surfaces,
    failed: [],
    configProof: {},
    teams: [],
    groups: {},
    groupFacts: [],
    attached: [],
    changes: {},
    ...(o.available_action_refs.includes('ACTION5') ? { interact: 'ACTION5' } : {}),
    origin,
    latest: origin,
    ink: s.actors[0]!.ink,
    colors,
    marks,
    commands,
    goals: s.goals,
    assist: {},
    floor: [...new Set([...s.floor, ...pose.actors, ...pose.bodies, ...s.marks.map((t) => t.site)])],
    pose,
    known: {},
    witnesses: [],
    rejected: [],
    verified: [],
  };
  if (contours) {
    const [x, y] = handlePoint(contours.grid, contours.active);
    const law = prior?.commands.every((v, i) => commands[i] === v) ? prior.fitLaw : undefined;
    m.contours = {
      actor: contours.actor,
      base: contours.actor,
      carriers: contours.carriers,
      ...(o.frame_hash ? { entryFrame: o.frame_hash } : {}),
      loads: contours.loads,
      marker: rows[y]![x]!,
      verified: {},
      rejected: [],
      tried: [],
      ...(law ? { law } : {}),
    };
    return m;
  }
  if (probe) m.occlusions = probe;
  if (extra) {
    m.access = extra.access;
    m.marks.push(...extra.hidden);
  }
  if (prior && commands.every((v, i) => v === prior.commands[i])) {
    m.known = structuredClone(prior.known);
    m.teams = structuredClone(prior.teams);
    if (prior.joint) m.joint = structuredClone(prior.joint);
    if (prior.transfer && prior.interact === m.interact) m.transfer = structuredClone(prior.transfer);
    if (m.interact && prior.interact === m.interact) m.changes = structuredClone(prior.changes);
  }
  if (recovered && m.interact && m.commands.every((v, i) => prior?.commands[i] === v)) {
    m.linked = { refs: [] };
    m.marks.push(...recovered.hidden);
    m.floor = [...new Set([...m.floor, ...m.goals.map((g) => g.at), ...m.surfaces.map((t) => t.at)])];
  }
  if (s.marks.every((t) => t.claim.source === origin)) return m;
}
const solved = (m: HandleStudy, p: Pose, i: number) =>
  m.goals.some((g) => g.at === p.bodies[i] && g.ink === m.colors[i]);
const relative = relation;
function carriers(m: HandleStudy, p: Pose, index: number) {
  return crew(m, p, index);
}
function crewNeeded(m: HandleStudy, index: number) {
  return m.groups[index]?.count ?? (m.assist[m.colors[index]!] ? 2 : 1);
}
function route(m: HandleStudy, actor: number, index: number, limit: number) {
  const ground = new Set(m.floor);
  const initial = { ...m.pose, active: actor };
  const need = crewNeeded(m, index);
  const prepare = need > carriers(m, initial, index).length && need > 1;
  if (prepare && carriers(m, initial, index).includes(actor)) return;
  const seen = new Set([key(initial)]);
  const queue = [{ p: initial, steps: [] as HandleStep[] }];
  for (let i = 0; i < queue.length && i < 5000; i++) {
    const { p, steps } = queue[i]!;
    if (steps.length >= limit) continue;
    const here = position(p, actor),
      held = contacts(m, p, actor);
    if (held.length > 1) continue;
    for (const [j, d] of axes.entries()) {
      const input = m.commands[j]!,
        to = here + d;
      if (m.rejected.includes(transition(p, input)) || !ground.has(to) || p.actors.includes(to)) continue;
      const c = held[0],
        test = c && relative(c, d),
        previous = test ? m.known[test] : undefined;
      const dragging = c && c.index === index && previous?.moves !== false && !prepare;
      const shifted = dragging ? p.bodies[index]! + d : undefined;
      const after: Pose = { active: actor, actors: [...p.actors], bodies: [...p.bodies] };
      after.actors[actor] = to;
      if (shifted !== undefined) {
        for (const i of carriers(m, p, index)) if (i !== actor) after.actors[i] = position(p, i) + d;
        if (after.actors.some((n) => !ground.has(n)) || new Set(after.actors).size !== p.actors.length)
          continue;
        if (!ground.has(shifted) || after.actors.includes(shifted) || p.bodies.includes(shifted)) continue;
        after.bodies[index] = shifted;
        if (
          m.marks.some(
            (t) =>
              !onGrid(m.grid, after.bodies[t.index]! + t.direction) ||
              after.bodies.includes(after.bodies[t.index]! + t.direction),
          )
        )
          continue;
      }
      if (after.actors.some((n) => after.bodies.includes(n)) || seen.has(key(after))) continue;
      if (
        c &&
        c.index !== index &&
        previous?.moves &&
        carriers(m, p, c.index).length >= crewNeeded(m, c.index)
      )
        continue;
      const step: HandleStep = {
        before: p,
        after,
        input,
        actor,
        selection: false,
        proofs: [
          ...(previous ? [previous.source] : []),
          ...(m.assist[m.colors[index]!] ? [m.assist[m.colors[index]!]!] : []),
        ],
        ...(c ? { test: test!, contact: c.index } : {}),
      };
      const path = [...steps, step];
      if (solved(m, after, index) || (prepare && carriers(m, after, index).includes(actor))) return path;
      seen.add(key(after));
      queue.push({ p: after, steps: path });
    }
  }
}
const read = (m: HandleStudy, rows: NativeRows, ref: string, policy: HandlePolicy) =>
  readHandleScene(
    rows,
    ref,
    policy,
    m.grid,
    m.goals,
    m.surfaces,
    m.marks.map((t) => t.pattern),
    m.attached,
  );
// Compare the result of a complete delivery plus its best attainable
// successor to withholding the proposed compound action. A crew setup
// is an experiment, not a delivery; keep the ordinary arbitration there.
function rankDeliveries(m: HandleStudy, o: NativeObservation, options: HandleStep[][], remaining: number) {
  if (
    !options.length ||
    options.length > 24 ||
    m.goals.length < 2 ||
    m.pose.bodies.some((_, i) => crewNeeded(m, i) > 1)
  )
    return;
  const source = o.observation_ref,
    criteria = m.goals.map((g) => String(g.at));
  const goal = jointObjective(source, criteria);
  if (!goal) return;
  const read = (p: Pose, cost: number): Outcome => ({
    source,
    cost,
    values: Object.fromEntries(
      m.goals.map((g) => [String(g.at), p.bodies.some((n, i) => n === g.at && g.ink === m.colors[i])]),
    ),
  });
  const before = read(m.pose, 0);
  const offers = options.map((path, i) => {
    const pose = path.at(-1)!.after;
    let best: HandleStep[] | undefined;
    for (let j = 0; j < pose.bodies.length; j++) {
      if (solved(m, pose, j)) continue;
      for (const actor of pose.actors.keys()) {
        const change = Number(pose.active !== actor);
        if (change && !o.available_action_refs.includes('ACTION6')) continue;
        const suffix = route({ ...m, pose }, actor, j, remaining - path.length - change);
        if (!suffix || !suffix.every((s) => o.available_action_refs.includes(s.input))) continue;
        const n = suffix.length + change;
        if (!best || n < best.length + Number(best[0]!.actor !== pose.active)) best = suffix;
      }
    }
    const applied = best
      ? read(best.at(-1)!.after, path.length + best.length + Number(best[0]!.actor !== pose.active))
      : read(pose, path.length);
    return { input: i + '/' + path[0]!.actor + '/' + path[0]!.input, applied, withheld: before };
  });
  const choices = contributions(goal, before, offers, remaining);
  if (!choices) return;
  const selected = prefer(choices, () => true);
  if (!selected) return;
  const best = choices.indexOf(selected);
  const chosen = options[best]!;
  chosen[0]!.contribution = { source, selected: choices[best]!.input, choices };
  return chosen;
}
export function nextHandles(
  m: HandleStudy,
  rows: NativeRows,
  o: NativeObservation,
  remaining: number,
  policy: HandlePolicy,
) {
  const ref = o.observation_ref;
  if (m.suspended || ref !== m.latest || remaining <= 0) return;
  if (m.contours) {
    const path = contourPlan(m, rows, remaining);
    if (path?.every((t) => o.available_action_refs.includes(t.input))) return path;
    return;
  }
  if (m.occlusions) {
    const step = m.occlusions.pending.length ? revealPlan(m, rows) : compose(m, rows);
    return step && o.available_action_refs.includes(step.input) ? [step] : undefined;
  }
  if (m.access) {
    const path = accessPlan(m, rows, remaining);
    if (path?.every((t) => o.available_action_refs.includes(t.input))) return path;
    return;
  }
  if (m.linked) {
    if (!observedPose(m, m.pose, rows)) return;
    const path = linkedPlan(m, remaining);
    if (!path || !path.every((t) => o.available_action_refs.includes(t.input))) return;
    return path.slice(0, 16);
  }
  const observed = read(m, rows, ref, policy);
  if (!observed || !matches(observed, m, m.pose)) return;
  const options: HandleStep[][] = [];
  if (!expectationFor('C14', ref, ...m.goals.map((g) => ['critère', 'occupation', String(g.at)]))) return;
  if (
    m.surfaces.length &&
    m.pose.bodies.every(
      (n, i) =>
        solved(m, m.pose, i) ||
        m.goals.some(
          (g) =>
            g.ink === m.colors[i] &&
            expectationFor(
              'C01',
              ref,
              ['marque', String(n), String(g.ink)],
              ['marque', String(g.at), String(g.ink)],
            ),
        ),
    )
  ) {
    const transformed = changingRoute(m, o.available_action_refs, ref, remaining);
    if (transformed) return supervise(m, transformed);
  }
  for (const [i, n] of m.pose.bodies.entries()) {
    if (solved(m, m.pose, i)) continue;
    const compatible = m.goals.filter((g) => g.ink === m.colors[i] && !m.pose.bodies.includes(g.at));
    if (
      !compatible.some((g) =>
        expectationFor(
          'C01',
          ref,
          ['marque', String(n), String(g.ink)],
          ['marque', String(g.at), String(g.ink)],
        ),
      )
    )
      continue;
    for (const actor of m.pose.actors.keys()) {
      const select = actor !== m.pose.active;
      if (select && !o.available_action_refs.includes('ACTION6')) continue;
      const steps = route(m, actor, i, remaining - Number(select));
      if (!steps) continue;
      if (crewNeeded(m, i) > 1) {
        const target = String(n);
        const available = steps.at(-1)!.after;
        const peers = carriers(m, available, i);
        if (peers.length >= 2) {
          if (!admitGroup(m, available, i, ref)) continue;
        } else {
          const site = String(position(available, actor));
          if (
            !expectationFor(
              'C28',
              ref,
              ['requiert', 'move/' + target, site],
              ['manque', site],
              ['produit', 'reach/' + site, site],
            )
          )
            continue;
        }
      }
      if (select)
        steps.unshift({
          before: m.pose,
          after: { ...m.pose, active: actor },
          actor,
          input: 'ACTION6',
          selection: true,
          proofs: [],
        });
      options.push(steps);
    }
  }
  const path = rankDeliveries(m, o, options, remaining) ?? options.sort((a, b) => a.length - b.length)[0];
  if (!path) return;
  const plan: HandleStep[] = [];
  for (const step of path.slice(0, Math.min(16, remaining))) {
    if (!o.available_action_refs.includes(step.input)) break;
    if (step.test) {
      const previous = m.known[step.test];
      if (!previous) {
        if (
          plan.length ||
          !expectationFor(
            'C13',
            ref,
            ['disponible', step.input],
            ['prévoit', 'coupled', step.input, 'translation'],
            ['prévoit', 'independent', step.input, 'stationary'],
          )
        )
          break;
      }
    }
    plan.push(step);
    if (
      step.selection ||
      !m.verified.includes(step.input) ||
      (step.test && !m.known[step.test]) ||
      (!step.test && contacts(m, step.after, step.actor).length)
    )
      break;
  }
  return plan.length ? supervise(m, plan) : undefined;
}
export function handleGuard(
  m: HandleStudy,
  s: HandleStep,
  rows: NativeRows,
  ref: string,
  policy: HandlePolicy,
) {
  if (m.contours) return contourGuard(m, s, rows);
  if (m.occlusions)
    return m.occlusions.pending.length === 0 ? composedGuard(m, s, rows, ref) : revealGuard(m, s, rows, ref);
  if (m.access) return accessGuard(m, s, rows);
  if (m.linked) return observedPose(m, s.before, rows);
  const current = read(m, rows, ref, policy);
  if (!current || !matches(current, m, s.before)) return false;
  if (s.interaction) {
    const i = s.interaction.index,
      n = s.before.bodies[i];
    const expected = m.marks.filter((t) => t.index === i);
    const visible = current.marks.filter((t) => t.body === n);
    return (
      s.input === m.interact &&
      m.surfaces.find((t) => t.at === n)?.pattern === s.interaction.surface &&
      expected.length === visible.length &&
      expected.every((p) => visible.some((t) => t.direction === p.direction && t.pattern === p.pattern))
    );
  }
  return (
    s.contact === undefined ||
    ((s.before.bodies[s.contact] === s.after.bodies[s.contact] ||
      crew(m, s.before, s.contact).every((i) =>
        current.marks.some(
          (t) => t.body === s.before.bodies[s.contact!] && t.site === s.before.actors[i] && t.covered,
        ),
      )) &&
      current.marks.some(
        (t) => t.site === current.active && t.body === s.before.bodies[s.contact!] && t.covered,
      ))
  );
}
export function handleCheck(
  m: HandleStudy,
  s: HandleStep,
  rows: NativeRows,
  ref: string,
  policy: HandlePolicy,
) {
  if (m.contours) return contourCheck(m, s, rows, ref);
  if (m.occlusions)
    return m.occlusions.pending.length === 0
      ? composedCheck(m, s, rows, ref, policy)
      : !!revealReview(m, s, rows, ref)?.unique;
  if (m.access) return accessAfter(m, s, rows);
  if (m.linked) return observedPose(m, s.after, rows);
  const after = read(m, rows, ref, policy);
  return !!after && matches(after, m, s.after) && interactionMatches(after, s);
}
export function recordHandle(
  m: HandleStudy,
  s: HandleStep,
  first: NativeRows,
  last: NativeRows,
  b: NativeObservation,
  a: NativeObservation,
  policy: HandlePolicy,
) {
  const old = b.observation_ref,
    ref = a.observation_ref;
  if (m.contours) {
    if (a.level_epoch !== b.level_epoch || !recordContour(m, s, first, last, old, ref)) m.suspended = true;
    if (m.contours.law) m.fitLaw = m.contours.law;
    else delete m.fitLaw;
    return;
  }
  if (m.occlusions) {
    if (
      a.level_epoch !== b.level_epoch ||
      !(m.occlusions.pending.length
        ? recordReveal(m, s, first, last, old, ref)
        : recordComposition(m, s, first, last, old, ref, policy))
    )
      m.suspended = true;
    return;
  }
  if (m.access) {
    if (a.level_epoch !== b.level_epoch || !recordAccess(m, s, first, last, old, ref)) m.suspended = true;
    return;
  }
  if (m.linked) {
    if (
      old !== m.latest ||
      ref === old ||
      a.level_epoch !== b.level_epoch ||
      !observedPose(m, s.before, first) ||
      !observedPose(m, s.after, last) ||
      !linkedReturn(m, s, first, last, ref, policy)
    )
      m.suspended = true;
    return;
  }
  const prior = read(m, first, old, policy),
    result = read(m, last, ref, policy);
  if (
    old !== m.latest ||
    !prior ||
    !result ||
    !matches(prior, m, s.before) ||
    a.level_epoch !== b.level_epoch ||
    ref === old
  ) {
    m.suspended = true;
    return;
  }
  if (s.intent) m.intent = s.intent;
  if (s.interaction) {
    if (!matches(result, m, s.before) || !reconcileInterface(m, s, prior, result, ref, policy))
      m.suspended = true;
    m.latest = ref;
    return;
  }
  if (s.groupTrial) {
    const resolved = groupReturn(m, s, result, ref);
    if (!resolved || !matches(result, m, resolved.pose)) {
      m.suspended = true;
      return;
    }
    if (!matches(result, m, s.after)) {
      const measured = measureHandle(policy, prior, result, old, ref, true);
      if (measured) m.witnesses.push(measured);
      (m.exceptions ??= {})[s.groupTrial.context] = { source: ref, outcome: resolved.outcome };
      m.rejected.push(transition(s.before, s.input));
      m.pose = resolved.pose;
      m.latest = ref;
      // A coupled forecast just failed. Prefer a route that accounts for
      // every contact and carries the counterexample into its next decision.
      if (measured?.predicate === 'separated' && m.surfaces.length && m.interact) {
        m.linked = { refs: [ref] };
      }
      delete m.intent;
      return;
    }
  }
  let measured: HandleFact | undefined;
  if (s.test && s.contact !== undefined) {
    measured = measureHandle(policy, prior, result, old, ref, true);
    if (measured) {
      m.witnesses.push(measured);
      describeGroup(m, s, result, last, ref, policy, measured);
      if (
        measured.predicate === 'stationary' &&
        s.before.bodies[s.contact] !== s.after.bodies[s.contact] &&
        carriers(m, s.before, s.contact).length === 1 &&
        m.marks.filter((c) => c.index === s.contact).length > 1
      )
        m.assist[m.colors[s.contact]!] = ref;
      if (
        measured.predicate === 'coupled' ||
        (measured.predicate === 'separated' &&
          carriers(m, s.before, s.contact).length >= crewNeeded(m, s.contact))
      ) {
        const decision = review({
          premises: { observed: true },
          claims: ['coupled', 'separated'].map((id) => ({
            id,
            needs: ['observed'],
            tested: true,
            witness: id === measured!.predicate,
          })),
          goal: 'coupled',
          boundary: true,
          handled: false,
        });
        const moves = decision.propose.keep.includes('coupled');
        m.known[s.test] = { moves, source: ref, ...(moves ? { binding: bindMotion(m, s, old, ref) } : {}) };
      }
    }
  }
  const independent = { ...s.after, bodies: s.before.bodies };
  const together = { ...s.after, bodies: [...s.before.bodies] };
  if (s.contact !== undefined)
    together.bodies[s.contact] = s.before.bodies[s.contact]! + result.active - prior.active;
  if (matches(result, m, s.after)) m.pose = s.after;
  else if (measured?.predicate === 'coupled' && matches(result, m, together)) m.pose = together;
  else if (
    measured?.predicate === 'coupled' &&
    s.contact !== undefined &&
    s.before.actors[s.actor] !== result.active
  ) {
    const translated = { ...together, actors: [...s.before.actors] };
    for (const i of crew(m, s.before, s.contact))
      translated.actors[i] = s.before.actors[i]! + result.active - prior.active;
    if (matches(result, m, translated)) m.pose = translated;
    else m.suspended = true;
  } else if (!s.selection && matches(result, m, independent)) m.pose = independent;
  else if (matches(result, m, s.before)) m.rejected.push(transition(s.before, s.input));
  else m.suspended = true;
  if (!s.selection && !m.suspended && result.active !== prior.active && !m.verified.includes(s.input))
    m.verified.push(s.input);
  m.latest = ref;
}

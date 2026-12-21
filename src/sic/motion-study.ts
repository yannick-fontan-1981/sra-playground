import {
  challengeAccess,
  challengeExchange,
  sameCorner,
  withBend,
  type CornerStudy,
  type CornerTest,
} from './motion-corner.ts';
import {
  contactRoute,
  stillAvailable,
  contactOutcome,
  contactPressure,
  traceContact,
  type ContactTrial,
} from './motion-contact.ts';
import { compareSubject, subjectChange, subjectModel, type SubjectMemory } from './motion-subjects.ts';
import {
  rememberSurface,
  surfaceContrast,
  type SurfaceProof,
  type SurfaceReading,
  type SurfaceProbe,
} from './motion-surface.ts';
import {
  assignProjection,
  jointProjection,
  combinedReturn,
  seatVisible,
  coveredGate,
  type Assignment,
  type MirrorProof,
} from './motion-allocation.ts';
import { prepareCrossing, type Crossing, type readOverlays } from './motion-bank.ts';
import { tile } from './motion-corner.ts';
import { preparePassage, routeCost, type Passage, type PassageUse } from './motion-passage.ts';
import { goalContinuation } from './algebra/goal-continuations.ts';
import {
  loadsOnSupports,
  planProjectionInquiry,
  separateReturn,
  visiblePivot,
  visibleTransferMark,
} from './projection-inquiry.ts';
import { motionContribution, type MotionScore } from './motion-contribution.ts';
import { sameLayers, sharedCrossing } from './motion-beliefs.ts';
import { regressCrossing, regressProjection, regressRelay, transmission } from './motion-regression.ts';
import { watchUnbound, followUnbound, reconsider, ejection, type MotionReview } from './motion-review.ts';
import { reachableContrast, worthOpeningInquiry } from './motion-inquiry.ts';
import { explainHandover, handoverObserved, type MeasuredDirection } from './inner-voice-passage.ts';
import { continueHandover, startHandover, type HandoverWatch } from './observed-handover.ts';
import { trackProjection, reuseProjection, type ProjectionMemory } from './inner-voice-projection.ts';
import type { NativeExecution, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import {
  coveredMotionSite,
  gateMatches,
  unfamiliarMotion,
  recordPressure,
  releaseTrial,
  observeRelease,
  type ReleaseTrial,
  type MotionGate,
} from './motion-transfer.ts';
import {
  crossingRoles,
  pressureRequirements,
  agreedOpen,
  pressureTest,
  pressureRoute,
  type PressureTest,
} from './pressure-hypotheses.ts';
import {
  mirrorVisible,
  dispatchPhaseModel,
  phaseStep,
  phaseProjection,
  phaseObjective,
  testImpulse,
  phaseTest,
  recordPhase,
  type PhaseEvidence,
  type PhaseTest,
} from './motion-phase.ts';
import { expectationFor } from './expected-coherences.ts';
import { review } from './inner-voice-common.ts';
import type { Forecast } from './inner-voice-rivals.ts';
import {
  findRelayPlan,
  projectRelayReflection,
  relayAxes as axes,
  relaySingleSteps,
  relayTransitionKey,
  type RelayModel,
  type RelayMotion,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';
import {
  motionBoard,
  motionExperiments,
  motionModels,
  motionOutcome,
  motionVariant,
  type MotionScene,
  type MotionModel,
} from './visible-motion-experiments.ts';

type Shape = {
  pitch: number;
  floor: number;
  backing: number;
  mask: number[];
  phase: readonly [number, number];
};
const initialControls = () => axes.map((axis, i) => ({ axis, action: 'ACTION' + (i + 1) }));
export const motionCell = (n: number) => [n % 64, n >> 6].join(',');
type Position = { active: number; state: RelayState };
const pose = (p: Position) => motionOutcome(p.state, p.active);
type Intent = { actor: number; input: string; forecasts: Forecast[] };
export type MotionInstruction = {
  discharge?: { cell:number; axis:number };
  transmission?: { count: number; peer: boolean };
  sharedAfter?: RelayState;
  sharedPrior?: RelayState;
  expectedPivot?: number;
  contribution?: MotionScore;
  actor: number;
  input: string;
  before: string;
  expected: string;
  forecasts: Forecast[];
  contrast: boolean;
  targets: number[];
  selection: boolean;
  trial?: ReleaseTrial;
  pressure?: PressureTest;
  surfaceProbe?: SurfaceProbe;
  combined?: { source: string; mark: number };
  phaseTest?: PhaseTest;
  impulse?: number;
  tracked?: { before: number[]; after: number[]; kind?: ReturnType<typeof subjectChange> };
  corner?: CornerTest;
  contact?: ContactTrial;
  passage?: PassageUse;
  reuse?: { reader: 'motion' | 'relay'; refs: string[] };
  from: number;
  to: number;
};
export type MotionStudy = {
  review?: MotionReview;
  regression?: string[];
  transmissions?: {actor:number; count:number; peer:boolean; source:string; after:string}[];
  sharedRoute?: RelayStep[];
  projectionInquiry?: { trigger: string; source: string; mirror?: number[] };
  shortened?: RelayStep[];
  jointDestinations?: { route: RelayStep[] };
  handovers?: HandoverWatch[];
  gates?: MotionGate[];
  surfaceProof?: SurfaceProof;
  conversion?: import('./motion-surface.ts').Conversion;
  overlays?: ReturnType<typeof readOverlays>;
  crossing?: Crossing;
  mirrorProof?: MirrorProof;
  assignment?: Assignment;
  surfaceReading?: SurfaceReading;
  phase?: PhaseEvidence;
  surfaces?: { control: number; cell: number; source: string; pixels: number[]; crossed?: string }[];
  release?: NonNullable<ReturnType<typeof observeRelease>>;
  inherited?: string;
  directions: string[];
  shape: Shape;
  inks: number[];
  initial: string;
  latest: string;
  floor: number[];
  water: number[];
  goals: number[];
  plates: number[];
  later?: NonNullable<ReturnType<typeof laterMotion>>;
  motif: number[];
  arms: number[][];
  contour: number | null;
  position: Position;
  candidates: MotionModel[][];
  proofs: string[][];
  controls: RelayMotion[];
  verified: string[];
  rejected: string[];
  pending?: Intent;
  reflection?: string;
  corner?: CornerStudy;
  projection?: ProjectionMemory;
  rejectedCorner?: string;
  passage?: Passage;
  subjectMemory?: SubjectMemory;
  rebound?: { pixels: number[]; cells: number[]; refs: string[] };
  contactResult?: {
    source: string;
    after: string;
    outcome: string;
    gateOpened: boolean;
    trace?: { index: number; steps: number };
  };
  occluded?: string;
  suspended?: true;
};

function pixel(rows: NativeRows, g: Shape, n: number, i: number) {
  const { pitch, phase } = g;
  return rows[phase[1] + (n >> 6) * pitch + Math.floor(i / pitch)]?.[
    phase[0] + (n % 64) * pitch + (i % pitch)
  ];
}
// Measure the actor marks independently from the predicted positions. An
// actor over the other medium can conceal one support, never a free load.
export function readMotion(m: MotionStudy, rows: NativeRows) {
  const { shape: g, inks, motif } = m,
    mid = (g.pitch ** 2 - 1) / 2;
  const actors: number[] = inks.map(() => -1),
    loads: number[] = [],
    supports: number[] = [];
  let active = -1,
    axis = 0;
  const tracking=m.projectionInquiry || (m.review?.source && m.rebound && m.arms.length);
  const pivot = tracking ? visiblePivot(m, rows) : undefined;
  if (tracking && pivot === undefined) return;
  const water = new Set(m.water);
  const motifTrial = m.passage?.subjects ?? m.rebound;
  const subjects: number[] = [];
  for (const n of [...m.floor, ...m.water]) {
    if (n === pivot) continue;
    const plate =
      m.rebound && m.plates.includes(n)
        ? m.gates?.find((gate) => gate.group?.sites.includes(n) || gate.control === n)
        : undefined;
    const corners = plate ? [0, g.pitch - 1, g.pitch * (g.pitch - 1), g.pitch ** 2 - 1] : [];
    if (
      motifTrial &&
      motifTrial.pixels.every((c, i) => corners.includes(i) || pixel(rows, g, n, i) === c) &&
      (!plate ||
        (corners.filter((i) => pixel(rows, g, n, i) === plate.rim).length === 3 &&
          corners.some((i) => pixel(rows, g, n, i) === plate.accent)))
    ) {
      subjects.push(n);
      continue;
    }
    const v = (i: number) => pixel(rows, g, n, i),
      marks = g.mask.map(v);
    if (marks.includes(undefined)) return;
    const i = inks.findIndex(
      (ink) => v(mid) === ink && marks.filter((c) => c === ink).length >= marks.length - 1,
    );
    if (i >= 0) {
      if (actors[i] !== -1) return;
      actors[i] = n;
      const mark = g.mask.find((k) => v(k) !== inks[i]);
      if (mark !== undefined) {
        if (active !== -1) return;
        active = i;
        const center = Math.floor(g.pitch / 2);
        axis = (mark % g.pitch) - center + 64 * (Math.floor(mark / g.pitch) - center);
      }
      if (water.has(n)) supports.push(n);
    } else if (water.has(n) && m.surfaceReading?.pixels.every((c, k) => v(k) === c)) {
      supports.push(n);
    } else if (marks.filter((c) => c === motif[0]).length >= marks.length - 2) {
      if (water.has(n)) {
        if (m.surfaceReading) return;
        supports.push(n);
      } else if (v(mid) === motif[mid]) loads.push(n);
    }
  }
  if (m.projectionInquiry || m.sharedRoute) {
    const missing =
      m.position.state.loads.length + m.position.state.supports.length - loads.length - supports.length;
    loads.push(...loadsOnSupports(m, rows, actors, supports, missing));
  }
  if (
    active < 0 ||
    actors.includes(-1) ||
    loads.length + supports.length !== m.position.state.loads.length + m.position.state.supports.length
  )
    return;
  if (m.corner && !sameCorner(m, rows, m.corner)) return;
  for (const s of m.surfaces ?? []) {
    if (!actors.includes(s.control) && !loads.includes(s.control)) return;
    if (
      !actors.includes(s.cell) &&
      !loads.includes(s.cell) &&
      !s.pixels.every((v, i) => pixel(rows, g, s.cell, i) === v)
    )
      return;
  }
  if (m.assignment?.projected && !seatVisible(m, rows, m.assignment.pair)) return;
  const sort = (a: number, b: number) => a - b;
  return {
    active,
    axis,
    state: {
      actors,
      loads: loads.sort(sort),
      supports: supports.sort(sort),
      reflectors: pivot === undefined ? m.position.state.reflectors : [pivot],
      ...(motifTrial ? { subjects: subjects.sort(sort) } : {}),
      ...(m.projectionInquiry?.mirror
        ? (pivot !== undefined && m.plates.includes(pivot) ? { seated:pivot } : {})
        : m.position.state.seated !== undefined ? { seated: m.position.state.seated } : {}),
    },
  };
}

function modelFor(m: MotionStudy, roles: MotionModel[], actor?: number, input?: string) {
  const controls = m.inks.map((_, i) =>
    actor === undefined ? m.controls : i === actor ? m.controls.filter((d) => d.action === input) : [],
  );
  const base: RelayModel = {
    floor: new Set([...m.floor, ...m.position.state.reflectors]),
    water: new Set(m.water),
    ...(m.surfaceReading?.fixed.length ? { fixedSupports: new Set(m.surfaceReading.fixed) } : {}),
    goals: m.goals,
    gates: (m.gates ?? []).map((g) => ({
      cell: g.cell,
      control: g.control,
      closedWhenPressed: !!g.inverse,
      ...(g.group ? { opensWhen: (p: RelayState) => agreedOpen(g.group!, p) } : {}),
    })),
    plate: null,
    arms: m.arms,
    controls,
    capacity: [],
    activeActor: m.position.active,
    trigger:
      actor === undefined && m.reflection
        ? (m.corner?.trigger ?? m.projectionInquiry?.trigger ?? 'ACTION5')
        : '',
    nearestReflection: true,
    requireExposedProjection: !!m.occluded,
    refuted: new Set(m.rejected),
  };
  dispatchPhaseModel(m, base, actor === undefined);
  for (const s of m.surfaces ?? [])
    base.gates.push({ cell: s.cell, control: s.control, closedWhenPressed: false });
  const mobile = m.passage?.subjects ?? m.rebound;
  const variant = motionVariant(mobile ? subjectModel(base, mobile.cells) : base, roles);
  return m.corner?.exchange === undefined ? variant : withBend(variant, m.corner.exchange);
}
export function startControlledStudy(
  scene: Parameters<typeof unfamiliarMotion>[0],
  shape: Shape,
  o: NativeObservation,
  rows: NativeRows,
) {
  const m = unfamiliarMotion(scene, shape, o, initialControls());
  if (!m) return;
  const observed = readMotion(m, rows);
  if (observed && pose(observed) === pose(m.position) && gateMatches(m, observed.state, rows)) return m;
}

export function startMotionStudy(
  scene: MotionScene,
  shape: Shape,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
) {
  const controls = initialControls();
  if (!controls.every((d) => o.available_action_refs.includes(d.action))) return;
  const source = o.observation_ref;
  const board = motionBoard(scene, shape);
  if (!board || !o.available_action_refs.includes('ACTION6')) return;
  const result = board.plain
    ? undefined
    : motionExperiments(
        scene,
        shape,
        { directions: controls, select: 'ACTION6', project: 'ACTION5' },
        {
          stamp: {
            session: source.split(':epoch:')[0]!,
            episodeNonce: String(o.level_epoch),
            revision: o.revision,
            frameDigest: o.frame_hash,
            observationRef: source,
          },
          binding: 'visible-actor-experiment',
          guard: source,
          hypothesisSince: o.revision,
          sealedAt: o.revision,
          available: o.available_action_refs,
        },
        remaining,
      );
  const choice = result?.choice;
  if (!board.plain && !choice) return;
  const { state, base, active, outlines } = board;
  const first = state.loads[0]!;
  const motif = scene.tiles.get(motionCell(first))!.pixels;
  const target =
    state.reflectors.length && choice
      ? projectRelayReflection({ ...base, trigger: choice.input }, state, active)?.projected[0]
      : undefined;
  const m: MotionStudy = {
    shape,
    initial: source,
    latest: source,
    inks: scene.actors.map((a) => a.ink),
    goals: base.goals,
    plates: [...scene.tiles].flatMap(([key, t]) => {
      const [x, y] = key.split(',').map(Number);
      return t.plate ? [x! + 64 * y!] : [];
    }),
    floor: [...base.floor].filter((n) => !state.reflectors.includes(n)),
    water: [...base.water],
    motif: [...motif],
    arms: base.arms.map((x) => [...x]),
    contour: target === undefined ? null : (outlines.get(target) ?? null),
    position: { active, state },
    candidates: state.actors.map(() => [...motionModels]),
    proofs: state.actors.map(() => []),
    controls,
    verified: [],
    directions: [],
    rejected: [],
    ...(choice
      ? { pending: { actor: choice.actor, input: choice.input, forecasts: choice.forecasts } }
      : { jointDestinations: { route: [] } }),
  };
  const observed = readMotion(m, rows);
  if (observed && pose(observed) === pose(m.position)) return m;
}
const contours = (m: MotionStudy, rows: NativeRows, targets: number[]) =>
  targets.every(
    (n) =>
      m.contour !== null &&
      m.shape.mask.filter((k) => pixel(rows, m.shape, n, k) === m.contour).length >= m.shape.mask.length - 1,
  );
export function admitMotion(m: MotionStudy, s: MotionInstruction, rows: NativeRows) {
  const p = readMotion(priorLayers(m, s), rows);
  if (s.sharedPrior && (!p || !sameLayers(s.sharedPrior, p.state))) return false;
  if (
    s.surfaceProbe &&
    (s.surfaceProbe.source !== m.latest || !m.surfaceReading?.pending.includes(s.surfaceProbe.from))
  )
    return false;
  if (m.phase?.mirror && (!p || !mirrorVisible(m, rows, m.position.state.reflectors[0]!, p.state.actors)))
    return false;
  if (s.combined) {
    const pair = m.assignment?.pair;
    if (
      !pair ||
      s.combined.source !== m.latest ||
      !contours({ ...m, contour: s.combined.mark }, rows, s.targets) ||
      tile(m, rows, pair.cell).join() !== pair.masked.join() ||
      tile(m, rows, pair.free).join() !== pair.mirror.join()
    )
      return false;
  }
  if (s.tracked && p?.state.subjects?.join() !== s.tracked.before.join()) return false;
  if (s.passage?.beforeSubjects && p?.state.subjects?.join() !== s.passage.beforeSubjects.join())
    return false;
  if (s.pressure && (s.pressure.source !== m.latest || s.pressure.input !== s.input)) return false;
  if (s.trial && (s.trial.question.source !== m.latest || s.trial.operation !== s.input)) return false;
  if (s.corner && !sameCorner(m, rows, s.corner.corner)) return false;
  if (
    s.contact &&
    (!stillAvailable(m, s.contact, rows) ||
      (s.contact.cost === 1 &&
        (s.contact.link.source !== m.latest ||
          s.input !== s.contact.input ||
          s.to !== s.contact.link.control.cell)))
  )
    return false;
  const visible =
    s.corner?.kind === 'image'
      ? contours({ ...m, contour: s.corner.corner.contour }, rows, s.targets)
      : !!s.combined || contours(m, rows, s.targets);
  return !!p && pose(p) === s.before && visible && gateMatches(m, p.state, rows);
}
function forecast(m: MotionStudy, state: RelayState, actor: number, action: string) {
  const roles = m.candidates.map((cs) => cs[0]!);
  return m.candidates[actor]!.map((role) => {
    roles[actor] = role;
    const step = relaySingleSteps(modelFor(m, roles, actor, action), state)[0];
    return { model: role, outcome: motionOutcome(step?.after ?? state, actor) };
  });
}
function distinguish(source: string, input: string, forecasts: Forecast[]) {
  return expectationFor(
    'C13',
    source,
    ['disponible', input],
    ...forecasts.map((f) => ['prévoit', f.model, input, f.outcome]),
  );
}
function frontier(m: RelayModel, s: RelayState, groups: MotionGate[], source: string) {
  if (!groups.some((g) => g.group)) return;
  const dist = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
  const across = (cell: number) => {
    const seen = new Set(
      groups
        .filter((g) => g.cell !== cell)
        .flatMap((g) => g.group?.sites ?? [g.control])
        .filter((n) => !coveredMotionSite(s, n)),
    );
    for (const n of seen)
      for (const axis of axes) {
        const next = n + axis;
        if (next !== cell && m.floor.has(next)) seen.add(next);
      }
    return seen;
  };
  for (const g of groups) {
    if (!g.group || g.group.live.length !== 1) continue;
    // A shared opening held entirely by movable bodies no longer needs
    // an actor to take over. Keep the destinations as the search objective.
    if (
      g.group.open &&
      g.group.sites.every((c) => s.loads.includes(c) || s.subjects?.includes(c)) &&
      groups.some((peer) => peer !== g && peer.group?.sites.join() === g.group!.sites.join())
    )
      continue;
    const other = across(g.cell);
    if (!axes.some((d) => other.has(g.cell + d)) || s.actors.every((n) => other.has(n))) continue;
    const sites = crossingRoles(g.group, g.cell, s, source);
    if (!sites) continue;
    return {
      accept: (p: RelayState) => p.actors.every((n) => other.has(n)),
      rank: (p: RelayState) =>
        p.actors.reduce((sum, n) => sum + (other.has(n) ? 0 : 10 + dist(n, g.cell)), 0) * 3 +
        sites.reduce(
          (sum, c) =>
            sum +
            Math.min(30, ...p.loads.map((n) => dist(n, c))) * 4 +
            (p.loads.includes(c) ? 0 : p.actors.includes(c) ? 8 : 24),
          0,
        ),
    };
  }
  for (const g of groups) {
    if (!g.group || g.group.live.length <= 1 || g.group.live.some((r) => r.inverse)) continue;
    const options = g.group.sites.filter(
      (c) =>
        !coveredMotionSite(s, c) &&
        g.group!.live.some(
          (r) => r.sites.includes(c) && r.sites.filter((n) => coveredMotionSite(s, n)).length === r.count - 1,
        ),
    );
    if (!options.length) continue;
    return {
      accept: (p: RelayState) => options.some((c) => coveredMotionSite(p, c)),
      rank: (p: RelayState) =>
        4 * Math.min(...options.flatMap((c) => [...p.actors, ...p.loads].map((n) => dist(n, c)))),
    };
  }
}

export async function nextMotion(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
  execution?: NativeExecution,
  progress?: Parameters<typeof planProjectionInquiry>[5],
) {
  if (m.suspended || m.latest !== o.observation_ref || remaining < 1) return;
  const observed = readMotion(m, rows);
  if (
    !observed ||
    pose(observed) !== pose(m.position) ||
    !gateMatches(m, observed.state, rows) ||
    (m.rebound && observed.state.subjects?.join() !== m.position.state.subjects?.join())
  )
    return;
  const source = o.observation_ref,
    { active, state } = m.position;
  if (!expectationFor('C14', source, ...m.goals.map((n) => ['critère', 'occupation', String(n)]))) return;
  const model = modelFor(
    m,
    m.candidates.map((cs) => cs[0]!),
  );
  watchUnbound(m,model,rows);
  if (
    m.gates?.length &&
    !m.inherited &&
    !m.projectionInquiry &&
    !m.pending &&
    !m.passage &&
    !m.corner &&
    !m.assignment
  ) {
    const probe = reachableContrast({
      source,
      start: state,
      active,
      roles: m.candidates,
      goals: m.goals,
      sites: [...m.plates, ...m.gates.map((g) => g.cell)],
      actions: m.controls.map((c) => c.action).filter((a) => o.available_action_refs.includes(a)),
      remaining,
      project: (actor, role) => {
        const variant = modelFor(
          m,
          m.candidates.map((rs, i) => (i === actor ? role : rs[0]!)),
        );
        variant.controls = variant.controls.map((xs, i) => (i === actor ? xs : []));
        return variant;
      },
    });
    if (probe) {
      if (source === m.initial && !worthOpeningInquiry(probe)) return;
      const steps = issueMotion(m, o, rows, remaining, model, probe.steps);
      if (steps?.length) return steps;
    }
  }
  if (m.regression && m.sharedRoute?.length) {
    const steps = issueShared(m, o, rows, remaining, model, m.sharedRoute);
    if (steps?.length) return steps;
    delete m.sharedRoute;
    delete m.regression;
  }
  if (m.jointDestinations) {
    const goal = m.jointDestinations;
    if (!goal.route.length) {
      const solution = goalContinuation(model, state, active, m.candidates, remaining);
      if (!solution) return;
      goal.route = solution.steps;
    }
    return rankedMotion(m, o, rows, remaining, model, goal.route);
  }
  if (m.shortened?.length) {
    const prefix = rankedMotion(m, o, rows, remaining, model, m.shortened);
    if (prefix?.length) return prefix;
    delete m.shortened;
  }
  if (m.phase) {
    const test = phaseStep(m, model) ?? phaseProjection(m, model);
    if (test) return issueMotion(m, o, rows, remaining, model, [test]);
    if (m.phase.pending || (m.phase.mirror && !m.reflection)) return;
  }
  if (!m.pending && !m.phase && m.mirrorProof && !m.passage) {
    if (!m.assignment) {
      const chosen = await assignProjection(m, o, rows, model, remaining, execution);
      if (chosen) m.assignment = chosen;
    }
    const plan = m.assignment;
    if (plan) {
      if (plan.projected && !plan.route.length) {
        const suffix = await findRelayPlan(model, state, {
          maxNodes: 52000,
          singleStep: true,
          yieldControl: execution?.yieldControl ?? (async () => {}),
          signal: execution?.signal,
        });
        if (suffix && routeCost(suffix, active) <= remaining) plan.route = suffix;
      }
      if (plan.route.length) {
        if (routeCost(plan.route, active) > remaining) return;
        return issueMotion(m, o, rows, remaining, model, plan.route);
      }
      if (!plan.projected) {
        const combined = jointProjection(m, model, rows);
        return combined ? [combined] : undefined;
      }
    }
  }
  if (!m.pending && !m.assignment && m.rebound && m.water.length) {
    if (!m.crossing) {
      const crossing = await prepareCrossing(m, model, remaining, execution);
      if (crossing) m.crossing = crossing;
    }
    if (m.crossing?.route.length) return issueMotion(m, o, rows, remaining, model, m.crossing.route);
  }
  if (!m.phase && model.gates.length > 1) model.guidingControls = model.gates.map((g) => g.control!);
  const turn = !m.pending && challengeExchange(m, o, rows, model);
  if (turn) return [turn];
  let route: RelayStep[] | undefined;
  if (!m.pending) {
    if (!m.phase && !m.rebound && !m.passage && !m.corner && !m.assignment && !m.projectionInquiry && !m.inherited) {
      const plan = m.sharedRoute ?? (await sharedCrossing(m, model, remaining, execution));
      const steps = plan && issueShared(m, o, rows, remaining, model, plan);
      if (steps?.length) return steps;
      delete m.sharedRoute;
    }
    const search = () =>
      findRelayPlan(model, state, {
        objective: phaseObjective(m) ?? frontier(model, state, m.gates ?? [], source),
        maxNodes: 48000,
        singleStep: true,
        yieldControl: execution?.yieldControl ?? (async () => {}),
        signal: execution?.signal,
      });
    const probe = m.gates?.some((g) => g.group)
      ? pressureRoute(
          m.gates,
          model,
          state,
          {
            stamp: {
              session: source.split(':epoch:')[0]!,
              episodeNonce: String(o.level_epoch),
              revision: o.revision,
              frameDigest: o.frame_hash,
              observationRef: source,
            },
            binding: 'visible-pressure-experiment',
            guard: source,
            hypothesisSince: o.revision,
            sealedAt: o.revision,
            available: o.available_action_refs,
          },
          remaining,
        )
      : undefined;
    route = probe ?? (await search());
    if (!route?.length) {
      const plan = await planProjectionInquiry(m, model, o, remaining, execution, progress);
      if (plan) {
        m.projectionInquiry = { source, trigger: plan.trigger };
        // A moving reflector may uncover a cell the actor can occupy.
        m.floor = [...new Set([...m.floor, ...state.reflectors])];
        route = m.shortened = plan.route;
      }
    }
    const first = route?.[0];
    if (
      first?.projected.length &&
      !contours(m, rows, first.projected) &&
      !m.occluded &&
      first.projected.some((n) => state.actors.includes(n) || state.loads.includes(n))
    ) {
      m.occluded = source;
      model.requireExposedProjection = true;
      route = await search();
    }
    if (!route?.length) {
      if (!m.phase && !m.rebound && !m.passage && !m.corner && !m.assignment && !m.projectionInquiry) {
        const alternative=await reconsider(m,model,remaining,execution);
        if(alternative){
          const {origin,e,route}=alternative;
          const bound:MotionStudy={...m,position:{active,state:origin},floor:[...new Set([...model.floor,...e.cells])],
            rebound:{pixels:e.pixels,cells:e.cells,refs:e.refs},regression:['reconsider']};
          const seen=readMotion(bound,rows);
          if(seen && sameLayers(seen.state,origin) && seen.state.subjects?.join()===origin.subjects.join()){
            const steps=issueShared(bound,o,rows,remaining,subjectModel(model,e.cells),route);
            if(steps?.length){Object.assign(m,bound);return steps;}
          }
        }
        const triggers = o.available_action_refs.filter(a=>a!=='ACTION6' && !m.controls.some(c=>c.action===a));
        const trigger = triggers.length===1 ? triggers[0] : undefined;
        const direct = trigger && m.surfaceReading && m.inherited
          ? await regressProjection(m,{...model,trigger},remaining,execution) : undefined;
        const projected = direct ?? (trigger && m.inherited && m.arms.length===1
          ? await regressRelay(m,{...model,trigger},remaining,execution) : undefined);
        const plan = projected ?? await regressCrossing(m, model, remaining, execution);
        if (plan) {
          const previousFloor=m.floor;
          if(projected && trigger) {
            m.projectionInquiry={source,trigger,mirror:tile(m,rows,state.reflectors[0]!)};
            m.floor=[...model.floor];
          }
          m.regression = plan.chain;
          const steps = issueShared(m, o, rows, remaining, model, plan.route);
          if (steps?.length) return steps;
          if (projected) {
            m.floor=previousFloor;
            delete m.projectionInquiry;
          }
          delete m.regression;
        }
      }
      const probeContact = contactRoute(m, o, rows, model, remaining);
      if (probeContact) {
        const { route: steps, trial } = probeContact;
        // Reopen the experiment at contact on a fresh observation.
        const prefix = issueMotion(
          m,
          o,
          rows,
          remaining,
          model,
          steps.length > 1 ? steps.slice(0, -1) : steps,
        );
        if (prefix?.length)
          return prefix.map((step) => ({
            ...step,
            contact: trial,
            contrast: trial.cost === 1 || step.contrast,
          }));
      }
      const triggers = o.available_action_refs.filter(
        (a) => a !== 'ACTION6' && !m.controls.some((c) => c.action === a),
      );
      const attempt =
        triggers.length === 1 && !m.rejectedCorner && challengeAccess(m, o, rows, model, triggers[0]!);
      return attempt ? [attempt] : undefined;
    }
  }
  if (
    route?.length &&
    !m.pending &&
    !m.phase &&
    !m.rebound &&
    !m.assignment &&
    !m.corner &&
    !m.passage &&
    !m.crossing
  )
    return rankedMotion(m, o, rows, remaining, model, route);
  return issueMotion(m, o, rows, remaining, model, route);
}

function rankedMotion(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
  model: RelayModel,
  route: RelayStep[],
) {
  const result = motionContribution(
    o.observation_ref,
    model,
    m.position.state,
    m.position.active,
    m.candidates,
    route,
    remaining,
  );
  if (!result) return issueMotion(m, o, rows, remaining, model, route);
  const steps = issueMotion(m, o, rows, remaining, model, result.route);
  if (!steps?.length) return issueMotion(m, o, rows, remaining, model, route);
  steps[0]!.contribution = result.score;
  if (result.score.retained < result.score.planned) {
    if (m.jointDestinations) m.jointDestinations.route = result.route;
    else m.shortened = result.route;
  }
  return steps;
}

// Reuse the measured interface across planning strategies. A receipt only
// advances the stored suffix when the actual action and contact agree.
export async function passageMotion(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
  execution?: NativeExecution,
  prior: MeasuredDirection[] = [],
) {
  if (m.suspended || m.pending || m.latest !== o.observation_ref || !m.gates?.some((g) => g.group?.open))
    return;
  const current = readMotion(m, rows);
  if (!current || pose(current) !== pose(m.position) || !gateMatches(m, current.state, rows)) return;
  const model = modelFor(
    m,
    m.candidates.map((cs) => cs[0]!),
  );
  const plan = m.passage ?? (await preparePassage(m, o, rows, remaining, model, execution, prior));
  if (!plan || !plan.route.length || routeCost(plan.route, m.position.active) > remaining) return;
  const first = plan.route[0]!;
  if (
    motionOutcome(first.before, m.position.active) !== pose(current) ||
    current.state.supports.join() !== first.before.supports.join() ||
    !plan.directions.every(
      (d) =>
        o.available_action_refs.includes(d.action) &&
        m.controls.some((c) => c.action === d.action && c.axis === d.axis),
    )
  )
    return;
  const mobile = plan.subjects;
  const bound = mobile
    ? {
        ...m,
        passage: plan,
        floor: [...new Set([...m.floor, ...mobile.cells])],
        position: { ...m.position, state: { ...current.state, subjects: first.before.subjects } },
      }
    : m;
  const variant = mobile ? subjectModel(model, mobile.cells) : model;
  if (mobile) {
    const seen = readMotion(bound, rows);
    if (
      !seen ||
      seen.state.subjects?.join() !== first.before.subjects?.join() ||
      pose(seen) !== pose(current)
    )
      return;
  }
  const steps = issueMotion(bound, o, rows, remaining, variant, plan.route);
  if (!steps) return;
  const picked: MotionInstruction[] = [];
  for (const [i, s] of steps.entries()) {
    const t = plan.route[i]!;
    const replacement =
      !s.selection &&
      plan.sites.some((site) => t.before.actors.includes(site) && t.after.loads.includes(site));
    if (i && replacement) break;
    const handover = s.selection ? [] : explainHandover(o.observation_ref, plan.sites, t);
    if (!handover) break;
    const supports = (s.selection ? t.before : t.after).supports;
    const creates = !s.selection && supports.length > t.before.supports.length;
    const kind = !s.selection && mobile ? subjectChange(t) : undefined;
    const role = m.candidates[t.actor]![0]!;
    if (i && kind && !mobile!.proofs.some((p) => p.kind === kind && p.role === role)) break;
    const probe = kind ? compareSubject(variant, mobile!, o.observation_ref, role, t) : undefined;
    if (probe === false) break;
    const boundary = handover.length > 0 || creates || !!probe;
    picked.push({
      ...s,
      passage: {
        source: plan.source,
        refs: [...plan.refs],
        handover,
        supports,
        ...(mobile
          ? { beforeSubjects: t.before.subjects, afterSubjects: (s.selection ? t.before : t.after).subjects }
          : {}),
        ...(probe ? { probe } : {}),
      },
      contrast: s.contrast || boundary,
    });
    if (boundary) break;
  }
  if (!picked.length) return;
  if (mobile) {
    m.floor = bound.floor;
    m.position = bound.position;
  }
  m.passage = plan;
  return picked;
}

// The relay reader supplies its own visible state and target. Reconcile them
// with the prior measurement before issuing the same guarded experiment.
export function relayProjectionTrial(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
  step: RelayStep,
) {
  if (
    !m.projection?.replacement ||
    m.suspended ||
    m.pending ||
    remaining < 1 ||
    m.latest !== o.observation_ref ||
    step.actor !== m.position.active ||
    step.action !== m.projection.input ||
    !step.projected.length ||
    motionOutcome(step.before, step.actor) !== pose(m.position) ||
    !gateMatches(m, step.before, rows)
  )
    return;
  return issueMotion(m, o, rows, remaining, undefined, [step]);
}
function issueShared(m: MotionStudy, o: NativeObservation, rows: NativeRows, remaining: number, model: RelayModel, plan: RelayStep[]) {
  const {state, active} = m.position;
  if (!plan.length || !sameLayers(plan[0]!.before, state) || routeCost(plan, active) > remaining) return;
  const steps = issueMotion(m, o, rows, remaining, model, plan);
  if (!steps?.length) return;
  m.sharedRoute = plan;
  for (const [index, step] of steps.entries()) {
    step.sharedAfter = step.selection ? state : plan[index]!.after;
    if (index && m.regression) step.sharedPrior = steps[index - 1]!.sharedAfter;
  }
  return steps;
}
// Only a later instruction inside the same native prefix can carry this
// witness. Admission requires the preceding return to have matched in full.
// A newly exposed support can be hidden again before recordMotion runs.
function priorLayers(m: MotionStudy, s: MotionInstruction) {
  return s.sharedPrior && m.regression
    ? { ...m, position: { ...m.position, state: s.sharedPrior } }
    : m;
}
function issueMotion(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
  model: RelayModel | undefined,
  route: RelayStep[] | undefined,
) {
  const source = o.observation_ref,
    { active, state } = m.position;
  const actor = m.pending?.actor ?? route![0]!.actor;
  const steps: MotionInstruction[] = [];
  if (actor !== active) {
    if (remaining < 2 || !o.available_action_refs.includes('ACTION6')) return;
    steps.push({
      actor,
      input: 'ACTION6',
      before: pose(m.position),
      expected: motionOutcome(state, actor),
      ...(m.rebound ? { tracked: { before: state.subjects!, after: state.subjects! } } : {}),
      selection: true,
      from: state.actors[active]!,
      to: state.actors[actor]!,
      forecasts: [],
      targets: [],
      contrast: false,
    });
    return steps;
  }
  for (let i = 0; i < Math.min(route?.length ?? 1, 16, remaining); i++) {
    const step = route?.[i];
    if (step && step.actor !== active) break;
    const before = step?.before ?? state,
      input = m.pending?.input ?? step!.action;
    if (!o.available_action_refs.includes(input)) break;
    const projectionInput = m.assignment
      ? m.assignment.pair.trigger
      : m.phase
        ? m.phase.mirror?.trigger
        : (m.corner?.trigger ?? m.projectionInquiry?.trigger ?? 'ACTION5');
    const reflected =
      input === projectionInput
        ? model
          ? projectRelayReflection({ ...model, trigger: input }, before, actor)
          : step
        : undefined;
    if (reflected && !i && m.projectionInquiry && !m.reflection) {
      const mark = visibleTransferMark(m, rows, reflected.projected);
      if (mark === undefined) break;
      m.contour = mark;
    }
    if (input === projectionInput && (!reflected || i || !contours(m, rows, reflected.projected))) break;
    const reuse =
      reflected && m.projection?.replacement ? reuseProjection(m.projection, reflected, source) : undefined;
    if (reflected && m.projection?.replacement && !reuse) break;
    const forecasts = reflected
      ? [
          { model: 'inert', outcome: motionOutcome(before, actor) },
          { model: 'reflect', outcome: motionOutcome(reflected.after, actor) },
        ]
      : forecast(m, before, actor, input);
    const surfaceProbe =
      model && step && !reflected ? surfaceContrast(m, model, actor, input, before, step.after) : undefined;
    if (surfaceProbe === false) break;
    if (surfaceProbe) {
      if (i || forecasts.length !== 1) break;
      forecasts.push({ model: 'stationary', outcome: surfaceProbe.stationary });
    }
    if (m.pending && JSON.stringify(m.pending.forecasts) !== JSON.stringify(forecasts)) break;
    const intervention=m.review?.intervention;
    const discharge=intervention && step && ejection(step,intervention.cell,intervention.axis) ? intervention : undefined;
    if(discharge && step){
      if(i || forecasts.length!==1 || forecasts[0]!.outcome!==motionOutcome(before,actor))break;
      forecasts.push({model:'ejection',outcome:motionOutcome(step.after,actor)});
    }
    const extension = m.regression && model && step && !reflected && !surfaceProbe && forecasts.length === 1
      && forecasts[0]!.outcome !== motionOutcome(step.after, actor) ? transmission(model, step) : undefined;
    let transmissionTrial: typeof extension;
    if (extension) {
      const known = m.transmissions?.some(t => t.actor === actor && t.peer === extension.peer && t.count >= extension.count);
      const prediction = {model:'transmission', outcome:motionOutcome(step!.after, actor)};
      if (known) forecasts.splice(0, 1, prediction);
      else {
        forecasts.push(prediction);
        transmissionTrial = extension;
      }
    }
    const uncertain = new Set(forecasts.map((f) => f.outcome)).size > 1;
    // Never open a question on a frame that is only predicted by an earlier leg.
    if (uncertain && (i || !distinguish(source, input, forecasts))) break;
    const expected = step ? motionOutcome(step.after, actor) : forecasts[0]!.outcome;
    if (!forecasts.some((f) => f.outcome === expected)) break;
    const from = before.actors[actor]!,
      to = step?.after.actors[actor] ?? from;
    const changes = step
      ? (m.gates ?? []).flatMap((g) =>
          (g.group?.sites ?? [g.control])
            .filter((n) => coveredMotionSite(before, n) !== coveredMotionSite(step.after, n))
            .map((control) => ({ ...g, control })),
        )
      : [];
    // Releasing the upstream control can activate a second site by
    // displacing its load. Only the latter belongs to the pressure test.
    const contacts = discharge ? changes.filter(g=>g.cell!==discharge.cell) : changes;
    const change = contacts[0];
    if (contacts.some((g) => g.group) && contacts.some((g) => g.control !== change?.control)) break;
    let pressure: PressureTest | undefined;
    if (change?.group && step) {
      if (i) break;
      const tests: PressureTest[] = [];
      for (const g of contacts) {
        const t = g.group && pressureTest(g.group, g.cell, source, step);
        if (t) tests.push(t);
      }
      if (tests.length !== contacts.length) break;
      pressure = tests[0]!;
      if (tests.length > 1) pressure.peers = tests.slice(1);
    }
    const reverse = changes.find(
      (g) =>
        g.inverse &&
        !(m.assignment?.projected && m.assignment.pair.cell === g.cell) &&
        !m.phase?.confirmed.includes(g.cell) &&
        !m.phase?.mirror,
    );
    const probe = reverse && step && i === 0 ? phaseTest(m, reverse, rows, step) : undefined;
    if (reverse && !probe) break;
    const impulse = m.phase?.mirror && step && step.before.reflectors[0] !== step.after.reflectors[0];
    if (impulse && (i || !testImpulse(m, step!))) break;
    const release = changes.find(
      (g) => !g.inverse && coveredMotionSite(before, g.control) && (!g.group || g.group.open),
    );
    if (release && (i || (changes.length !== 1 && !pressure))) break;
    const changeKind = m.rebound && step && subjectChange(step);
    const trial = release && !discharge && releaseTrial(m, release, input);
    if (release && !trial && !discharge) break;
    steps.push({
      actor,
      input,
      ...((m.projectionInquiry || m.review?.source && m.rebound) && step ? { expectedPivot: step.after.reflectors[0] } : {}),
      ...(discharge ? {discharge:{...discharge}} : {}),
      ...(trial ? { trial } : {}),
      ...(pressure ? { pressure } : {}),
      ...(transmissionTrial ? {transmission:transmissionTrial} : {}),
      ...(surfaceProbe ? { surfaceProbe } : {}),
      ...(probe ? { phaseTest: probe } : {}),
      ...(impulse ? { impulse: step!.after.reflectors[0]! } : {}),
      ...(m.rebound
        ? {
            tracked: {
              before: before.subjects!,
              after: (step?.after ?? before).subjects!,
              ...(changeKind ? { kind: changeKind } : {}),
            },
          }
        : {}),
      ...(reuse ? { reuse: { reader: model ? ('motion' as const) : ('relay' as const), refs: reuse } } : {}),
      before: motionOutcome(before, actor),
      expected,
      selection: false,
      forecasts,
      contrast: uncertain || !!probe || !!impulse,
      targets: reflected?.projected ?? [],
      from,
      to,
    });
    if (
      uncertain ||
      !m.verified.includes(input) ||
      (m.projectionInquiry && step && before.reflectors[0] !== step.after.reflectors[0]) ||
      changes.length ||
      m.surfaces?.some((s) => !s.crossed && step?.after.actors.includes(s.cell))
    )
      break;
  }
  return steps.length ? steps : undefined;
}
function testedPressure(s: MotionInstruction, observed: string) {
  return (s.corner || s.reuse) && observed !== s.expected ? undefined : s.pressure;
}
function readReturn(m: MotionStudy, s: MotionInstruction, rows: NativeRows) {
  const t = s.contact;
  if (!t || t.cost !== 1) {
    const p = readMotion(m, rows);
    if (m.phase?.mirror) {
      const pivot = s.impulse ?? m.position.state.reflectors[0]!;
      if (!p || !mirrorVisible(m, rows, pivot, p.state.actors) || pose(p) !== s.expected) return {};
      p.state.reflectors = [pivot];
    }
    if (s.combined && (!p || pose(p) !== s.expected || !combinedReturn(m, rows, s, p.state))) return {};
    if (s.tracked && p?.state.subjects?.join() !== s.tracked.after.join()) return {};
    if (
      s.passage &&
      (!p ||
        pose(p) !== s.expected ||
        s.passage.supports.join() !== p.state.supports.join() ||
        (s.passage.afterSubjects && s.passage.afterSubjects.join() !== p.state.subjects?.join()) ||
        (s.passage.probe && s.passage.probe.prediction.join() !== p.state.subjects?.join()) ||
        !handoverObserved(s.passage.handover, p.state))
    )
      return {};
    return { p };
  }
  if (t.input !== s.input || t.link.control.cell !== s.to) return {};
  const p = readMotion({ ...m, corner: undefined }, rows);
  if (!p || pose(p) !== s.expected) return {};
  const effect = contactOutcome(m, t, p.state.actors[s.actor]!, rows);
  if (effect === 'stationary') return { p, effect };
  if (effect !== 'translation') return {};
  const pressure = contactPressure(m, t, s.actor, rows, p.state);
  return {
    p: { ...p, state: pressure?.after ?? { ...p.state, reflectors: [t.link.gap.cell] } },
    test: pressure?.test,
    effect,
  };
}
export function checkMotion(m: MotionStudy, s: MotionInstruction, rows: NativeRows, won: boolean) {
  if (won) return { matched: true, seal_prefix: true, reason: 'official_boundary' };
  const { p, test } = readReturn(priorLayers(m, s), s, rows);
  const matched =
    !!p &&
    (!s.sharedAfter || sameLayers(s.sharedAfter, p.state)) &&
    (s.expectedPivot === undefined || p.state.reflectors[0] === s.expectedPivot) &&
    (!s.corner || sameCorner(m, rows, s.corner.corner)) &&
    gateMatches(m, p.state, rows, test ?? testedPressure(s, pose(p))) &&
    (s.selection ? pose(p) === s.expected : s.forecasts.some((f) => f.outcome === pose(p)));
  return {
    matched,
    seal_prefix: !matched || s.selection || s.contrast,
    reason: !p
      ? 'missing_pose'
      : !matched
        ? 'motion_contradicted'
        : s.selection
          ? 'selection_observed'
          : 'motion_observed',
  };
}
export function reviseMotion(forecasts: Forecast[], before: string, after: string, outcome?: string) {
  const claims = forecasts.map((f) => ({
    id: f.model,
    needs: ['readable', 'transition'],
    tested: !!outcome,
    witness: f.outcome === outcome,
  }));
  return review({
    premises: { readable: !!outcome, transition: !!before && !!after && before !== after },
    claims,
    goal: claims[0]!.id,
    boundary: true,
    handled: false,
  });
}
// Preserve a previously measured motion when it is visible as a complete
// intermediate pose and one separate response follows it. C11 opens a
// question about the second change. It does not identify the cause.
export function laterMotion(
  m: MotionStudy,
  s: MotionInstruction,
  frames: readonly NativeRows[],
  final: Position,
  source: string,
) {
  if (s.selection || s.targets.length || s.contrast || final.active !== s.actor || frames.length < 2) return;
  const occupied = (p: Position, n: number) => p.state.actors.includes(n) || p.state.loads.includes(n);
  const changed = m.plates.filter((n) => occupied(m.position, n) !== occupied(final, n));
  if (changed.length !== 1) return;
  const site = changed[0]!;
  for (const [index, rows] of frames.entries()) {
    const stage = readMotion(m, rows);
    if (
      !stage ||
      pose(stage) !== s.expected ||
      stage.active !== final.active ||
      stage.state.actors.join() !== final.state.actors.join() ||
      stage.state.supports.join() !== final.state.supports.join() ||
      occupied(stage, site) !== occupied(final, site)
    )
      continue;
    const from = stage.state.loads.filter((n) => !final.state.loads.includes(n));
    const to = final.state.loads.filter((n) => !stage.state.loads.includes(n));
    if (
      from.length !== 1 ||
      to.length !== 1 ||
      !axes.includes(to[0]! - from[0]!) ||
      !m.position.state.loads.includes(from[0]!) ||
      from.includes(site) ||
      to.includes(site)
    )
      continue;
    const interval = m.latest + '>' + source;
    const q = expectationFor(
      'C11',
      source,
      ['intervention', s.input + '@' + site, interval],
      ['changement', from[0] + '>' + to[0], interval],
    );
    if (q)
      return {
        id: q.id,
        source,
        before: m.latest,
        index,
        site,
        from: from[0]!,
        to: to[0]!,
        intermediate: pose(stage),
      };
  }
}
export function recordMotion(
  m: MotionStudy,
  s: MotionInstruction,
  b: NativeObservation,
  a: NativeObservation,
  rows: NativeRows,
  frames: readonly NativeRows[] = [],
  first?: NativeRows,
) {
  const before = b.observation_ref,
    after = a.observation_ref,
    { p, test, effect } = readReturn(m, s, rows);
  if (
    !p &&
    m.rebound &&
    s.tracked &&
    !s.selection &&
    m.latest === before &&
    before !== after &&
    b.level_epoch === a.level_epoch &&
    pose(m.position) === s.before &&
    s.tracked.before.join() !== s.tracked.after.join()
  ) {
    const seen = readMotion(m, rows);
    if (seen?.active === s.actor && seen.state.subjects?.join() === s.tracked.before.join()) {
      const role = m.candidates[s.actor]?.[0];
      const kind = s.tracked.kind;
      if (m.subjectMemory)
        m.subjectMemory = {
          ...m.subjectMemory,
          proofs: m.subjectMemory.proofs.filter((t) => t.kind !== kind || t.role !== role),
        };
      delete m.rebound;
    }
  }
  // A legible stationary motif refutes the predicted displacement locally.
  // An unreadable frame or a different episode supplies no such evidence.
  if (
    !p &&
    s.passage?.beforeSubjects &&
    !s.selection &&
    m.passage?.subjects &&
    m.latest === before &&
    before !== after &&
    b.level_epoch === a.level_epoch &&
    pose(m.position) === s.before
  ) {
    const plan = m.passage,
      step = plan.route[0],
      kind = step && subjectChange(step),
      seen = readMotion(m, rows);
    if (
      kind &&
      step?.actor === s.actor &&
      step.action === s.input &&
      seen?.active === s.actor &&
      seen.state.subjects?.join() === s.passage.beforeSubjects.join() &&
      s.passage.beforeSubjects.length
    ) {
      const role = m.candidates[s.actor]![0]!;
      const mobile = plan.subjects!;
      mobile.proofs = mobile.proofs.filter((t) => t.kind !== kind || t.role !== role);
      m.subjectMemory = { appearance: mobile.appearance, proofs: [...mobile.proofs] };
    }
    delete m.passage;
  }
  if (
    m.latest !== before ||
    before === after ||
    a.level_epoch !== b.level_epoch ||
    !p ||
    pose(m.position) !== s.before ||
    (s.expectedPivot !== undefined && p.state.reflectors[0] !== s.expectedPivot) ||
    p.active !== s.actor
  ) {
    m.suspended = true;
    return;
  }
  if (s.trial) {
    const answer = observeRelease(m, s.trial, p.state, rows, after);
    if (!answer || s.input !== s.trial.operation) {
      m.suspended = true;
      return;
    }
    m.release = answer;
  }
  const pressure = test ?? testedPressure(s, pose(p));
  if ((s.corner && !sameCorner(m, rows, s.corner.corner)) || !gateMatches(m, p.state, rows, pressure)) {
    m.suspended = true;
    return;
  }
  const observed = pose(p);
  if (m.sharedRoute) {
    const planned = m.sharedRoute[0];
    if (!planned || observed !== s.expected || planned.actor !== s.actor ||
        (!s.selection && planned.action !== s.input) || !sameLayers(s.selection ? planned.before : planned.after, p.state)) {
      delete m.sharedRoute;
    } else if (!s.selection) {
      m.sharedRoute.shift();
      if (!m.sharedRoute.length) delete m.sharedRoute;
    }
    if (!m.sharedRoute) delete m.regression;
  }
  const independent = observed !== s.expected && separateReturn(m, s, p.state);
  if (m.shortened) {
    const planned = m.shortened[0];
    if (observed !== s.expected) delete m.shortened;
    else if (!s.selection) {
      if (planned?.actor === s.actor && planned.action === s.input) m.shortened.shift();
      else delete m.shortened;
    }
  }
  if (m.jointDestinations && !s.selection) {
    const planned = m.jointDestinations.route[0];
    if (observed === s.expected && planned?.actor === s.actor && planned.action === s.input)
      m.jointDestinations.route.shift();
    else m.jointDestinations.route = [];
  }
  if (s.selection) {
    if (observed !== s.expected) {
      m.suspended = true;
      return;
    }
  } else {
    delete m.pending;
    let forecasts = s.forecasts;
    const moving = p.state.actors[s.actor] !== m.position.state.actors[s.actor];
    if (!s.corner && !s.targets.length && moving && axes.includes(p.axis) && !m.verified.includes(s.input)) {
      const current = m.controls.find((d) => d.action === s.input)!,
        other = m.controls.find((d) => d.axis === p.axis)!;
      if (current !== other) {
        if (m.verified.includes(other.action)) {
          m.suspended = true;
          return;
        }
        [other.axis, current.axis] = [current.axis, other.axis];
        forecasts = forecast(m, m.position.state, s.actor, s.input);
      }
      m.verified.push(s.input);
      m.directions.push(after);
    }
    const later = !forecasts.some((f) => f.outcome === observed) && laterMotion(m, s, frames, p, after);
    if (later) m.later = later;
    // A changed interface can invalidate just one transferred role. Reopen
    // that actor only when another model explains the entire visible pose.
    if (
      m.jointDestinations &&
      m.inherited &&
      moving &&
      !later &&
      !forecasts.some((f) => f.outcome === observed)
    ) {
      const candidates = m.candidates.map((rs, i) => (i === s.actor ? [...motionModels] : rs));
      const alternatives = forecast({ ...m, candidates }, m.position.state, s.actor, s.input);
      if (alternatives.some((f) => f.outcome === observed)) {
        m.candidates = candidates;
        m.proofs[s.actor] = [];
        forecasts = alternatives;
      }
    }
    const decision = reviseMotion(forecasts, before, after, later ? later.intermediate : observed);
    const kept = decision.propose.keep;
    if(s.discharge && m.review){
      const intervention=m.review.intervention;
      if(!intervention || intervention.cell!==s.discharge.cell || intervention.axis!==s.discharge.axis ||
          kept.length!==1 || kept[0]!=='ejection'||observed!==s.expected||!s.sharedAfter||!sameLayers(s.sharedAfter,p.state)){
        m.review.stop='refuted';
        delete m.sharedRoute;
        delete m.regression;
      }else{
        intervention.source=after;
        m.review.stop='verified';
      }
    }
    if (s.transmission && !later && observed === s.expected && s.sharedAfter &&
        sameLayers(s.sharedAfter, p.state) && kept.length === 1 && kept[0] === 'transmission') {
      m.transmissions = [...(m.transmissions ?? []), {actor:s.actor, ...s.transmission, source:before, after}];
      m.proofs[s.actor]!.push(after);
    }
    if (s.surfaceProbe) {
      const probe = s.surfaceProbe,
        r = m.surfaceReading;
      if (
        !r ||
        probe.source !== before ||
        !r.pending.includes(probe.from) ||
        kept.length !== 1 ||
        later ||
        (observed !== s.expected && observed !== probe.stationary)
      ) {
        m.suspended = true;
        return;
      }
      r.pending = r.pending.filter((n) => n !== probe.from);
      if (observed === probe.stationary) r.fixed.push(probe.from);
      r.refs.push(before, after);
    } else if (s.corner) {
      if (kept.length !== 1) {
        m.suspended = true;
        return;
      }
      const c = s.corner.corner;
      if (s.corner.kind === 'image') {
        if (kept.includes('image')) {
          m.corner = { ...c, observed: after };
          m.reflection = after;
          m.contour = c.contour;
          m.arms = [c.arms];
          p.state.reflectors = [c.pivot];
        } else m.rejectedCorner = after;
      } else if (m.corner) {
        m.corner.tested = after;
        if (kept.includes('turn')) m.corner.exchange = s.actor;
      }
    } else if (s.targets.length) {
      if (kept.includes('reflect')) m.reflection = after;
      else {
        if (!s.reuse) delete m.reflection;
        m.suspended = true;
      }
    } else if (kept.length && kept.length < m.candidates[s.actor]!.length) {
      m.candidates[s.actor] = m.candidates[s.actor]!.filter((model) => kept.includes(model));
      m.proofs[s.actor]!.push(after);
    }
    if (!kept.length || (!s.corner && observed === s.before)) {
      m.rejected.push(relayTransitionKey(m.position.state, s.actor, s.input));
      // An unchanged pose rules out this local transition. It cannot
      // invalidate independently observed effects elsewhere.
      if (
        !kept.length &&
        !independent &&
        (observed !== s.before ||
          !m.inherited ||
          p.axis !== m.controls.find((d) => d.action === s.input)?.axis)
      )
        m.suspended = true;
    }
  }
  if (!m.suspended)
    for (const site of m.surfaces ?? []) {
      if (p.state.actors.includes(site.cell) && !site.crossed) site.crossed = after;
    }
  if (!m.suspended && observed === s.expected && (s.targets.length ||
      (s.sharedAfter && sameLayers(s.sharedAfter,p.state)))) rememberSurface(m, s, p.state, rows, a);
  if (!m.suspended && s.phaseTest && !recordPhase(m, s.phaseTest, s.actor, p.state, rows, a))
    m.suspended = true;
  if (!m.suspended && m.phase && (s.impulse || s.targets.length)) m.phase.refs.push(before, after);
  if (!m.suspended && pressure && !recordPressure(m, pressure, p.state, rows, after)) m.suspended = true;
  if (!m.suspended && s.contact && effect && m.corner) {
    m.contactResult = { source: before, after, outcome: effect, gateOpened: !!test };
    if (effect === 'translation') {
      const trace = traceContact(m, s.contact, frames, after, rows);
      if (trace) m.contactResult.trace = trace;
      const pivot = s.contact.link.gap.cell;
      m.corner = { ...m.corner, pivot, pixels: tile(m, rows, pivot) };
      // The old footprint may have concealed an obstacle.
      delete m.projection;
    }
  }
  if (!m.suspended)
    for (const gate of m.gates ?? []) {
      if (gate.group) continue;
      const held = coveredMotionSite(p.state, gate.control);
      if (held === coveredMotionSite(m.position.state, gate.control)) continue;
      if (held !== !!gate.inverse) gate.opened = after;
      else {
        gate.closed = after;
        delete gate.opened;
      }
    }
  if (!m.suspended) {
    const next = trackProjection(
      m.projection,
      m.position.state,
      p.state,
      s.input,
      s.targets,
      before,
      after,
      s.corner?.kind === 'turn'
        ? s.corner.refs
        : m.candidates[s.actor]?.[0] === 'exchange'
          ? m.proofs[s.actor]!
          : [],
    );
    if (next) m.projection = next;
    else delete m.projection;
  }
  if (s.passage) {
    const plan = m.passage,
      step = plan?.route[0];
    if (
      !plan ||
      !step ||
      m.suspended ||
      s.passage.source !== plan.source ||
      step.actor !== s.actor ||
      (!s.selection && step.action !== s.input)
    ) {
      delete m.passage;
      m.suspended = true;
    } else if (!s.selection) {
      if (s.passage.handover.length || step.after.supports.length > step.before.supports.length)
        plan.refs.push(after);
      const probe = s.passage.probe;
      if (
        probe &&
        plan.subjects &&
        probe.before === before &&
        probe.input === s.input &&
        expectationFor(
          'C11',
          after,
          ['intervention', s.input, before + '/' + after],
          ['changement', probe.kind + '/' + JSON.stringify(probe.prediction), before + '/' + after],
        )
      ) {
        const { kind, input, role } = probe;
        plan.subjects.proofs.push({ kind, input, role, before, after });
        m.subjectMemory = { appearance: plan.subjects.appearance, proofs: [...plan.subjects.proofs] };
        plan.refs = [...new Set([...plan.refs, before, after])];
      }
      plan.route.shift();
      if (!plan.route.length) delete m.passage;
    }
  }
  const plan = m.assignment;
  if (!m.suspended && plan && !s.selection) {
    const pair = plan.pair;
    if (s.combined) {
      plan.projected = after;
      plan.pair.refs.push(before, after);
      m.gates!.push({ ...coveredGate(pair, before), closed: after });
      m.plates.push(pair.release);
      m.floor.push(pair.cell);
      m.arms.push([...m.arms[0]!]);
      delete m.reflection;
    } else {
      const next = plan.route[0];
      if (
        !next ||
        next.actor !== s.actor ||
        next.action !== s.input ||
        observed !== s.expected ||
        next.after.supports.join() !== p.state.supports.join()
      ) {
        m.suspended = true;
      } else {
        plan.route.shift();
        if (
          plan.projected &&
          !plan.released &&
          coveredMotionSite(m.position.state, pair.release) &&
          !coveredMotionSite(p.state, pair.release)
        ) {
          plan.released = after;
          pair.refs.push(before, after);
        }
      }
    }
  }
  if (!m.suspended && m.crossing?.route.length && !s.selection) {
    const expected = m.crossing.route[0]!;
    if (
      expected.action !== s.input ||
      expected.actor !== s.actor ||
      observed !== s.expected ||
      expected.after.supports.join() !== p.state.supports.join() ||
      expected.after.subjects?.join() !== p.state.subjects?.join()
    ) {
      delete m.crossing;
    } else {
      m.crossing.route.shift();
      if (s.pressure || s.tracked?.kind || s.surfaceProbe) m.crossing.refs.push(after);
    }
  }
  if (!m.suspended && (s.passage?.handover.length || m.handovers?.length)) {
    const sample = {
      shape: m.shape,
      before,
      after,
      prior: m.position.state,
      actual: p.state,
      first,
      frames,
      last: rows,
    };
    for (const watch of m.handovers ?? []) {
      const lost = continueHandover(watch, sample);
      if (lost && m.passage?.sites.includes(watch.change.site)) delete m.passage;
    }
    for (const change of s.passage?.handover ?? []) {
      const outputs = (m.gates ?? [])
        .filter((g) =>
          g.group
            ? g.group.sites.includes(change.site) &&
              pressureRequirements(g.group)?.mandatory.includes(change.site)
            : g.control === change.site && !g.inverse && !!g.opened,
        )
        .map(({ cell, rim, accent }) => ({ cell, rim, accent }));
      const watch = startHandover(sample, change, outputs);
      if (!watch) continue;
      m.handovers = [...(m.handovers ?? []).filter((t) => t.change.site !== change.site), watch];
      // Only plans relying on the interrupted contact lose their suffix.
      if (watch.evidence.continuity === 'contradicted' && m.passage?.sites.includes(change.site))
        delete m.passage;
    }
  }
  if (m.review?.evidence && !m.rebound && !m.suspended && observed===s.expected)
    followUnbound(m,modelFor(m,m.candidates.map(cs=>cs[0]!)),s,rows,after);
  m.position = { state: p.state, active: p.active };
  m.latest = after;
}

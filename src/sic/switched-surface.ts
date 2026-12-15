import { surfaceChoiceRationale } from './choice-route-rationales.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { blockedRouteStep, rememberRouteRefusal, type RouteRefusals } from './route-refusals.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions, nextPlanMilestone } from './plan-step.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { emptySurfaceMemory, measureSurface, observedPassageContinuation, observedSurfacePassage, planSurfaceRoute, preferredPassageContext, rememberSurface, rememberSurfaceStep,
  sameSurfaceAddress, surfaceDirections, surfacePoint, surfaceStepCurrent,
  type SurfaceMemory, type SurfacePassageEvidence, type SurfacePlan, type SurfaceRoles, type SurfaceRoute, type SurfaceView } from './observed-surfaces.ts';

export const switchedSurfaceId = 'sic_switched_surface';
export const learnSwitchedSurfaceId = 'sic_follow_observed_surface_change';
const directions = surfaceDirections;
type Direction = typeof directions[number];
type Part = ReturnType<typeof geometricComponents>[number];
type Mark = { point: NativePoint; color: number; box: NativeBox };
type Model = { epoch: number; actor: Mark; peer: Mark; ground: number; gates: NativePoint[]; pitch: number; refs: string[]; blocked: RouteRefusals;
  entry: { gate: NativePoint; outside: NativePoint } | null; count: number };
type Scene = { model: Model; actor: Mark; peer: Mark | null; context: string; ground: number };
type Step = { direction: Direction; at: NativePoint; floor: boolean };
type SurfaceWitness = { epoch: number; score: number; roles: SurfaceRoles; refs: string[] };
type LearnedSurfaces = { epoch: number; memory: SurfaceMemory; refs: string[] };
type Transfer = { view: SurfaceView; plan: SurfacePlan; walk: SurfacePlan[]; local: LearnedSurfaces; roles: SurfaceRoles };
type Proposal = NativeProposal & ({ scene: Scene; step: Step; walk?: Step[]; needId: string; transfer?: never }
  | { transfer: Transfer; needId: string });
const point = ([x, y]: NativeBox): NativePoint => [x, y];
const key = (a: NativePoint) => a.join(',');
const equal = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const distance = (a: NativePoint, b: NativePoint) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const shift = ([x, y]: NativePoint, [, dx, dy]: Direction, n: number): NativePoint => [x + dx * n, y + dy * n];
const asMark = (p: Part): Mark => ({ point: point(p.bbox), color: p.color, box: p.bbox });
const square = (p: Part, n: number) => width(p.bbox) === n && height(p.bbox) === n && p.area === n * n;

function underlay(rows: NativeRows, [x, y]: NativePoint, n: number): number | null {
  const a = rows[y]?.[x];
  if (a === undefined || !rows[y + n - 1] || x < 0
    || !Array.from({ length: n }, (_, dy) => rows[y + dy]!.slice(x, x + n)).every(row => row.length === n && row.every(color => color === a))) return null;
  return a;
}

function initial(parts: Part[], rows: NativeRows, epoch: number): Model | null {
  const candidates: Model[] = [];
  const repeated = parts.filter(p => square(p, 4));
  for (const ground of new Set(repeated.map(p => p.color))) {
    const repeats = repeated.filter(p => p.color === ground);
    const pitch = width(repeats[0]!.bbox) + 1, [x, y] = point(repeats[0]!.bbox);
    const aligned = repeats.filter(p => (p.bbox[0] - x) % pitch === 0 && (p.bbox[1] - y) % pitch === 0);
    if (aligned.length < 20 || aligned.length * 4 < repeats.length * 3) continue;
    const marks = parts.filter(p => square(p, 2) && (p.bbox[0] - x - 1) % pitch === 0 && (p.bbox[1] - y - 1) % pitch === 0);
    if (marks.length !== 2 || marks[0]!.color === marks[1]!.color) continue;
    const frames = parts.filter(p => width(p.bbox) === pitch + 1 && height(p.bbox) === pitch + 1 && p.area === 4 * pitch
      && p.mask.filter(([x, y]) => x === 0 || y === 0 || x === pitch || y === pitch).length >= 3 * pitch);
    const groups = new Map<number, Part[]>();
    for (const p of frames) groups.set(p.color, [...groups.get(p.color) ?? [], p]);
    const banks = [...groups.values()].filter(group => group.length >= 3);
    if (banks.length !== 1) continue;
    const gates: NativePoint[] = banks[0]!.map(p => [p.bbox[0] + 2, p.bbox[1] + 2]);
    const [a, b] = marks.map(asMark) as [Mark, Mark];
    const first = (m: Mark) => Math.min(...gates.map(g => distance(g, m.point)));
    if (first(a) === first(b) && a.point[1] !== b.point[1]) continue;
    const [actor, peer] = first(a) <= first(b) ? [a, b] : [b, a];
    if (first(actor) !== pitch || first(peer) !== pitch) continue;
    const support = rows[actor.point[1] - 1]?.[actor.point[0]];
    if (support === undefined || support === ground) continue;
    candidates.push({ epoch, actor, peer, ground: support, pitch, gates, refs: [], blocked: [], entry: null, count: 0 });
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function sceneFor(rows: NativeRows, prior: Model | null, epoch: number): Scene | null {
  const parts = geometricComponents(rows);
  const model = prior ?? initial(parts, rows, epoch);
  if (!model) return null;
  const marks = (m: Mark) => parts.filter(p => square(p, 2) && p.color === m.color
    && (p.bbox[0] - m.point[0]) % model.pitch === 0 && (p.bbox[1] - m.point[1]) % model.pitch === 0);
  const actor = marks(model.actor), peer = marks(model.peer);
  if (actor.length !== 1 || peer.length > 1) return null;
  const a = asMark(actor[0]!);
  return { model, actor: a, peer: peer.length ? asMark(peer[0]!) : null, context: peer.length ? 'target-visible' : 'target-hidden', ground: model.ground };
}

function acquiredScene(rows: NativeRows, ref: string, epoch: number, execution: NativeExecution | undefined): Scene | null {
  const receipt = execution?.readPriorDirectionalScene?.(prior => sceneFor(prior, null, epoch));
  if (!receipt || receipt.afterRef !== ref || receipt.levelEpoch !== epoch || !receipt.scene.peer) return null;
  const { scene: before } = receipt;
  const step = directions.find(([command]) => command === receipt.command);
  if (!step) return null;
  const next = sceneFor(rows, before.model, epoch);
  if (!next || next.peer || !equal(next.actor.point, shift(before.actor.point, step, before.model.pitch))
    || !before.model.gates.some(gate => equal(gate, next.actor.point))) return null;
  const model: Model = { ...before.model, refs: [receipt.beforeRef, ref], count: 1,
    entry: { gate: next.actor.point, outside: before.actor.point } };
  return { ...next, model };
}

function floorAt(rows: NativeRows, [x, y]: NativePoint, ground: number): boolean {
  const surrounds = [rows[y - 1]?.[x], rows[y + 2]?.[x], rows[y]?.[x - 1], rows[y]?.[x + 2]];
  return underlay(rows, [x, y], 2) === ground || surrounds.filter(color => color === ground).length >= 3;
}

function pickPath(rows: NativeRows, scene: Scene): Step[] | null {
  const { model, actor, peer, ground, context } = scene;
  const { pitch, blocked } = model;
  const start = actor.point, target = peer?.point ?? model.peer.point;
  const isGate = (p: NativePoint) => model.gates.some(g => equal(g, p));
  const options = (p: NativePoint) => directions.flatMap(direction => {
    if (blockedRouteStep(blocked, p, direction[0], context)) return [];
    const at = shift(p, direction, pitch);
    if (!peer && model.entry && equal(p, model.entry.gate) && equal(at, model.entry.outside)) return [];
    const [x, y] = at;
    const floor = floorAt(rows, at, ground);
    if (!rows[y + 1] || x < 0 || x + 1 >= rows[y + 1]!.length) return [];
    return [{ direction, at, floor }];
  });
  if (peer && distance(start, target) === pitch) return options(start).filter(s => equal(s.at, target)).slice(0, 1);
  if (peer) {
    return options(start).filter(s => isGate(s.at)).sort((a, b) => distance(a.at, target) - distance(b.at, target)).slice(0, 1);
  }

  const exits = model.gates.filter(g => distance(g, target) === pitch && (!model.entry || !equal(model.entry.gate, g)));
  const towardExit = (p: NativePoint) => Math.min(...exits.map(g => distance(p, g)));
  const queue: { at: NativePoint; steps: Step[] }[] = [{ at: start, steps: [] }];
  const seen = new Set([key(start)]);
  for (const entry of queue) {
    const next = options(entry.at).filter(s => !seen.has(key(s.at)) && (s.floor || isGate(s.at)));
    next.sort((a, b) => towardExit(a.at) - towardExit(b.at) || distance(a.at, target) - distance(b.at, target));
    for (const step of next) {
      const steps = [...entry.steps, step];
      if (exits.some(g => equal(g, step.at)) && equal(shift(step.at, step.direction, pitch), target)) return steps;
      if (!step.floor || isGate(step.at)) continue;
      seen.add(key(step.at));
      queue.push({ at: step.at, steps });
    }
  }
  return options(start).sort((a, b) => Number(isGate(a.at)) - Number(isGate(b.at))
    || Number(b.floor) - Number(a.floor) || towardExit(a.at) - towardExit(b.at)).slice(0, 1);
}

function calibrateSurface(model: Model, rows: NativeRows): SurfaceRoles | null {
  const { actor, peer, pitch, ground: support } = model, [x, y] = actor.point;
  const origin: NativePoint = [(x - 1) % pitch, (y - 1) % pitch];
  const gap = rows[origin[1] - 1]?.[origin[0] - 1];
  if (gap === undefined || gap === support) return null;
  return { actor: actor.color, goal: peer.color, origin, pitch, gap, support };
}

const sprite = ([x, y]: NativePoint): NativeBox => [x + 1, y + 1, x + 2, y + 2];
const boardPosition = ([x, y]: NativePoint) => `(${x}, ${y})`;
const squarePosition = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;

function explainPassageChoice(route: SurfaceRoute) {
  if (route.goal && route.probe) return `The projected route to the destination uses an opening at ${squarePosition(route.probe.focus.cell)} with an opposite-facing counterpart at the same position on a mapped surface. The crossing is still a hypothesis.`;
  const choice = route.probeChoice;
  if (!choice) return '';
  const evidence = route.preferred
    ? `Earlier crossings ${route.preferredContext ? 'with mapped floor immediately beyond the opening' : 'where the mapped floor ends at the opening'} revealed another exit or the destination. SIC gives this kind of approach priority.`
    : 'The destination is still disconnected on the current map.';
  if (choice.crossings === 1) return `${evidence} This is the only untested crossing reachable on the map.`;
  const compared = route.preferred ? choice.preferred : choice.crossings;
  const returning = !route.preferred && choice.reversals > 0;
  const context = route.preferred ? ' with that approach' : '';
  const ranking = compared === 1 ? 'This is the only reachable crossing with that approach.'
    : choice.tied > 1 ? `${choice.tied} of ${compared} crossings${context} tie for the ${returning ? 'lowest route cost' : 'shortest approach'}. SIC tests the first one found by the route search.`
      : `SIC chose the ${returning ? 'lowest-cost route' : 'shortest approach'} among ${compared} crossings${context}.`;
  const reversal = returning ? ' A crossing back through an opening counts as four extra walking moves in this comparison.' : '';
  return `${evidence} ${ranking}${reversal}`;
}

function explainSurfaceStep(route: SurfaceRoute, step: SurfacePlan, index: number) {
  const milestone = nextPlanMilestone(route.steps, index, leg => leg.kind !== 'move');
  const opening = milestone?.step ?? route.probe;
  const distance = (moves: number) => `${moves} ${moves === 1 ? 'move' : 'moves'}`;
  const purpose = explainPassageChoice(route);
  if (!step.expected) return {
    why: [purpose, `Test the opening at ${squarePosition(step.focus.cell)} to find where it leads.`].filter(Boolean).join(' '),
    expected: 'Check whether the controlled piece arrives on a different surface and what is reachable from there.',
  };
  const target = squarePosition(step.expected.cell);
  return step.kind === 'linked' ? {
    why: `An earlier crossing showed where the opening at ${squarePosition(step.focus.cell)} leads. This transfer follows ${route.goal && !route.probe
      ? 'the shortest mapped route to the destination.' : 'a verified link on the approach to the next crossing.'}${purpose ? ` ${purpose}` : ''}`,
    expected: `The controlled piece should cross and appear at ${target} on that surface.`,
  } : {
    why: opening
      ? `Follow the mapped cells toward the ${opening.kind === 'probe' ? 'untested' : 'linked'} opening at ${squarePosition(opening.focus.cell)}${milestone ? `, ${distance(milestone.moves)} away including the crossing` : ''}.${purpose ? ` ${purpose}` : ''}`
      : `The shortest mapped route to the destination has ${distance(route.length - index)} left. This step stays on the current surface.`,
    expected: `The controlled piece should reach ${target} on the current surface.`,
  };
}

function explainInitialStep(scene: Scene, step: Step, index: number) {
  const destination = scene.peer?.point ?? scene.model.peer.point;
  if (scene.peer && equal(step.at, destination)) return {
    why: 'The visible destination marker is one square away. Test whether reaching its square completes the level.',
    expected: `Look for the controlled piece at the marker's board position ${boardPosition(destination)} and check the score.`,
  };
  if (scene.model.gates.some(gate => equal(gate, step.at))) return {
    why: scene.peer ? 'Of the adjacent openings, this one is nearest to the visible destination marker.'
      : distance(step.at, destination) === scene.model.pitch
        ? 'The destination marker was last seen near this opening. Test whether crossing here brings it back into view.'
        : 'The opening is reachable from the current square. Test where it leads.',
    expected: 'Compare the surface and the position of the controlled piece after entering the opening.',
  };
  if (!step.floor) return { why: 'The next stretch of the route is uncertain. Test whether this adjacent square can be entered.',
    expected: `Check whether the controlled piece reaches board position ${boardPosition(step.at)}.` };
  return { why: index > 0 ? 'Continue toward the opening near the last observed position of the destination marker.'
    : 'Follow the visible surface toward an opening near the last observed destination marker.',
  expected: `The controlled piece should reach board position ${boardPosition(step.at)}.` };
}

export function createSicSwitchedSurface(family = switchedSurfaceId, transferObservedSurface = false): NativeFamily<Proposal> {
  const learns = family === learnSwitchedSurfaceId;
  let model: Model | null = null;
  let ascertained: { epoch: number; roles: SurfaceRoles; ref: string } | null = null;
  let witness: SurfaceWitness | null = null;
  let mapped: LearnedSurfaces | null = null;
  let passageEvidence: SurfacePassageEvidence[] = [];
  let decide: NativeProgramHandle | undefined;
  function rememberContinuation(first: SurfaceView, second: SurfaceView, command: string, beforeRef: string, afterRef: string) {
    const sample = observedPassageContinuation(first, second, command, afterRef);
    const scope = beforeRef.split(':epoch:', 1)[0]!;
    if (sample && !passageEvidence.some(item => item.throughSupport === sample.throughSupport && item.onward === sample.onward
      && item.refs.every(ref => ref.split(':epoch:', 1)[0] === scope)))
      passageEvidence.push({ ...sample, refs: [beforeRef, afterRef] });
  }
  function retainPublicPassage(before: NativeObservation, after: NativeObservation, command: NativeCommand,
    first: NativeRows, second: NativeRows): boolean {
    if (!witness || witness.epoch !== before.level_epoch || witness.score !== before.levels_completed
      || before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed
      || before.state !== after.state || after.revision <= before.revision
      || before.available_action_refs.includes('ACTION6') || after.available_action_refs.includes('ACTION6')
      || !directions.every(([ref]) => before.available_action_refs.includes(ref) && after.available_action_refs.includes(ref))) return false;
    const scope = before.observation_ref.split(':epoch:', 1)[0]!;
    if (scope !== after.observation_ref.split(':epoch:', 1)[0] || !witness.refs.length
      || witness.refs.some(ref => ref.split(':epoch:', 1)[0] !== scope)) return false;
    const view = measureSurface(first, witness.roles), next = measureSurface(second, witness.roles);
    const plan = view && next && observedSurfacePassage(view, next, command.action_ref);
    if (!view || !next || !plan) return false;
    rememberContinuation(view, next, command.action_ref, before.observation_ref, after.observation_ref);
    const prior = mapped?.epoch === before.level_epoch ? mapped : null;
    const memory = rememberSurface(prior?.memory ?? emptySurfaceMemory(), view);
    mapped = { epoch: before.level_epoch, memory: rememberSurfaceStep(memory, view, next, plan),
      refs: [...new Set([...(prior?.refs ?? witness.refs), before.observation_ref, after.observation_ref])].slice(-8) };
    return true;
  }
  function rememberCrossing(before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows, scene: Scene) {
    if (!scene.peer) return;
    const next = sceneFor(second, scene.model, before.level_epoch);
    if (!next || next.peer) return;
    const roles = calibrateSurface(scene.model, first);
    const a = roles && measureSurface(first, roles), b = roles && measureSurface(second, roles);
    if (roles && a && b && a.address.floor !== b.address.floor) {
      ascertained = { epoch: before.level_epoch, roles, ref: after.observation_ref };
    }
  }
  return {
    id: family,
    observePublicOutcome(before, after, command, first, second) {
      if (retainPublicPassage(before, after, command, first, second)) return;
      if (!learns || !transferObservedSurface || before.level_epoch !== after.level_epoch || before.frame_hash === after.frame_hash
        || before.available_action_refs.includes('ACTION6') || !directions.every(([ref]) => before.available_action_refs.includes(ref))
        || !directions.some(([ref]) => ref === command.action_ref)
        || ascertained?.epoch === before.level_epoch) return;
      const scene = sceneFor(first, null, before.level_epoch);
      if (scene) rememberCrossing(before, after, first, second, scene);
    },
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (witness?.epoch !== observation.level_epoch || witness.score !== observation.levels_completed) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal?.transfer ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !directions.every(([ref]) => observation.available_action_refs.includes(ref))
        || observation.available_action_refs.includes('ACTION6')) return null;
      const ref = observation.observation_ref;
      if (witness?.epoch === observation.level_epoch && witness.score === observation.levels_completed) {
        const { roles, refs } = witness, view = measureSurface(rows, roles);
        if (view) {
          const prior = mapped?.epoch === observation.level_epoch ? mapped : null;
          const memory = rememberSurface(prior?.memory ?? emptySurfaceMemory(), view);
          const scope = ref.split(':epoch:', 1)[0]!;
          const cases = passageEvidence.filter(item => item.refs.every(value => value.split(':epoch:', 1)[0] === scope));
          const preference = preferredPassageContext(cases);
          const route = planSurfaceRoute(memory, view.address, remaining, maximumCommittedActions, preference);
          const walk = route.steps, plan = walk[0];
          if (plan) {
            const local = { epoch: observation.level_epoch, memory, refs: prior?.refs ?? refs };
            const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs,
              ...(preference === null ? [] : cases.flatMap(item => item.refs))].filter(value => value !== ref))];
            const mode = execution?.reasoningMode ?? 'solving';
            const actions = walk.map(step => ({ action_ref: directions[step.direction][0], data: {} })), action = actions[0]!;
            const offer = { input: action.action_ref, expected: plan.expected?.cell ?? plan.focus.cell, evidence };
            const navigation = resolveNavigationPrimitives({ mode, evidence, probe: plan.kind === 'probe' ? offer : null,
              access: plan.kind !== 'probe' ? offer : null, interaction: null });
            const strategy = navigation.selected?.id;
            if (!strategy) return null;
            const situation = plan.kind === 'probe' ? 'Test a passage whose arrival is still unknown'
              : plan.kind === 'linked' ? 'Cross using a passage located on both surfaces'
                : 'Move through a visible cell toward the next passage or destination';
            const parent = 'G_official_completion';
            const objective = { kind: 'reach_target_across_observed_surfaces', scope: ref.split(':revision:', 1)[0]!,
              subjects: ['controlled_sprite', 'observed_surfaces', 'destination'], parentObjective: parent,
              satisfactionContract: 'verify_surface_transitions_and_official_progress' };
            const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
            const id = `mapped-surface:${need.id}`;
            return { status: 'proposed', kind: family, actions, transfer: { view, plan, walk, local, roles }, needId: need.id,
              binding: { observation_ref: ref, level_epoch: observation.level_epoch },
              steps: actions.map((action, index) => ({ action, expected_after: walk[index]!.expected,
                resolutionExplanation: { ...explainSurfaceStep(route, walk[index]!, index), choice: surfaceChoiceRationale({ kind: walk[index]!.kind,
                  from: walk[index - 1]?.expected ?? view.address, target: walk[index]!.focus, expected: walk[index]!.expected, route,
                  remaining: route.length - index, model: memory, goal: route.goal, probe: route.probe, preferred: route.preferred,
                  preferredContext: route.preferredContext, probeChoice: route.probeChoice, preferenceEvidence: cases }, evidence) } })),
              sicSituationCard: { strategy, need: 'Reach the destination across the observed surfaces', situation, agenda: navigation.entries, mode,
                triggerCard: navigation.card, evidence, actor: sprite(surfacePoint(roles, view.address.cell)),
                focus: view.surface.goal ? sprite(surfacePoint(roles, view.surface.goal)) : null, landing: sprite(surfacePoint(roles, plan.focus.cell)) },
              question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
              compositions: [{ id, observed: false, open_question: situation, relations: [`contributes_to:${parent}`] }],
              sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
              bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
                preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
          }
        }
      }
      const prior = model?.epoch === observation.level_epoch ? model : null;
      const scene = learns && !prior ? acquiredScene(rows, ref, observation.level_epoch, execution)
        : sceneFor(rows, prior, observation.level_epoch);
      if (!scene || scene.model.count >= 24) return null;
      const path = pickPath(rows, scene), step = path?.[0];
      if (!step) return null;
      const memory = scene.model;
      const evidence: [string, ...string[]] = [ref, ...memory.refs.filter(value => value !== ref)];
      const mode = execution?.reasoningMode ?? 'exploration';
      const action = { action_ref: step.direction[0], data: {} };
      const offer = { input: action.action_ref, expected: step.at, evidence };
      const contact = !!scene.peer && equal(step.at, scene.peer.point);
      const routeSupported = memory.refs.length > 0 && step.floor && !contact;
      const facts = { eligibleProbe: !routeSupported, routeSupported, knownInteraction: false, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = routeSupported ? 'P07' : 'P05';
      if (learns && decision?.result !== primitive) return null;
      const navigation = learns ? null : resolveNavigationPrimitives({
        mode, evidence, probe: !memory.refs.length || !step.floor && !contact ? offer : null,
        access: memory.refs.length && step.floor && !contact ? offer : null, interaction: contact ? offer : null,
      });
      const strategy = learns ? primitive : navigation?.selected?.id;
      if (!strategy) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'reach_peer_across_alternate_surface', scope: ref.split(':revision:', 1)[0]!,
        subjects: [key(memory.peer.point)], parentObjective: parent, satisfactionContract: 'official_progress_after_peer_contact' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = switchedSurfaceId + ':' + need.id;
      const [x, y] = step.at;
      const situation = contact ? 'Test contact with the visible target'
        : strategy === 'P05' ? 'Test access through the visible opening'
          : 'Use the current surface to reach the last observed target position';
      const walk: Step[] = [];
      if (routeSupported && !scene.peer) for (const leg of path!.slice(0, Math.min(remaining, maximumCommittedActions, 24 - memory.count))) {
        if (!leg.floor || memory.gates.some(gate => equal(gate, leg.at))) break;
        walk.push(leg);
      }
      const actions = walk.length > 1 ? walk.map(leg => ({ action_ref: leg.direction[0], data: {} })) : [action];
      return {
        status: 'proposed', kind: family, scene, step, needId: need.id,
        ...(walk.length > 1 ? { walk } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: actions.map((action, index) => ({ action, expected_after: walk[index]?.at ?? step.at,
          resolutionExplanation: { ...explainInitialStep(scene, walk[index] ?? step, index), choice: surfaceChoiceRationale({ kind: 'initial',
            targetVisible: !!scene.peer, contact: !!scene.peer && equal((walk[index] ?? step).at, scene.peer.point),
            gate: memory.gates.some(gate => equal(gate, (walk[index] ?? step).at)),
            nearRememberedTarget: distance((walk[index] ?? step).at, memory.peer.point) === memory.pitch, floor: (walk[index] ?? step).floor,
            from: walk[index - 1]?.at ?? scene.actor.point, target: scene.peer?.point ?? memory.peer.point, expected: (walk[index] ?? step).at,
            route: path, remaining: path!.length - index, model: memory }, evidence) } })),
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Reach the target through the available surface', situation, evidence, agenda: navigation?.entries ?? [],
          mode, triggerCard: navigation?.card ?? decision?.receipt.workflow, actor: scene.actor.box, focus: scene.peer?.box ?? null,
          landing: [x, y, x + 1, y + 1] },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      if (proposal.transfer) {
        const { roles, view, walk, local } = proposal.transfer, step = walk[index];
        const current = measureSurface(packet.frame_rows, roles), expected = index ? walk[index - 1]?.expected : view.address;
        const admitted = !!step && !!current && !!expected && sameSurfaceAddress(current.address, expected)
          && proposal.binding?.level_epoch === observation.level_epoch
          && (index > 0 || proposal.binding?.observation_ref === observation.observation_ref)
          && surfaceStepCurrent(current, local.memory, step);
        return { admitted, reason: admitted ? 'measured_surface_prefix_open' : 'observed_surface_route_changed' };
      }
      if (index > 0 && !proposal.transfer && proposal.walk) {
        const { scene, walk } = proposal, current = sceneFor(packet.frame_rows, scene.model, observation.level_epoch);
        const admitted = scene.model.epoch === observation.level_epoch && !!current && current.context === scene.context
          && equal(current.actor.point, walk[index - 1]!.at) && floorAt(packet.frame_rows, walk[index]!.at, current.ground);
        return { admitted, reason: admitted ? 'measured_surface_path_open' : 'alternate_surface_context_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'alternate_surface_step_bound' : 'alternate_surface_context_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.transfer) {
        const { walk, roles } = proposal.transfer, plan = walk[index]!, previous = measureSurface(first, roles), next = measureSurface(second, roles);
        const crossed = !!previous && !!next && next.address.floor !== previous.address.floor;
        const matched = !!next && (plan.expected ? sameSurfaceAddress(plan.expected, next.address)
          : crossed && equal(next.address.cell, plan.focus.cell));
        const observed = next && previous ? crossed
          ? `The opening led to a different surface. The controlled piece appeared at ${squarePosition(next.address.cell)}.`
            + (next.surface.goal ? ' The destination marker is visible there.' : '')
          : sameSurfaceAddress(previous.address, next.address) ? 'The controlled piece stayed on the same square and surface.'
            : `The controlled piece reached ${squarePosition(next.address.cell)} on the same surface.` : undefined;
        return { matched, ...(observed ? { observed } : {}), seal_prefix: !matched || plan.expected === null || index + 1 >= proposal.actions.length, reason: crossed
          ? 'passage_and_arrival_surface_observed' : matched ? 'observed_surface_step' : 'record_surface_prediction_difference' };
      }
      const next = sceneFor(second, proposal.scene.model, before.level_epoch);
      const step = proposal.walk?.[index] ?? proposal.step;
      const matched = !!next && equal(next.actor.point, step.at);
      const observed = next ? `The controlled piece is at board position ${boardPosition(next.actor.point)}.`
        + (next.context !== proposal.scene.context ? ` The destination marker ${next.peer ? 'came back into view' : 'left view'}.` : '') : undefined;
      return { matched, ...(observed ? { observed } : {}), seal_prefix: !matched || next?.context !== proposal.scene.context || index + 1 >= proposal.actions.length,
        reason: !matched ? 'surface_refused_predicted_step'
        : next?.context !== proposal.scene.context ? 'piece_moved_and_surface_changed' : 'piece_at_predicted_tile' };
    },
    record(before, after, _action, first, second, proposal, index, frames = []) {
      if (proposal.transfer) {
        if (after.levels_completed > before.levels_completed && witness) {
          witness = { ...witness, epoch: after.level_epoch, score: after.levels_completed,
            refs: [...(mapped?.epoch === before.level_epoch ? mapped.refs : proposal.transfer.local.refs).slice(-4), after.observation_ref] };
          const { roles, local, walk } = proposal.transfer, expected = walk[index]?.expected;
          const target = expected && local.memory.floors[expected.floor]?.goal;
          if (expected && target && equal(expected.cell, target)) {
            const resolutionCompletion = observedCompletionFrame(frames, [0, 0, first[0]!.length - 1, first.length - 1], frame => {
              const view = measureSurface(frame, roles);
              return !!view && sameSurfaceAddress(view.address, expected);
            });
            if (resolutionCompletion) return { events: [], resolutionCompletion,
              reviewEvidence: `The winning animation shows the controlled piece on the destination square at ${squarePosition(target)} on the surface where the marker was observed.` };
          }
          return { events: [] };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const { local, walk, roles } = proposal.transfer, view = measureSurface(first, roles), next = measureSurface(second, roles);
        const prior = mapped?.epoch === before.level_epoch ? mapped : local;
        if (view && next) rememberContinuation(view, next, _action.action_ref, before.observation_ref, after.observation_ref);
        if (view && next) mapped = { epoch: local.epoch,
          memory: rememberSurfaceStep(rememberSurface(prior.memory, view), view, next, walk[index]!),
          refs: [...prior.refs.slice(-6), before.observation_ref, after.observation_ref] };
        if (view && next && next.address.floor !== view.address.floor) {
          const expected = walk[index]!.expected;
          if (!expected) return { events: [], reviewEvidence: next.surface.goal
            ? `The destination marker is visible on this surface at ${squarePosition(next.surface.goal)}.`
            : 'The next route can use the link revealed by this crossing.' };
          return { events: [], reviewEvidence: sameSurfaceAddress(next.address, expected)
            ? 'This arrival confirms the earlier link on the current board.' : 'The arrival differs from the projected link. The new surface needs to be checked before continuing.' };
        }
        return { events: [] };
      }
      const step = proposal.walk?.[index] ?? proposal.step;
      const scene = index > 0 ? sceneFor(first, model ?? proposal.scene.model, before.level_epoch) ?? proposal.scene : proposal.scene;
      const sameLevel = before.level_epoch === after.level_epoch && before.state === after.state;
      const next = sameLevel ? sceneFor(second, scene.model, before.level_epoch) : null;
      if (!learns || transferObservedSurface) {
        const prior = ascertained?.epoch === before.level_epoch ? ascertained : null;
        if (after.levels_completed > before.levels_completed && prior && scene.peer && equal(step.at, scene.peer.point)) {
          witness = { epoch: after.level_epoch, score: after.levels_completed, roles: prior.roles,
            refs: [prior.ref, before.observation_ref, after.observation_ref] };
        } else if (!prior && scene.peer && next && !next.peer) {
          rememberCrossing(before, after, first, second, scene);
        }
      }
      if (sameLevel) {
        const local = scene.model;
        const blocked = !!next && equal(next.actor.point, scene.actor.point) && next.context === scene.context;
        const entry = scene.peer && next && !next.peer ? { gate: next.actor.point, outside: scene.actor.point } : local.entry;
        model = { ...local, count: local.count + 1, refs: [...local.refs.slice(-5), after.observation_ref],
          entry, blocked: blocked ? rememberRouteRefusal(local.blocked, scene.actor.point, step.direction[0], after.observation_ref, scene.context) : local.blocked };
      }
      if (after.levels_completed > before.levels_completed && scene.peer && equal(step.at, scene.peer.point)) {
        const target = scene.peer.point;
        const resolutionCompletion = observedCompletionFrame(frames, [0, 0, first[0]!.length - 1, first.length - 1], frame => {
          const closing = sceneFor(frame, scene.model, before.level_epoch);
          return !!closing && !closing.peer && equal(closing.actor.point, target);
        });
        if (resolutionCompletion) return { events: [], resolutionCompletion,
          reviewEvidence: `The winning animation shows the controlled piece taking the visible marker's place at ${boardPosition(target)}.` };
      }
      return { events: [] };
    },
    state: () => ({ model, ascertained, witness, mapped, passageEvidence }),
    restore(value: NativeRecord) {
      model = structuredClone(value.model as Model | null);
      ascertained = structuredClone((value.ascertained as typeof ascertained | undefined) ?? null);
      witness = structuredClone((value.witness as SurfaceWitness | null | undefined) ?? null);
      mapped = structuredClone((value.mapped as LearnedSurfaces | null | undefined) ?? null);
      passageEvidence = structuredClone((value.passageEvidence as SurfacePassageEvidence[] | undefined) ?? []);
    },
  };
}

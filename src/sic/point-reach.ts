import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';
import { pointReachChoice } from './choice-small-rationales.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { blockedRouteStep, rememberRouteRefusal, type RouteRefusals } from './route-refusals.ts';
import { sicNeedId } from './need-identity.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { completionAnimationOnOldBoard, observeScopedWinningReaction } from './observed-role-completion.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { unchangedOutside } from './plan-step.ts';

export const pointReachId = 'sic_point_reach';
export const verifyPointAccessId = 'sic_verify_measured_point_access';

type Part = ReturnType<typeof geometricComponents>[number];
type Layout = { color: number; field: NativeBox; goal: NativeBox; inset: NativeBox; side: number; reserve: NativeBox; reserveColor: number };
type Memory = { epoch: number; layout: Layout; radius: number; evidence: string[]; blocked: RouteRefusals; unitCost: number | null;
  measurement?: { ref: string; from: NativePoint; to: NativePoint; reserve: number } };
type Proposal = NativeProposal & { local: Memory; actor: NativePoint; target: NativePoint; reserve: number; needId: string };

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const inside = ([l, t, r, b]: NativeBox, [x, y]: NativePoint) => x >= l && x <= r && y >= t && y <= b;
const square = (p: Part, n: number) => width(p.bbox) === n && height(p.bbox) === n && p.area === n ** 2;
const pointLabel = ([x, y]: NativePoint) => `column ${x + 1}, row ${y + 1}`;
const spriteBox = ([x, y]: NativePoint, side: number): NativeBox => {
  const half = Math.floor(side / 2);
  return [x - half, y - half, x - half + side - 1, y - half + side - 1];
};

export function measurePointReach(rows: NativeRows, parts: Part[]): Layout | null {
  const frameWidth = rows[0]?.length ?? 0;
  const candidates: Layout[] = [];
  for (const field of parts.filter(p => width(p.bbox) === frameWidth && p.area > frameWidth * rows.length * 0.65)) {
    const markers = parts.filter(p => p.bbox[3] < field.bbox[1] && square(p, width(p.bbox)) && width(p.bbox) >= 2 && width(p.bbox) <= 5);
    const reserves = parts.filter(p => p.bbox[1] > field.bbox[3] && height(p.bbox) === 1 && width(p.bbox) >= frameWidth / 2);
    if (markers.length !== 1 || reserves.length !== 1) continue;
    const mark = markers[0]!, reserve = reserves[0]!, side = width(mark.bbox);
    const actor = parts.filter(p => p.color === mark.color && square(p, side) && inside(field.bbox, center(p.bbox)));
    if (actor.length !== 1) continue;
    const n = 3 * side;
    const goals = parts.filter(p => width(p.bbox) === n && height(p.bbox) === n && p.area > n * n / 2
      && inside(field.bbox, center(p.bbox)));
    if (goals.length !== 1) continue;
    const goal = goals[0]!.bbox;
    const inset = parts.find(p => square(p, side) && same(center(p.bbox), center(goal)) && p.bbox[0] > goal[0] && p.bbox[2] < goal[2]);
    if (inset) candidates.push({ color: mark.color, field: field.bbox, side, goal, inset: inset.bbox, reserve: reserve.bbox, reserveColor: reserve.color });
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

export function pointReachActor(parts: Part[], layout: Layout): NativePoint | null {
  const found = parts.filter(p => p.color === layout.color && square(p, layout.side) && inside(layout.field, center(p.bbox)));
  return found.length === 1 ? center(found[0]!.bbox) : null;
}

export function pointReachReserve(rows: NativeRows, layout: Layout): number {
  const [l, y, r] = layout.reserve;
  return rows[y]!.slice(l, r + 1).filter(p => p === layout.reserveColor).length;
}

export function pointReachStep(actor: NativePoint, local: Pick<Memory, 'layout' | 'radius' | 'blocked'>): NativePoint | null {
  const { goal, field, side } = local.layout;
  const [x, y] = actor, [gx, gy] = center(goal);
  const dx = gx - x, dy = gy - y;
  const intended = Math.hypot(dx, dy);
  if (!intended) return null;
  const steps: NativePoint[] = [];
  for (let distance = Math.min(intended, local.radius || side * 2 * Math.SQRT2); distance >= 1; distance--) {
    const scale = distance / intended;
    const target: NativePoint = [x + Math.round(dx * scale), y + Math.round(dy * scale)];
    if (!same(actor, target) && inside(field, target) && !blockedRouteStep(local.blocked, actor, target.join(','))) steps.push(target);
  }
  return steps[0] ?? null;
}

/** A confirmed landing can justify the very next step. The previously
 * measured maximum range need not equal the distance of the last move. */
export function pointAccessStep(actor: NativePoint, to: NativePoint, reserve: number, local: Memory,
  evidence: readonly string[]) {
  const { layout, radius, unitCost: cost, blocked, measurement } = local;
  const base = pointReachChoice({ actor, to, reserve, radius, cost, blocked, layout }, evidence);
  const target = pointReachStep(actor, local);
  if (!target || !same(to, target) || !evidence[0] || blocked.length || reserve < (cost ?? 1)
    || !Number.isSafeInteger(reserve) || layout.reserve[1] !== layout.reserve[3]) return base;
  const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
  const receiver = noun('frame', { modifier: 'receiving', location: at(center(layout.goal)) });
  const bar = noun('bar', { ink: layout.reserveColor, location: at([layout.reserve[0], layout.reserve[1]]) });
  const square = noun('square', { ink: layout.color });
  const contact = inside(layout.goal, to);
  const why: Clause[] = [];
  if (!radius && cost === null && !measurement && !contact) {
    why.push(action('match', { subject: noun('square', { ink: layout.color, location: at(actor) }),
      object: noun('mark', { modifier: 'top' }), destination: { preposition: 'in', term: pair(noun('size', { article: undefined }), noun('color', { article: undefined })) } }),
    action('test', { object: noun('click', { article: 'a', location: at(to) }), destination: { preposition: 'toward', term: receiver },
      purpose: action('measure', { object: pair(noun('range'), noun('cost')) }) }));
  } else if (measurement && cost && measurement.ref === evidence[0] && measurement.ref === local.evidence.at(-1)
    && same(actor, measurement.to) && measurement.reserve - reserve === cost
    && Math.hypot(actor[0] - measurement.from[0], actor[1] - measurement.from[1]) === radius) {
    const previous = noun('click', { modifier: 'earlier', evidenceActionRef: measurement.ref });
    why.push(relate('and', action('move', { subject: previous, object: square, tense: 'past',
      origin: at(measurement.from), destination: { preposition: 'to', term: at(actor) } }),
    action('shorten', { object: noun('bar'), tense: 'past', destination: { preposition: 'by', term: count('pixel', cost) } })),
    contact ? action('reach', { subject: square, tense: 'may', object: receiver, purpose: action('test', { object: noun('contact') }) })
      : action('be', { subject: noun('point', { location: at(to) }), object: noun('step', { modifier: 'farthest' }),
        destination: { preposition: 'toward', term: receiver }, instrument: noun('range', { modifier: 'measured' }) }));
  } else return base;
  const expected: Clause[] = [
    check(action('reach', { subject: noun('center', { of: square }), object: at(to) })),
    cost ? check(action('shorten', { subject: bar, destination: { preposition: 'by', term: count('pixel', cost) } }))
      : action('measure', { object: noun('change'), destination: { preposition: 'in', term: bar } }),
  ];
  if (contact) expected.push(check(action('advance', { subject: noun('level') })));
  return choiceRationale(base.criterion, sentences(...why), { ...base.facts, measurement }, base.evidence,
    { goal: base.goal, expected: sentences(...expected) });
}

export function createSicVerifyPointAccess(): NativeFamily<Proposal> {
  let memory: Memory | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifyPointAccessId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')
        || observation.available_action_refs.some(ref => /^ACTION[1-5]$/.test(ref))) return null;
      const prior = memory?.epoch === observation.level_epoch ? memory : null;
      const parts = geometricComponents(rows), layout = prior?.layout ?? measurePointReach(rows, parts);
      if (!layout) return null;
      const local = prior ?? { epoch: observation.level_epoch, layout, evidence: [], radius: 0, blocked: [], unitCost: null };
      const actor = pointReachActor(parts, layout), reserve = pointReachReserve(rows, layout);
      if (!actor || reserve < (local.unitCost ?? 1)) return null;
      const target = pointReachStep(actor, local);
      if (!target) return null;

      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const mode = execution?.reasoningMode ?? 'exploration', contact = inside(layout.goal, target);
      const facts = { eligibleProbe: !local.radius, routeSupported: !!local.radius && !contact, knownInteraction: !!local.radius && contact, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = !local.radius ? 'P05' : contact ? 'P02' : 'P07';
      if (decision?.result !== strategy) return null;
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, target, { reason: 'Point within the candidate control range', evidence });
      if (!witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'reach_receptor_with_measured_point_control', scope: ref.split(':revision:', 1)[0]!,
        subjects: [layout.goal.join(',')], parentObjective: parent, satisfactionContract: 'official_progress_after_receptor_contact' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = verifyPointAccessId + ':' + need.id, action = { action_ref: 'ACTION6', data: { x: target[0], y: target[1] } };
      const situation = strategy === 'P05' ? 'Test whether the sprite can move to a nearby point and measure the cost'
        : contact ? 'Test contact with the framed receptor using the measured range' : 'Move toward the receptor in steps supported by the measured range';
      const destination = pointLabel(target);
      const why = !local.radius
        ? `The top marker and the square on the field match in size and color. SIC clicks toward the receiving frame to test the square’s travel and read the change in the reserve bar.`
        : contact ? `Earlier clicks established how far the square can move. The next reachable point is inside the receiving frame at ${destination}, where SIC can test whether contact advances the level.`
          : `The receiving frame lies beyond the next measured step. SIC chooses ${destination}, the farthest available point it found along the direct approach using the observed range.`;
      const expected = `Check whether the square is centred at ${destination} and ${local.unitCost === null
        ? 'measure the change in the reserve bar' : `whether the reserve bar shrinks by the previously observed cost of ${local.unitCost} ${local.unitCost === 1 ? 'pixel' : 'pixels'}`}.${contact ? ' Also check whether the level advances.' : ''}`;
      return {
        status: 'proposed', kind: verifyPointAccessId, local, actor, target, reserve, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, expected_after: target, point_binding: witness, resolutionExplanation: { why, expected, choice: pointAccessStep(actor, target, reserve, local, evidence) } }],
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Reach the receptor within the visible reserve', situation, evidence, agenda: [],
          mode, triggerCard: decision.receipt.workflow, actor: spriteBox(actor, layout.side), focus: spriteBox(target, layout.side), goal: layout.goal, reserve: layout.reserve },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'point_move_bound' : 'point_move_context_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const actual = pointReachActor(geometricComponents(second), proposal.local.layout);
      const arrived = !!actual && same(actual, proposal.target);
      const spent = proposal.reserve - pointReachReserve(second, proposal.local.layout);
      return { matched: arrived && (proposal.local.unitCost === null || spent === proposal.local.unitCost), seal_prefix: true,
        reason: arrived ? 'point_landing_observed' : spent > 0 ? 'point_refused_and_reserve_spent' : 'point_landing_missing' };
    },
    record(before, after, _action, first, second, proposal, _index, frames = []) {
      const { local, actor, target, reserve } = proposal;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        if (after.levels_completed <= before.levels_completed || !inside(local.layout.goal, target)) return { events: [] };
        const { layout } = local;
        const start = spriteBox(actor, layout.side), destination = spriteBox(target, layout.side);
        const movement = encloseReturnRegions(start, [destination]);
        const allowed = [movement, layout.goal, layout.reserve] as const;
        const bounds = encloseReturnRegions(movement, [layout.goal, layout.reserve]);
        const oldBoard = completionAnimationOnOldBoard(before, after, first, second, frames);
        const landing = observedCompletionFrame(oldBoard, bounds, frame => {
          if (!unchangedOutside(first, frame, allowed)) return false;
          const actual = pointReachActor(geometricComponents(frame), layout);
          return !!actual && same(actual, target);
        });
        const reaction = !landing && observeScopedWinningReaction(before, after, first, second, frames, allowed,
          [start, destination, layout.goal, layout.reserve]);
        const proof = landing || (reaction && reaction.resolutionCompletion);
        const click = `SIC clicked inside the receiving frame at ${pointLabel(target)}.`;
        if (!proof) return { events: [], reviewEvidence: `${click} The square’s final position remains unverified.` };
        const frame = frames[proof.frameIndex]!;
        const pixels = (rows: NativeRows) => rows.slice(destination[1], destination[3] + 1).reduce((count, row) =>
          count + row.slice(destination[0], destination[2] + 1).filter(ink => ink === layout.color).length, 0);
        const position = landing ? `The image shows the square at ${pointLabel(target)}.`
          : `At the projected landing, ${pixels(first)} of ${layout.side ** 2} pixels had the square’s color before the click and ${pixels(frame)} in this image. The square’s final position remains unverified.`;
        const spent = reserve - pointReachReserve(frame, layout);
        const gauge = spent === 0 ? 'The reserve bar kept its length in this image.'
          : `The reserve bar ${spent > 0 ? 'shrank' : 'grew'} by ${Math.abs(spent)} ${Math.abs(spent) === 1 ? 'pixel' : 'pixels'}.`;
        return { events: [], resolutionCompletion: { ...proof, bounds, focus: [
          { label: 'Starting square', box: start }, { label: landing ? 'Observed landing' : 'Projected landing', box: destination },
          { label: 'Reserve bar', box: layout.reserve },
        ] }, reviewEvidence: `${click} ${position} ${gauge}` };
      }
      const actual = pointReachActor(geometricComponents(second), local.layout), arrived = !!actual && same(actual, target);
      const distance = Math.hypot(actor[0] - target[0], actor[1] - target[1]);
      const cost = reserve - pointReachReserve(second, local.layout);
      memory = { epoch: local.epoch, layout: local.layout, radius: arrived ? Math.max(local.radius, distance) : local.radius,
        unitCost: cost > 0 ? cost : local.unitCost, evidence: [...local.evidence.slice(-4), after.observation_ref],
        ...(arrived && cost > 0 ? { measurement: { ref: after.observation_ref, from: actor, to: target, reserve } } : {}),
        blocked: arrived ? local.blocked : rememberRouteRefusal(local.blocked, actor, target.join(','), after.observation_ref) };
      const movement = arrived ? `The square reached ${pointLabel(target)}.`
        : actual ? same(actual, actor) ? 'The square stayed at its previous position.'
          : `The square reached ${pointLabel(actual)}, away from the clicked point.`
          : 'The square’s position could not be identified in the return.';
      const gauge = cost === 0 ? 'The visible reserve bar kept its length.'
        : `The visible reserve bar ${cost > 0 ? 'shrank' : 'grew'} by ${Math.abs(cost)} ${Math.abs(cost) === 1 ? 'pixel' : 'pixels'}.`;
      return { events: [], reviewEvidence: `${movement} ${gauge}` };
    },
    state: () => ({ memory }),
    restore(value: NativeRecord) { memory = structuredClone(value.memory as Memory | null); },
  };
}

import { fogGlyphChoice, framedContactChoice, measuredContactTurn } from './fog-glyph-explanation.ts';
import { framedChoiceRationale } from './choice-route-rationales.ts';
import { morphologyPairs, type MorphologyPair } from '../logos-engine/v6-morphology-measurements.ts';
import { ObservedMeter } from '../logos-engine/v6-inventory-caller-context.ts';
import type { NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { sicNeedId } from './need-identity.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { completionAnimationOnOldBoard, observeAnchoredWinningReaction, observeScopedWinningReaction } from './observed-role-completion.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { measureInsetContact } from './inset-contact.ts';
import { measureDirectionalMotion, type DirectionalMotion } from './observed-translation.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { chooseManagedFramedPlan, chooseManagedTransitPlan, framedResidual, measureManagedRefill, measureManagedReserve, observedFramedRotation, observeFramedReserve,
  pixelsAt, pointKey, reserveSteps, stripUnits, type FramedReserve, type FramedRotation, type FramedTransport, type ManagedFramedPlan,
  type ManagedRouteBudget } from './managed-framed-access.ts';
import { chooseCycleStep, cycleSubject, learnCycleGauge, observeCycleStep, readCycleLayout, readCycleReserve, readCycleSymbol,
  type CycleGauge, type CycleKnowledge, type CycleState, type CycleStep } from './inset-cycle-route.ts';
import { chooseCompositeCycleStep, observeCompositeCycleStep, readCompositeCycle, readCompositeCycleDisplay, sampleCycleGlyph,
  type CompositeCycleEvidence, type CompositeCycleState, type CompositeCycleStep } from './inset-composite-route.ts';
import { chooseOrientedCycleStep, hasOrientation, observeOrientedCycleStep, orientedGlyph, readOrientedCycle,
  type OrientedCycleState, type OrientedGlyph } from './inset-oriented-cycle.ts';
import { carriedBandInks, chooseGlyphRoute, observeGlyphRoute, readGlyph, readGlyphRoute,
  type Glyph, type GlyphRouteMemory, type GlyphRouteState, type GlyphRouteStep } from './managed-glyph-access.ts';
import { chooseGlyphWorkshopStep, observeGlyphWorkshop, readGlyphWorkshop,
  type GlyphWorkshopState, type GlyphWorkshopStep } from './managed-glyph-workshop.ts';
import { carryOrientedFogGlyph, chooseFogGlyphStep, fogGlyphAlignmentContacts, fogGlyphOutlineMatches, fogGlyphPrediction, observeFogGlyphStep, readFogDisplay, readFogGlyphRoute,
  type FogGlyphCarry, type FogGlyphRoute, type FogGlyphStep } from './fog-glyph-route.ts';
import type { ReasoningMode } from './reasoning-mode.ts';

export const framedContactId = 'sic_framed_contact';
export const learnPatternAccessId = 'sic_learn_pattern_access';
export const framedContactStrategies = {
  locate_rigid_control: 'Identify the piece that moves with a direction',
  test_pattern_change: 'Test a contact that might change the motif',
  reach_matching_pattern: 'Approach the matching motif',
  reach_inlaid_pattern: 'Test access to the inlaid motif',
} as const;
const graph = compileStrategyGraph({ id: 'reach_an_observed_motif', version: 2, order: 'FALLBACK',
  priorities: ['reach_matching_pattern', 'reach_inlaid_pattern', 'test_pattern_change', 'locate_rigid_control'],
  strategies: {
    reach_matching_pattern: [{ fact: 'canReachPeer', expected: true, label: 'Aligned motifs and a route over the observed surface' }],
    reach_inlaid_pattern: [{ fact: 'canReachInset', expected: true, label: 'A candidate inset fits the moved piece on the observed lattice' }],
    test_pattern_change: [{ fact: 'canReachContrast', expected: true, label: 'A distinct surface can be tested from observed floor' }],
    locate_rigid_control: [{ fact: 'controlTrial', expected: true, label: 'A direction can be tested for unit translation' }],
  },
}, ['canReachPeer', 'canReachInset', 'canReachContrast', 'controlTrial']);
const directionVectors = { ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0] } as const;
type Direction = keyof typeof directionVectors;
type Body = { at: NativePoint; pitch: number; floor: number; colors: number[]; evidence: string };
type Inset = NonNullable<ReturnType<typeof measureInsetContact>>;
type State = { epoch: number; body: Body | null; target: NativeBox | null; surface: NativeBox | null; inset: Inset | null; beneath: number[] | null;
  trials: Direction[]; blocked: string[]; tested: string[]; crossed: string[]; count: number;
  score?: number; rotation?: FramedRotation; confirmedMoves?: Direction[]; lastPair?: MorphologyPair; reserveContradicted?: boolean;
  transports?: FramedTransport[]; reserveBand?: FramedReserve; reserveCue?: ReserveCue };
type ReserveCue = { band: FramedReserve; moves: number; pixelsLeft: number; firstRef: string };
type Transfer = { epoch: number; rotation: FramedRotation; confirmedMoves: Direction[]; victory: string };
type WalkStep = { command: Direction; from: NativePoint; landing: NativePoint; beneath: number[];
  remainingReserve?: number; terminalContact?: true };
type Plan = { command: Direction; landing: NativePoint; target: NativePoint; contact: boolean; walk?: WalkStep[] };
type Proposal = NativeProposal & { action: Direction; plan: Plan | null; target: NativeBox | null; surface: NativeBox | null;
  inset: Inset | null; beneath?: number[]; adoptedBody?: Body; needId: string; pair: MorphologyPair | null;
  managed?: ManagedFramedPlan; rotation?: FramedRotation; cycle?: { local: CycleState; step: CycleStep };
  composite?: { local: CompositeCycleState; step: CompositeCycleStep }; glyphRoute?: { local: GlyphRouteState; step: GlyphRouteStep };
  glyphWorkshop?: { local: GlyphWorkshopState; step: GlyphWorkshopStep }; fogGlyph?: { local: FogGlyphRoute; step: FogGlyphStep } };
const empty = (epoch = 0): State => ({ epoch, body: null, target: null, surface: null, inset: null, beneath: null,
  trials: [], blocked: [], tested: [], crossed: [], count: 0 });
const footprint = ([x, y]: NativePoint, pitch: number): NativeBox => [x, y, x + pitch - 1, y + pitch - 1];
const overlaps = (a: NativeBox, b: readonly number[]) => a[0] <= b[2]! && a[2] >= b[0]! && a[1] <= b[3]! && a[3] >= b[1]!;
const position = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const moves = (count: number) => `${count} ${count === 1 ? 'move' : 'moves'}`;

function describeRouteBudget(budget: ManagedRouteBudget, target: NativePoint, distance: number, units: number, index: number) {
  const next = Math.max(1, budget.nextSteps - index), total = Math.max(1, distance - index);
  const available = Math.max(0, units - index);
  const end = {
    exit: 'to the exit',
    refill_after_color: 'through the color change to a refill',
    station_test: 'to the next unverified station contact',
    station_contact: 'to the station',
  }[budget.end];
  const gauge = `The reserve covers ${moves(available)}.`;
  const stops = budget.refills.filter(refill => refill.steps > index);
  const reachesRefillNext = stops.some(refill => refill.steps === budget.nextSteps && pointKey(refill.at) === pointKey(target));
  const reachableRefill = reachesRefillNext && next <= available;
  const first = reachableRefill ? `The refill at ${position(target)} is reachable in ${moves(next)} with ${moves(available)} in reserve.`
    : next === total ? `The projected route ${end} at ${position(budget.endAt ?? target)} takes ${moves(total)}.`
      : `The ${reachesRefillNext ? 'refill' : 'next planned stop'} at ${position(target)} is ${moves(next)} away.`;
  const full = next === total ? '' : `The full projected route ${end}${budget.endAt ? ` at ${position(budget.endAt)}` : ''} takes ${moves(total)}.`;
  const refills = stops.map(refill => {
    const rise = `the reserve is projected to rise from ${moves(refill.before)} to ${moves(refill.after)}`;
    return reachesRefillNext && refill.steps === budget.nextSteps ? `On contact, ${rise}.`
      : `At the refill at ${position(refill.at)}, ${moves(refill.steps - index)} from here, ${rise} on contact.`;
  });
  return [first, reachableRefill ? '' : gauge, full, ...refills].filter(Boolean).join(' ');
}

function fogOutlineSize(mask: string, oriented: boolean): number {
  return oriented ? [...mask].filter(value => value === '1').length : mask.split(';').length;
}

function explainFogStep(local: FogGlyphRoute, step: FogGlyphStep, palette: readonly string[], effectKnown: boolean, effectEvidence?: string) {
  const contacts = step.need === 'rotation' ? fogGlyphAlignmentContacts(local) : undefined;
  const prospect = step.revealEstimate ? ` From that position, the model expects ${step.revealEstimate} previously unmapped ${step.revealEstimate === 1 ? 'tile' : 'tiles'} within view.` : '';
  const hereSize = fogOutlineSize(local.glyph.mask, !!local.carry.oriented);
  const exitSize = local.target && fogOutlineSize(local.target.glyph.mask, !!local.carry.oriented);
  const outline = hereSize === exitSize ? `The display and the exit have different arrangements of ${hereSize} filled squares.`
    : exitSize ? `The display has ${hereSize} filled squares and the exit motif has ${exitSize}.` : 'The outlined pattern needs to change to fit the exit.';
  const objective = {
    discover_exit: `The exit is outside the revealed map. This route can expose more of the board while keeping moves in reserve.${prospect}`,
    discover_station: `The display still needs a change. This route can reveal a way to the missing station.${prospect}`,
    shape: `${outline} The route leads to the station at ${position(step.target)} to change the displayed outline and check the fit again.`,
    color: local.target
      ? `The display is ${colorName(local.glyph.ink, palette)} and the exit needs ${colorName(local.target.glyph.ink, palette)}. The route heads to the color station to change the display.`
      : 'The route heads to the color station to test a change on the display.',
    rotation: contacts ? `The exit needs a different orientation. If the station repeats the observed turn, ${contacts === 1
      ? 'one contact would align the motif' : `${contacts} contacts would align the motif`}.`
      : 'The display has a different orientation from the exit motif. The turn station gives the planned way to align it.',
    recharge: 'Reaching the recorded refill keeps enough moves for later contacts and travel.',
    exit: 'The displayed motif matches the remembered exit. The route uses the cells learned earlier to return to it.',
  }[step.need];
  const { pitch } = local.carry.memory;
  if (step.band) {
    const lookFor = step.need === 'discover_exit' ? 'the matching exit' : 'the next station';
    return { why: `The landing beyond the strip at ${position(step.entry)} is still unmapped. Enter the strip to find it and continue looking for ${lookFor}. The gauge shows ${moves(local.units)} available.`,
      expected: 'Check where the piece reappears, which tiles become visible and whether the display changes.',
      boardFocus: [{ label: 'Current piece position', box: footprint(local.at, pitch) },
        { label: 'Transfer entry to test', box: footprint(step.entry, pitch) }], retainDecisionBoard: true };
  }
  const effect = step.effect && ({
    shape: 'Compare the displayed outline before and after contact.', color: 'Compare the displayed color and outline after contact.',
    rotation: 'Check how the displayed motif turns and whether its color and shape stay the same.',
    charge: 'Look for the reserve to increase and the refill to disappear.',
    transport: 'Check where the piece ends up after the transfer.',
  }[step.effect]);
  const refill = step.refills?.length === 1 ? ` The route includes the refill at ${position(step.refills[0]!)}.`
    : step.refills?.length ? ` The route includes ${step.refills.length} refills.` : '';
  const destination = step.need === 'shape' ? 'The approach' : `The route to ${position(step.target)}`;
  const route = `${destination} takes ${moves(step.distance)}. The gauge shows ${moves(local.units)} available.${refill} The plan projects ${moves(step.units)} left on arrival.`;
  const turnEvidence = contacts
    ? local.carry.rotationWitness ?? (local.carry.oriented ? undefined : local.carry.rotation.evidence) : undefined;
  const stationEvidence = (step.effect === 'shape' || step.effect === 'color') && effectKnown ? effectEvidence : undefined;
  const evidence = [local.target?.evidence, turnEvidence, stationEvidence, step.transferEvidence].filter((ref): ref is string => !!ref);
  const transfer = step.transferEvidence
    ? ` The earlier transfer from ${position(step.entry)} landed at ${position(step.to)}, so the route uses that connection again.` : '';
  return { why: `${objective} ${route}${transfer}`,
    ...(evidence.length ? { evidence, primaryEvidence: step.transferEvidence ?? turnEvidence ?? stationEvidence ?? evidence[0] } : {}),
    ...(step.need === 'color' ? { boardFocus: [
      { label: 'Current display color', box: local.carry.display.box },
      { label: 'Color station', box: footprint(step.target, pitch) },
    ], retainDecisionBoard: true } : {}),
    expected: step.wait ? 'Check which options become available while the piece waits in place.'
      : `Check the piece at ${position(step.to)}. ${effect ?? (effectKnown
        ? 'Check the forecast motif on the display.' : 'Check the map and the movement reserve after the step.')}` };
}

function reviewFogStep(local: FogGlyphRoute, step: FogGlyphStep, observed: NonNullable<ReturnType<typeof observeFogGlyphStep>>,
  returned: NativeRows, frames: readonly NativeRows[], palette: readonly string[]) {
  const { state, evidence } = observed;
  const { pitch, reserve: { row, left, right } } = local.carry.memory;
  const dots = local.carry.oriented?.dots;
  const gauge: NativeBox = dots?.length ? [Math.min(...dots), row, Math.max(...dots), row] : [left, row, right - 1, row];
  const focus = [{ label: 'Piece after the command', box: footprint(state.at, pitch) },
    { label: 'Displayed motif', box: local.carry.display.box }];
  const stayed = pointKey(local.at) === pointKey(state.at);
  const positionResult = stayed ? `The piece stayed at ${position(state.at)}.`
    : `The piece reached ${position(state.at)}.`;
  const reserve = `The gauge showed ${moves(state.units)} available after the command.`;
  const fromSize = fogOutlineSize(local.glyph.mask, !!local.carry.oriented);
  const toSize = fogOutlineSize(state.glyph.mask, !!local.carry.oriented);
  const shapeMatched = fogGlyphOutlineMatches(state);
  const shapeChange = fromSize === toSize ? `The displayed outline rearranged its ${toSize} filled squares.`
    : `The displayed outline changed from ${fromSize} to ${toSize} filled squares.`;
  const targetColor = state.target?.glyph.ink;
  const colorMatch = targetColor === undefined ? '' : state.glyph.ink === targetColor ? ' The color now matches the remembered exit.'
    : ` The exit still needs ${colorName(targetColor, palette)}.`;
  const changes = [
    state.glyph.mask !== local.glyph.mask ? `${shapeChange}${shapeMatched === undefined ? '' : shapeMatched
      ? ' The outline now matches the remembered exit.' : ' The exit still needs a different outline.'}` : null,
    state.glyph.ink !== local.glyph.ink
      ? `The display color changed from ${colorName(local.glyph.ink, palette)} to ${colorName(state.glyph.ink, palette)}.${colorMatch}` : null,
    state.glyph.turn !== local.glyph.turn && state.glyph.mask === local.glyph.mask ? 'The displayed motif turned.' : null,
  ].filter(Boolean).join(' ');
  let effect: string;
  switch (evidence) {
    case 'fog_reserve_restored':
      effect = state.units > local.units ? `The gauge rose from ${moves(local.units)} to ${moves(state.units)} at the refill.` : 'The piece reached the refill.';
      break;
    case 'fog_rotation_contact_measured': {
      const target = state.target?.glyph;
      const aligned = target && state.glyph.mask === target.mask && state.glyph.ink === target.ink && state.glyph.turn === target.turn;
      effect = `The display made the same turn measured earlier.${aligned ? ' The resulting motif matches the remembered exit.' : ''}`;
      break;
    }
    case 'fog_station_effect_measured':
      effect = changes;
      break;
    case 'retained_glyph_effect_contradicted':
      effect = `${changes || 'The displayed motif stayed the same.'} The display differs from the result predicted using the earlier contact.`;
      break;
    case 'fog_transport_landing_measured':
      effect = `Entering at ${position(step.entry)} established a transfer to ${position(state.at)}. SIC can use the connection on later routes. ${changes || 'The displayed motif stayed the same.'}`;
      focus.push({ label: 'Transfer entry', box: footprint(step.entry, pitch) });
      if (state.target && !local.target) {
        effect += ` The newly visible area shows an exit candidate at ${position(state.target.at)}.`;
        focus.push({ label: 'Revealed exit motif', box: state.target.box });
      }
      break;
    case 'fog_matching_exit_revealed':
      effect = state.target ? `The revealed area shows a framed exit candidate at ${position(state.target.at)}.` : '';
      if (state.target) focus.push({ label: 'Revealed exit motif', box: state.target.box });
      break;
    case 'fog_route_edge_contradicted':
      effect = `The piece did not reach the predicted landing at ${position(step.to)}. The displayed motif stayed the same.`;
      focus.push({ label: 'Predicted landing', box: footprint(step.to, pitch) });
      break;
    default:
      effect = 'The displayed motif stayed the same.';
  }
  if (stayed && !step.wait && pointKey(step.to) !== pointKey(state.at) && evidence !== 'fog_route_edge_contradicted') {
    effect = `The piece did not reach the predicted landing at ${position(step.to)}. ${effect}`;
    if (focus.length < 3) focus.push({ label: 'Predicted landing', box: footprint(step.to, pitch) });
  }
  if (step.transferEvidence && pointKey(step.to) === pointKey(state.at)) {
    effect = `The recorded transfer from ${position(step.entry)} led to the expected landing. ${effect}`;
    focus.push({ label: 'Recorded transfer entry', box: footprint(step.entry, pitch) });
  }
  let coverage = '';
  if (step.need === 'discover_exit' || step.need === 'discover_station') {
    const newlySeen = state.positions.filter(at => {
      const key = pointKey(at);
      return key !== pointKey(state.at) && !local.atlas[key] && state.atlas[key] && !pixelsAt(returned, at, pitch).includes(local.hiddenInk);
    });
    const open = newlySeen.find(at => state.atlas[pointKey(at)] === 'floor');
    const example = open ?? newlySeen[0];
    coverage = newlySeen.length ? `This return added ${newlySeen.length} ${newlySeen.length === 1 ? 'tile' : 'tiles'} to the map.${open
      ? ` One is open floor at ${position(open)}.` : ''}` : 'This return added no fully revealed tile to the map.';
    if (example) focus.push({ label: 'Newly mapped tile', box: footprint(example, pitch) });
  }
  focus.push({ label: 'Movement gauge', box: gauge });
  return { reviewEvidence: [positionResult, effect, coverage, reserve].filter(Boolean).join(' '),
    resolutionAnimation: observedTrackedRegions(frames, returned, focus) };
}

function explainFramedWalk(plan: Plan | null, managed: ManagedFramedPlan | null, step: WalkStep | undefined, index: number, inset: boolean) {
  if (!plan) return { why: 'The board offers directional commands, and SIC still needs to identify which piece responds to one.',
    expected: 'Compare the positions of the shapes and check for one that moves by a regular step.' };
  const landing = step?.landing ?? plan.landing, arrives = pointKey(landing) === pointKey(plan.target);
  const destination = position(plan.target);
  if (!managed) return {
    why: inset ? `The small motif at ${destination} has the dimensions of the moving piece. Reach it to test whether that fit grants access.`
      : plan.contact ? `The moving motif matches the candidate destination at ${destination}. ${arrives
        ? 'This is the first step that tests contact with it.' : `The measured floor at ${position(landing)} gives the next tile on the approach.`}`
        : `The surface at ${destination} differs from the floor used so far. ${arrives
          ? 'Entering it tests whether it changes the moving motif.' : `The next supported tile at ${position(landing)} brings the piece closer to that test.`}`,
    expected: `Check the piece at ${position(landing)}. ${arrives ? 'Compare its motif and check whether contact changes access.' : 'Check that the route remains open.'}`,
  };
  const objective = {
    recharge: 'The marked refill can restore the moves needed for the remaining route.',
    rotation: 'The exit requires a different orientation. The observed rotator can align the motif.',
    exit: 'The orientation matches the exit and the measured reserve can cover the route.',
    color: 'The current color differs from the target. This marked contact gives a way to test the color change.',
    transport: 'The route needs a landing in another area. This transfer is a candidate connection.',
  }[managed.obligation];
  const change = arrives && ({
    recharge: 'Check whether the movement reserve increases.', rotation: 'Compare the new orientation with the exit.',
    exit: 'Check whether the game advances at the exit.', color: 'Check whether the color changes while preserving the outline.',
    transport: 'Check the actual landing after the transfer.',
  }[managed.obligation]);
  const budget = step?.remainingReserve;
  const route = managed.budget ? describeRouteBudget(managed.budget, plan.target, managed.steps, managed.reserve, index)
    : `The route to ${destination} takes ${moves(Math.max(1, managed.steps - index))} from here via ${position(landing)}.`;
  return { why: `${objective} ${route}`,
    expected: `Check the piece at ${position(landing)}. ${change || (budget === undefined ? 'Compare the movement reserve after the step.' : `The projected reserve after this step covers ${moves(budget)}.`)}` };
}

function explainCycleChoice(step: CycleStep | CompositeCycleStep | GlyphRouteStep | GlyphWorkshopStep,
  landing: NativePoint, index: number, known: { rotation: boolean; shape: boolean; color: boolean }) {
  const target = position(step.target);
  if ('tracking' in step && step.tracking) {
    const { role, visits, candidates, lastSeen } = step.tracking;
    const need = {
      shape: 'The displayed outline needs to change to match a remaining target.',
      color: 'The displayed outline matches a remaining target, so SIC looks for the color station.',
      rotation: 'A rotation could align the displayed outline with a remaining target.',
    }[role];
    const options = candidates === 1 ? 'This is the only candidate landing for the next sample.'
      : `SIC ranks ${candidates} candidate landings by prior visits${lastSeen ? ` and proximity to the station last seen at ${position(lastSeen)}` : ''}, with penalties for using a refill early or crossing the known shape station when preserving its outline.`;
    const history = visits ? `It has been visited ${visits} ${visits === 1 ? 'time' : 'times'} in this session.`
      : 'It is unvisited in this session.';
    return {
      why: `${need} ${options} SIC samples ${target} next. ${history}`,
      expected: `Check the piece at ${position(landing)} and record the stations’ next positions.`,
    };
  }
  const budget = 'budget' in step ? step.budget : undefined;
  const distance = Math.max(1, step.distance - index);
  const route = budget
    ? describeRouteBudget(budget, step.target, step.distance, step.units, index)
    : index ? `The planned route has ${moves(distance)} left from here. The starting reserve covered ${moves(step.units)}.`
    : `The route takes ${moves(step.distance)} from here. The reserve currently covers ${moves(step.units)}.`;
  const goal = {
    track_stations: 'The positions of the moving stations are needed to plan a timed contact.',
    transport: 'A forced movement can connect this region to a different landing. Measuring that landing can extend the route.',
    recharge: budget ? 'Reach the marked refill to restore the reserve for the rest of the route.'
      : `The recharge at ${target} is reachable within the current reserve and can fund the remaining route.`,
    test_rotation: known.rotation ? 'A measured rotation can bring the glyph into the exit’s orientation while preserving its color.'
      : 'The glyph’s orientation needs to match the exit. This contact tests how the glyph turns and which properties it preserves.',
    test_color: known.color ? 'The shown color differs from the exit’s. An earlier contact changed color while preserving shape.'
      : 'The exit requires a different color. This station is a candidate for changing color while preserving shape.',
    test_shape: known.shape ? 'The shown motif differs from the exit’s. An earlier shape contact changed the displayed motif.'
      : 'The exit requires a different motif. This station can test a change to the displayed symbol.',
    exit: `The displayed motif fits the exit at ${target}. The route aims to preserve it until arrival.`,
  }[step.purpose];
  const contact = pointKey(landing) === pointKey(step.target);
  const check = contact ? {
    track_stations: 'Compare the next visible positions of the moving stations.',
    transport: 'Check the actual landing after the forced movement.',
    recharge: 'Check whether the reserve increases and the motif stays the same.',
    test_rotation: 'Check the glyph’s orientation and whether its color stays the same.',
    test_color: 'Check whether the color changes while the shape stays the same.',
    test_shape: 'Check what changes in the displayed motif.',
    exit: 'Check for progress when the piece reaches the exit with the current motif.',
  }[step.purpose] : 'Check the next landing and compare the displayed motif and reserve.';
  return { why: `${goal} ${route}`, expected: `The next position is ${position(landing)}. ${check}` };
}

function observedGlyphArrival(target: NativePoint, source: NativePoint, pitch: number, actor: readonly number[],
  display: NativeBox, first: NativeRows, frames: readonly NativeRows[], matchesDisplay: (rows: NativeRows) => boolean) {
  if (pointKey(source) === pointKey(target) || actor.length !== pitch ** 2
    || !pixelsAt(first, source, pitch).every((value, i) => value === actor[i])
    || pixelsAt(first, target, pitch).every((value, i) => value === actor[i])) return undefined;
  const bounds = encloseReturnRegions(footprint(source, pitch), [footprint(target, pitch), display]);
  return observedCompletionFrame(frames, bounds, frame => matchesDisplay(frame)
    && pixelsAt(frame, target, pitch).every((value, i) => value === actor[i])
    && pixelsAt(frame, source, pitch).some((value, i) => value !== actor[i]));
}

function glyphArrival(target: NativePoint, source: NativePoint, pitch: number, actor: readonly number[],
  display: NativeBox, scale: number, wanted: Glyph, first: NativeRows, frames: readonly NativeRows[]) {
  return observedGlyphArrival(target, source, pitch, actor, display, first, frames, frame => {
    const shown = readGlyph(frame, display, scale);
    return shown?.mask === wanted.mask && shown.ink === wanted.ink;
  });
}

function describeUnverifiedGlyphArrival(first: NativeRows, display: NativeBox, scale: number, target: NativePoint, wanted: Glyph) {
  const shown = readGlyph(first, display, scale), exit = position(target);
  return shown?.mask === wanted.mask && shown.ink === wanted.ink
    ? `The displayed shape and color matched the exit at ${exit} before the command. The board transition leaves arrival at the exit unverified.`
    : `The level advanced while SIC was preparing the shape and color for the exit at ${exit}. The return leaves the expected arrival unverified.`;
}

function observeInsetArrival(proposal: Proposal, body: Body, source: NativePoint, before: NativeObservation, after: NativeObservation,
  first: NativeRows, second: NativeRows, frames: readonly NativeRows[]) {
  const plan = proposal.plan!;
  const target = position(plan.target), landing = position(plan.landing);
  const arrivedAtTarget = pointKey(plan.landing) === pointKey(plan.target);
  const active = completionAnimationOnOldBoard(before, after, first, second, frames);
  const witness = observedGlyphArrival(plan.landing, source, body.pitch, body.colors,
    footprint(plan.target, body.pitch), first, active, () => true);
  if (witness) return { events: [], resolutionCompletion: { ...witness, effectOnly: true as const },
    reviewEvidence: `The animation shows the piece reach ${landing}${arrivedAtTarget ? ', the inlaid motif it was approaching' : ` on its way to the inlaid motif at ${target}`}. The exact winning condition remains open.` };
  const start = footprint(source, body.pitch), end = footprint(plan.landing, body.pitch);
  const region = encloseReturnRegions(start, [end]);
  const reaction = observeScopedWinningReaction(before, after, first, second, frames, [region], [start, end]);
  const forecast = arrivedAtTarget
    ? `SIC expected the piece to reach the inlaid motif at ${target}. The available images leave contact unverified.`
    : `The level advanced during the approach to the inlaid motif at ${target}. The projected next position was ${landing}, which remains unverified.`;
  if (reaction) return { events: [], resolutionCompletion: reaction.resolutionCompletion, reviewEvidence: `${reaction.detail} ${forecast}` };
  const observedAtStart = pixelsAt(first, source, body.pitch).some(value => value !== body.floor);
  const distance = ([x, y]: NativeBox) => Math.abs(x - end[0]) + Math.abs(y - end[1]);
  const otherLandmarks = before.entities.filter(entity => entity.palette_value !== body.floor && entity.area >= body.pitch
    && entity.area <= 3 * body.pitch ** 2 && !overlaps(region, entity.bbox))
    .sort((a, b) => distance(a.bbox) - distance(b.bbox)).slice(0, 3);
  const anchors = [
    ...(observedAtStart ? [{ box: start, description: `The tracked starting square at ${position(source)}` }] : []),
    ...otherLandmarks.map(({ bbox }) => ({ box: bbox, description: `The nearby shape at ${position([bbox[0], bbox[1]])}` })),
  ];
  for (const anchor of anchors) {
    const observed = observeAnchoredWinningReaction(before, after, first, second, frames, end, [anchor.box]);
    if (observed) return { events: [], resolutionCompletion: observed.resolutionCompletion,
      reviewEvidence: `${observed.pixels} ${observed.pixels === 1 ? 'pixel changed' : 'pixels changed'} in the projected landing at ${landing}. ${anchor.description} kept its appearance. ${forecast}` };
  }
  return { events: [], reviewEvidence: forecast };
}

function orientedExitEvidence(local: OrientedCycleState, step: CompositeCycleStep, first: NativeRows, frames: readonly NativeRows[]) {
  const { layout, at } = local;
  const requests = layout.requests ?? [{ at: layout.exit, wanted: layout.wanted }];
  const request = step.purpose === 'exit' && requests.find(candidate => pointKey(candidate.at) === pointKey(step.step));
  if (!request) return undefined;
  const { point: origin, side, scale } = layout.display;
  const display = footprint(origin, side * scale);
  const matches = (glyph: OrientedGlyph | null) => glyph?.mask === request.wanted.mask && glyph.ink === request.wanted.ink
    && glyph.turn === request.wanted.turn;
  const matchesDisplay = (rows: NativeRows) =>
    matches(orientedGlyph(sampleCycleGlyph(rows, origin, side, scale), side, layout.anchorInk, layout.displayGround));
  const witness = observedGlyphArrival(request.at, at, layout.pitch, layout.body, display, first, frames, matchesDisplay);
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: 'The winning animation shows the piece at the exit with matching shape, color and orientation on the display.' };
  const inset: NativePoint = [request.at[0] + 1, request.at[1] + 1];
  const observedRequest = orientedGlyph(sampleCycleGlyph(first, inset, side, 1), side, layout.anchorInk, layout.exitRim);
  if (!matchesDisplay(first) || !matches(observedRequest)) return undefined;
  const bounds = encloseReturnRegions(footprint(at, layout.pitch), [footprint(request.at, layout.pitch), display]);
  return { events: [], resolutionCompletion: { frameIndex: null, bounds },
    reviewEvidence: 'The board at submission shows the display and the exit with matching shape, color and orientation.' };
}

function compositeExitEvidence(local: CompositeCycleState, step: CompositeCycleStep, first: NativeRows, frames: readonly NativeRows[]) {
  if (step.purpose !== 'exit') return undefined;
  if (hasOrientation(local)) return orientedExitEvidence(local, step, first, frames);
  const { layout, at } = local;
  if (pointKey(step.step) !== pointKey(layout.exit)) return undefined;
  const { point: origin, side, scale } = layout.display;
  const display = footprint(origin, side * scale);
  const witness = observedGlyphArrival(layout.exit, at, layout.pitch, layout.body, display, first, frames, rows => {
    const glyph = readCompositeCycleDisplay(rows, layout);
    return glyph?.mask === layout.wanted.mask && glyph.ink === layout.wanted.ink;
  });
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: 'The winning animation shows the piece at the exit while the display matches its measured shape and color.' };
  return undefined;
}

function fogExitEvidence(local: FogGlyphRoute, step: FogGlyphStep, first: NativeRows, frames: readonly NativeRows[]) {
  const { carry, target, at } = local;
  if (!target || pointKey(target.at) !== pointKey(step.to)) return undefined;
  const { memory: { pitch, actor }, display } = carry;
  const witness = observedGlyphArrival(target.at, at, pitch, actor, display.box, first, frames, rows => {
    const glyph = readFogDisplay(rows, carry, local.hiddenInk);
    return glyph?.mask === target.glyph.mask && glyph.ink === target.glyph.ink && glyph.turn === target.glyph.turn;
  });
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: 'The winning animation shows the piece at the exit found on the partial map, with the matching motif on the display.' };
  return undefined;
}

function sameLanding(first: NativeRows, second: NativeRows, { at, pitch, floor, colors }: Body, landing: NativePoint,
  beneath: readonly number[] | null): boolean {
  const prior = pixelsAt(first, at, pitch), vacancy = pixelsAt(second, at, pitch);
  const endpoint = pixelsAt(second, landing, pitch);
  if (endpoint.length !== prior.length) return false;
  if (endpoint.every((pixel, index) => pixel === prior[index]) && vacancy.some((pixel, index) => pixel !== prior[index])) return true;
  return vacancy.every((pixel, index) => pixel === (beneath?.[index] ?? floor)) && endpoint.some(pixel => colors.includes(pixel));
}

function trackReserveCue(first: NativeRows, returned: NativeRows, surface: NativeBox, ref: string, prior?: ReserveCue): ReserveCue | undefined {
  const band = observeFramedReserve(first, returned, surface);
  if (!band) return undefined;
  const { row, left, right, active, depleted, cost } = band;
  const activePixels = (rows: NativeRows) => rows[row]!.slice(left, right).filter(pixel => pixel === active).length;
  const from = activePixels(first), pixelsLeft = activePixels(returned);
  if (from - pixelsLeft !== cost) return undefined;
  const sameStrip = prior && prior.pixelsLeft === from && prior.band.row === row && prior.band.left === left
    && prior.band.right === right && prior.band.active === active && prior.band.depleted === depleted && prior.band.cost === cost;
  return { band, pixelsLeft, moves: sameStrip ? prior.moves + 1 : 1, firstRef: sameStrip ? prior.firstRef : ref };
}
function reviewFramedArrival(first: NativeRows, returned: NativeRows, frames: readonly NativeRows[], body: Body,
  landing: NativePoint, plan: Plan, managed: ManagedFramedPlan | undefined, reserveBand?: FramedReserve, effect?: string,
  cue?: ReserveCue, turn?: ReturnType<typeof measuredContactTurn>) {
  const { at, pitch } = body;
  const prior = pixelsAt(first, at, pitch), endpoint = pixelsAt(returned, landing, pitch);
  const sameMotif = prior.length === endpoint.length && endpoint.every((ink, index) => ink === prior[index]);
  const arrival = `The tracked piece reached ${position(landing)}.${sameMotif ? turn ? ' The moving piece kept its appearance.' : ' Its visible motif stayed the same.' : ''}`;
  const testedExit = plan.contact && pointKey(landing) === pointKey(plan.target) && (!managed || managed.obligation === 'exit');
  const gauge = managed ? measureManagedReserve(first, returned, managed) : reserveBand && {
    from: reserveSteps(first, reserveBand), to: reserveSteps(returned, reserveBand),
    gauge: [reserveBand.left, reserveBand.row, reserveBand.right - 1, reserveBand.row] satisfies NativeBox,
  };
  const candidate = gauge ? undefined : cue;
  const strip = candidate?.band;
  const reserve = gauge ? (gauge.from === gauge.to ? `The gauge still covers ${moves(gauge.to)}.`
    : `The gauge changed from ${moves(gauge.from)} to ${moves(gauge.to)}.`)
    : candidate && strip ? candidate.moves > 1
      ? `The strip has lost ${strip.cost} active ${strip.cost === 1 ? 'pixel' : 'pixels'} per measured move across ${candidate.moves} moves. This supports a movement-reserve hypothesis. It has ${candidate.pixelsLeft} active pixels left.`
      : `A color strip below the board lost ${strip.cost} active ${strip.cost === 1 ? 'pixel' : 'pixels'}. Its link to the movement reserve remains open.`
      : undefined;
  const focus = [{ label: 'Tracked piece before the command', box: footprint(at, pitch) },
    { label: 'Observed position of the tracked piece', box: footprint(landing, pitch) }];
  if (turn) focus.push({ label: 'Rotated motif', box: turn.box });
  if (gauge) focus.push({ label: 'Movement gauge', box: gauge.gauge });
  else if (strip) focus.push({ label: 'Color strip that changed',
    box: [strip.left, strip.row, strip.right - 1, strip.row] });
  const animation = observedTrackedRegions(frames, returned, focus);
  return { events: [], reviewEvidence: [arrival, effect, testedExit && 'After the contact, the game stayed on this level.', reserve]
    .filter(Boolean).join(' '),
    resolutionAnimation: animation && candidate && candidate.moves > 1
      ? { ...animation, supportingObservationRef: candidate.firstRef } : animation };
}

function observedTransport(first: NativeRows, second: NativeRows, { at, pitch }: Body, ordinary: NativePoint): NativePoint | null {
  const body = pixelsAt(first, at, pitch), vacancy = pixelsAt(second, at, pitch);
  if (body.length !== pitch * pitch || body.every((pixel, index) => pixel === vacancy[index])) return null;
  const candidates: NativePoint[] = [];
  for (let y = at[1] % pitch; y + pitch <= second.length; y += pitch) {
    for (let x = at[0] % pitch; x + pitch <= second[y]!.length; x += pitch) {
      if ((x === at[0] && y === at[1]) || (x === ordinary[0] && y === ordinary[1])) continue;
      if (pixelsAt(second, [x, y], pitch).every((pixel, index) => pixel === body[index])) candidates.push([x, y]);
      if (candidates.length > 1) return null;
    }
  }
  return candidates[0] ?? null;
}

function bindTranslation({ command, translations, afterRef }: DirectionalMotion, rows: NativeRows): Body | null {
  if (!Object.hasOwn(directionVectors, command)) return null;
  const [dx, dy] = directionVectors[command as Direction];
  const moving = translations.flatMap(({ displacement: [x, y], from, area, color }) => {
    const pitch = x * dx + y * dy;
    return pitch > 1 && x === dx * pitch && y === dy * pitch ? [{ box: from, area, color, pitch }] : [];
  });
  const fits = new Map<string, Body>();
  for (const { box: a, pitch } of moving) {
    for (const { box: peer, pitch: length } of moving) {
      if (length !== pitch) continue;
      const x = Math.min(a[0], peer[0]), y = Math.min(a[1], peer[1]);
      const box = footprint([x, y], pitch);
      const enclosed = moving.filter(item => item.pitch === pitch && item.box[0] >= x && item.box[1] >= y
        && item.box[2] <= box[2] && item.box[3] <= box[3]);
      if (enclosed.reduce((sum, item) => sum + item.area, 0) !== pitch * pitch) continue;
      const exposed = new Set(pixelsAt(rows, [x, y], pitch));
      if (exposed.size !== 1) continue;
      const floor = [...exposed][0]!, colors = [...new Set(enclosed.map(item => item.color))];
      if (!colors.includes(floor)) fits.set(pointKey([x, y]), { at: [x + dx * pitch, y + dy * pitch], pitch, floor, colors, evidence: afterRef });
    }
  }
  return fits.size === 1 ? [...fits.values()][0]! : null;
}

function route(rows: NativeRows, body: Body, surface: NativeBox, directions: readonly Direction[], target: NativeBox | null, aligned: boolean,
  local: State, remaining: number, inset: boolean): Plan | null {
  const { at: start, pitch, floor } = body;
  const [left, top, right, bottom] = surface;
  const queue: { at: NativePoint; depth: number; walk: WalkStep[]; first?: { command: Direction; landing: NativePoint } }[] =
    [{ at: start, depth: 0, walk: [] }];
  const seen = new Set([pointKey(start)]);
  const candidates: { plan: Plan; distance: number; floorPixels: number; depth: number; variety: number }[] = [];
  const testedIntermediate = local.tested.some(key => key.startsWith('false:'));
  for (const current of queue) {
    if (current.depth >= remaining || queue.length > 256) break;
    for (const command of directions) {
      const [dx, dy] = directionVectors[command];
      const transport = local.transports?.find(edge => edge.action === command && pointKey(edge.from) === pointKey(current.at));
      const at: NativePoint = transport?.landing ?? [current.at[0] + dx * pitch, current.at[1] + dy * pitch], key = pointKey(at);
      if (seen.has(key) || local.blocked.includes(key) || at[0] < left || at[0] + pitch - 1 > right || at[1] < 0
        || at[1] + pitch > rows.length || ((inset || !aligned) && (at[1] < top || at[1] + pitch - 1 > bottom))) continue;
      const patch = pixelsAt(rows, at, pitch), clean = patch.filter(pixel => pixel === floor).length;
      const first = current.first ?? { command, landing: at };
      if (transport || clean === patch.length || (inset && local.crossed.includes(key) && clean * 2 > patch.length)) {
        seen.add(key);
        const walk = !transport && clean === patch.length && current.walk.length === current.depth
          ? [...current.walk, { command, from: current.at, landing: at, beneath: patch }] : current.walk;
        queue.push({ at, depth: current.depth + 1, first, walk });
        continue;
      }
      const intersectsTarget = !!target && overlaps(footprint(at, pitch), target);
      const contact = aligned && intersectsTarget;
      if (local.tested.includes(`${contact}:${key}`)) continue;
      const varied = new Set(patch).size;
      if (!contact && (intersectsTarget || varied < 2 || (inset ? testedIntermediate || varied < 3 || clean * 2 <= patch.length
        : !clean && (aligned || varied < 3)))) continue;
      const distance = aligned && target ? Math.abs(at[0] + pitch / 2 - (target[0] + target[2] + 1) / 2)
        + Math.abs(at[1] + pitch / 2 - (target[1] + target[3] + 1) / 2) : 0;
      const confirmed = local.confirmedMoves ?? [];
      const ruledContact = inset && contact && testedIntermediate && current.walk.length > 0
        && current.walk.length === current.depth && confirmed.includes(command)
        && current.walk.every(step => confirmed.includes(step.command)) && current.depth + 1 <= remaining;
      const walk: WalkStep[] = ruledContact
        ? [...current.walk, { command, from: current.at, landing: at, beneath: patch, terminalContact: true }]
        : current.walk;
      candidates.push({ plan: { ...first, target: at, contact, walk }, distance, floorPixels: clean,
        depth: current.depth + 1, variety: varied });
    }
  }
  candidates.sort((a, b) => (inset ? Number(a.plan.contact) - Number(b.plan.contact) : Number(b.plan.contact) - Number(a.plan.contact))
    || a.distance - b.distance
    || (!aligned ? b.variety - a.variety : 0) || a.depth - b.depth || b.floorPixels - a.floorPixels);
  return candidates[0]?.plan ?? null;
}

type ColorContactProof = { from: number; to: number; at: NativePoint; before: string; after: string };

function cycleProposal(family: string, plan: { cycle: NonNullable<Proposal['cycle']> } | { composite: NonNullable<Proposal['composite']> }
  | { glyphRoute: NonNullable<Proposal['glyphRoute']> } | { glyphWorkshop: NonNullable<Proposal['glyphWorkshop']> },
  observation: NativeObservation,
  mode: ReasoningMode | undefined,
  remaining: number,
  rows: NativeRows,
  firstColorContact?: ColorContactProof,
): Proposal | null {
  const { local, step } = 'cycle' in plan ? plan.cycle : 'composite' in plan ? plan.composite
    : 'glyphRoute' in plan ? plan.glyphRoute : plan.glyphWorkshop;
  const parent = 'G_official_completion', ref = observation.observation_ref;
  const moving = 'glyphRoute' in plan ? plan.glyphRoute.local.rotation : undefined;
  const observedCycle = moving?.period ? [moving.rule.evidence, ...moving.witnesses.slice(-2 * moving.period)] : [];
  const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs, ...observedCycle].filter(value => value !== ref))];
  const rotationEvidence = step.purpose === 'test_rotation' && 'composite' in plan && hasOrientation(plan.composite.local)
    ? plan.composite.local.rotationEvidence : undefined;
  // The first witnessed change explains why this property is worth testing.
  // It does not predict the next ink or certify the station in a new layout.
  const colorProof = step.purpose === 'test_color' && 'composite' in plan && firstColorContact
    && plan.composite.local.transitions?.color[firstColorContact.from] === firstColorContact.to
    && pointKey(step.target) === pointKey(plan.composite.local.layout.color)
    && !('requests' in plan.composite.local.layout && plan.composite.local.layout.requests)
      ? firstColorContact : undefined;
  const primaryEvidence = rotationEvidence ?? colorProof?.after;
  const proofRefs = [...new Set([...evidence, ...(rotationEvidence ? [rotationEvidence] : []),
    ...(colorProof ? [colorProof.before, colorProof.after] : [])])];
  const facts = { input: step.action, expected: step.step, evidence };
  const inContact = pointKey(step.step) === pointKey(step.target);
  const choice = resolveNavigationPrimitives({ mode: mode ?? 'assimilation', evidence,
    probe: inContact && step.purpose !== 'exit' ? facts : null, access: !inContact ? facts : null,
    interaction: inContact && step.purpose === 'exit' ? facts : null });
  const strategy = choice.selected?.id;
  if (!strategy) return null;
  const rotationConfirmed = ('composite' in plan && hasOrientation(plan.composite.local) && !!plan.composite.local.rotation)
    || ('glyphRoute' in plan && !!plan.glyphRoute.local.rotation?.period) || ('glyphWorkshop' in plan && !!plan.glyphWorkshop.local.cycle);
  const known = { rotation: rotationConfirmed,
    shape: 'cycle' in plan ? plan.cycle.local.triedSymbols.length > 0
      : 'composite' in plan ? Object.keys(plan.composite.local.transitions?.shape ?? {}).length > 0
        : 'glyphRoute' in plan ? plan.glyphRoute.local.shapeEffects.length > 0 : plan.glyphWorkshop.local.shapes.length > 0,
    color: 'composite' in plan ? Object.keys(plan.composite.local.transitions?.color ?? {}).length > 0
      : 'glyphRoute' in plan ? plan.glyphRoute.local.colorEffects.length > 0 : 'glyphWorkshop' in plan && plan.glyphWorkshop.local.colors.length > 0 };
  const reason = step.purpose === 'track_stations' ? 'Compare the next locations of the moving stations'
    : step.purpose === 'transport' ? 'Test the projected landing of the forced movement'
    : step.purpose === 'recharge' ? 'Reach the recharge before running out of moves'
    : step.purpose === 'test_rotation' ? (rotationConfirmed
      ? 'Reuse the confirmed rotation and check the preserved shape and color' : 'Test the direction of rotation and check the preserved shape and color')
    : step.purpose === 'test_color' ? 'Enter the color station and verify that it preserves the shape'
      : step.purpose === 'test_shape' ? (!('cycle' in plan) ? 'Enter the shape station and verify that it preserves the color'
        : 'Re-enter the observed station and compare the changed symbol')
        : 'Reach the matching exit while keeping the current shape';
  const goal = { kind: 'match_symbol_and_reach_exit_with_reserve', scope: ref.split(':revision:', 1)[0]!,
    subjects: [pointKey(local.layout.exit)], parentObjective: parent, satisfactionContract: 'official_progress_after_symbol_and_access' };
  const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = family + ':' + need.id;
  const target = cycleSubject(local.layout, step.target), action = { action_ref: step.action, data: {} };
  const walk = 'walk' in step ? step.walk?.slice(0, remaining) ?? [] : [];
  const actions = walk.length > 1 ? walk.map(leg => ({ action_ref: leg.action, data: {} })) : [action];
  // Compare the display at the decision, never the outcome of the proposed contact.
  const shown = 'glyphRoute' in plan && inContact && (step.purpose === 'test_color' || step.purpose === 'test_shape')
    ? readGlyph(rows, plan.glyphRoute.local.layout.shownBox, plan.glyphRoute.local.layout.display.scale) : null;
  const { point: [sx, sy], side, scale } = 'display' in local.layout ? local.layout.display : local.layout.symbol;
  const symbol: NativeBox = [sx, sy, sx + side * scale - 1, sy + side * scale - 1];
  const motifs = 'glyphWorkshop' in plan
    ? plan.glyphWorkshop.local.layout.goals.filter((_, i) => !(plan.glyphWorkshop.local.acquired & (1 << i))).map(exit => exit.box)
    : ['exitBox' in local.layout ? local.layout.exitBox : cycleSubject(local.layout, local.layout.exit)];
  return { status: 'proposed', kind: family, action: step.action, target, inset: null, surface: null, pair: null, plan: null,
    ...plan, needId: need.id, binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
    steps: actions.map((command, index) => {
      const landing = walk[index]?.step ?? step.step;
      return { action: command, expected_after: landing,
        ...(actions.length > 1 ? { landingBefore: pixelsAt(rows, landing, local.layout.pitch) } : {}),
        resolutionExplanation: { ...explainCycleChoice(step, landing, index, known),
          choice: framedChoiceRationale({ kind: 'cycle', purpose: step.purpose, input: command.action_ref, contact: inContact, known,
            current: local.at, target: step.target, step, model: colorProof ? { ...local, colorProof } : local,
            reserve: step.units, distance: step.distance,
            ...(shown ? { shown } : {}),
            budget: 'budget' in step ? step.budget : undefined, index, tracking: 'tracking' in step ? step.tracking : undefined },
            proofRefs),
          evidence: proofRefs, ...(primaryEvidence ? { primaryEvidence } : {}) } };
    }),
    sicSituationCard: { strategy, need: 'Match the symbol and reach the exit within the reserve',
      situation: `${reason}. Reserve for ${step.units} moves. Current route ${step.distance} moves.`, evidence,
      agenda: choice.entries, mode: mode ?? 'assimilation', triggerCard: choice.card,
      controlledPiece: cycleSubject(local.layout, local.at), addressedRegion: target, exit: cycleSubject(local.layout, local.layout.exit),
      motifs: [symbol, ...motifs], route: 'managed_access',
      ...('entry' in step && step.effect === 'transport' ? { transportEntry: cycleSubject(local.layout, step.entry) } : {}),
      routeObligation: step.purpose === 'test_shape' ? 'shape' : step.purpose === 'test_color' ? 'color'
        : step.purpose === 'test_rotation' ? 'rotation' : step.purpose,
      ...(step.purpose === 'test_rotation' ? { rotationConfirmed } : {}),
      reserve: step.units, steps: step.distance, ...(actions.length > 1 ? { plannedSeries: walk.map(leg => leg.step) } : {}) },
    question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: reason, relations: [`contributes_to:${parent}`] }],
    sicLocalDecision: { strategy, objective: { id, label: reason, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
      preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
}

function cycleLeg<T extends CycleStep | CompositeCycleStep | GlyphRouteStep>(step: T, index: number): T {
  const leg = step.walk?.[index];
  return leg ? { ...step, ...leg, units: step.units - index, ...('entry' in step ? { entry: leg.step } : {}) } : step;
}

function workshopLeg(step: GlyphWorkshopStep, index: number): GlyphWorkshopStep {
  const leg = step.walk?.[index];
  return leg ? { ...step, ...leg, effect: null } : step;
}

export function createSicFramedContact(family = framedContactId): NativeFamily<Proposal> {
  const fallback = family === learnPatternAccessId;
  let state = empty();
  let transfer: Transfer | null = null;
  let meter = new ObservedMeter();
  let gauge: { epoch: number; reading: CycleGauge } | null = null;
  let cycleModel: CycleKnowledge | null = null;
  let cycle: CycleState | null = null;
  let firstColorContact: ColorContactProof | undefined;
  let compositeModel: CompositeCycleEvidence | null = null;
  let composite: CompositeCycleState | null = null;
  let glyphMemory: GlyphRouteMemory | null = null;
  let glyphRoute: GlyphRouteState | null = null;
  let glyphWorkshop: GlyphWorkshopState | null = null;
  // A guard may observe several returns before the native prefix is sealed.
  // Keep their ordered state with this proposal; only record publishes it.
  const workshopReturns = new WeakMap<Proposal, {
    beforeRef: string; afterRef: string; result: ReturnType<typeof observeGlyphWorkshop>;
  }[]>();
  let fogCarry: { epoch: number; knowledge: FogGlyphCarry } | null = null;
  let fogGlyph: FogGlyphRoute | null = null;
  function offerFogGlyph(observation: NativeObservation, rows: NativeRows, available: readonly string[], remaining: number,
    mode: ReasoningMode = 'solving'): Proposal | null {
    if (fallback || fogCarry?.epoch !== observation.level_epoch || remaining < 1) return null;
    const ref = observation.observation_ref;
    const local = fogGlyph?.epoch === observation.level_epoch ? fogGlyph : readFogGlyphRoute(rows, fogCarry.knowledge, observation.level_epoch, ref);
    const step = local && chooseFogGlyphStep(local, available, remaining);
    if (!local || !step) return null;
    const { pitch } = local.carry.memory;
    const projection = fogGlyphPrediction(local, step);
    // fogGlyphChoice retains the rotation and target witnesses throughout the approach.
    const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs, ...(projection?.refs ?? [])].filter(previous => previous !== ref))];
    const effectKnown = projection && (step.effect !== 'rotation' || step.rotationConfidence === 1);
    const probe = !!step.band || !!step.effect && step.effect !== 'charge' && step.effect !== 'transport' && !effectKnown;
    const interaction = !!step.effect && !probe;
    const offer = { input: step.action, expected: step.to, evidence };
    const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence, probe: probe ? offer : null,
      access: probe || interaction ? null : offer, interaction: interaction ? offer : null });
    if (!selected) return null;
    const needs = {
      discover_exit: 'Reveal the matching exit while keeping enough reserve',
      discover_station: 'Reveal a route to the missing station',
      shape: 'Prepare the matching shape',
      color: 'Prepare the matching color',
      rotation: 'Align the motif with the remembered exit',
      recharge: 'Restore the reserve to continue the route',
      exit: 'Return to the remembered exit with the matching motif',
    };
    const reason = step.band ? 'Measure the landing beyond the visible transport strip'
      : step.effect === 'charge' ? 'Collect a recharge recorded on the map' : needs[step.need];
    const objective = { kind: 'match_pattern_with_partial_visibility', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['remembered_cells', 'remaining_reserve', 'matching_motif'], parentObjective: 'G_official_completion',
      satisfactionContract: 'official_progress_after_matching_the_remembered_exit' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
    const id = family + ':' + need.id, action = { action_ref: step.action, data: {} };
    const target = local.target?.box ?? null;
    return { status: 'proposed', kind: family, action: step.action, plan: null, target, surface: null, inset: null, pair: null,
      fogGlyph: { local, step }, needId: need.id, binding: { observation_ref: ref, level_epoch: local.epoch }, actions: [action],
      steps: [{ action, expected_after: { landing: step.band ? null : step.to, glyph: effectKnown ? projection.glyph : null },
        resolutionExplanation: { ...explainFogStep(local, step, observation.palette ?? [], !!effectKnown, projection?.refs[0]),
          choice: fogGlyphChoice(local, step, evidence, !!effectKnown) } }],
      sicSituationCard: { strategy: selected.id, need: needs[step.need], situation: reason, mode, evidence, agenda: entries,
        triggerCard: card, focus: footprint(local.at, pitch), landing: footprint(step.to, pitch), target,
        addressedRegion: footprint(step.target, pitch), reserve: local.units, steps: step.distance,
        carriedGlyph: local.glyph, ...(effectKnown ? { predictedGlyph: projection.glyph } : {}) },
      question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: reason, relations: ['contributes_to:' + objective.parentObjective] }],
      sicLocalDecision: { strategy: selected.id, objective: { id, label: navigationPrimitives[selected.id], parent: objective.parentObjective }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective.parentObjective, purpose: reason,
        preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } } };
  }
  function offerGlyphRoute(observation: NativeObservation, rows: NativeRows, available: readonly string[], remaining: number,
    mode: ReasoningMode | undefined,
  ): Proposal | null {
    if (fallback || available.length !== 4 || remaining < 1) return null;
    if (glyphMemory?.epoch !== observation.level_epoch - 1) return offerFogGlyph(observation, rows, available, remaining, mode);
    const currentWorkshop = glyphWorkshop?.epoch === observation.level_epoch ? glyphWorkshop : null;
    const local = currentWorkshop ? null : glyphRoute?.epoch === observation.level_epoch ? glyphRoute
      : readGlyphRoute(rows, glyphMemory, observation.level_epoch, transfer?.rotation, glyphRoute?.colorEffects);
    if (local) {
      const step = chooseGlyphRoute(rows, local, available, observation.observation_ref, remaining);
      return step ? cycleProposal(family, { glyphRoute: { local, step } }, observation, mode, remaining, rows) : null;
    }
    const workshop = currentWorkshop ?? readGlyphWorkshop(rows, glyphMemory, observation.level_epoch, transfer?.rotation, glyphRoute?.colorEffects);
    const step = workshop ? chooseGlyphWorkshopStep(rows, workshop, available, remaining) : null;
    if (!workshop || !step) return null;
    const goal = workshop.layout.goals[step.goal]!;
    const goalLayout = { ...workshop.layout, exit: goal.at, exitBox: goal.box };
    return cycleProposal(family, { glyphWorkshop: { local: { ...workshop, layout: goalLayout }, step } }, observation, mode, remaining, rows);
  }
  function offerComposite(observation: NativeObservation, rows: NativeRows, available: readonly string[], remaining: number,
    mode: ReasoningMode | undefined,
  ): Proposal | null {
    if (fallback || compositeModel?.epoch !== observation.level_epoch - 1 || available.length !== 4 || remaining < 1) return null;
    const local = composite?.epoch === observation.level_epoch ? composite
      : readOrientedCycle(rows, compositeModel, observation.level_epoch) ?? readCompositeCycle(rows, compositeModel, observation.level_epoch);
    const step = local ? hasOrientation(local) ? chooseOrientedCycleStep(rows, local, available, remaining)
      : chooseCompositeCycleStep(rows, local, available, remaining) : null;
    return local && step ? cycleProposal(family, { composite: { local, step } }, observation, mode, remaining, rows, firstColorContact) : null;
  }
  return {
    id: family,
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group === observedMechanicsGroup) {
        const available = inputs.map(input => input.action_ref).filter(key => Object.hasOwn(directionVectors, key));
        return offerComposite(observation, rows, available, remaining, execution?.reasoningMode)
          ?? offerGlyphRoute(observation, rows, available, remaining, execution?.reasoningMode);
      }
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, inputs, remaining, execution) {
      let local = state.epoch === observation.level_epoch ? state : empty(observation.level_epoch);
      const available = inputs.map(input => input.action_ref).filter((key): key is Direction => Object.hasOwn(directionVectors, key));
      const compositeProposal = offerComposite(observation, rows, available, remaining, execution?.reasoningMode);
      if (compositeProposal) return compositeProposal;
      const glyphProposal = offerGlyphRoute(observation, rows, available, remaining, execution?.reasoningMode);
      if (glyphProposal) return glyphProposal;
      if (observation.level_epoch === state.epoch + 1 && state.score !== undefined && observation.levels_completed > state.score
        && state.rotation && state.confirmedMoves?.length) {
        // Another SIC provider may have issued the winning command.
        transfer = { epoch: state.epoch, rotation: state.rotation, confirmedMoves: state.confirmedMoves, victory: observation.observation_ref };
      }
      const recalled = transfer?.epoch === observation.level_epoch - 1 && !local.reserveContradicted ? transfer : null;
      if (remaining < 1 || (local.count >= 32 && !recalled) || available.length !== 4) return null;
      if (cycleModel?.epoch === observation.level_epoch - 1) {
        const current = cycle?.epoch === observation.level_epoch ? cycle : null;
        const fresh = current ? null : readCycleLayout(rows, cycleModel);
        const learned = current ?? (fresh ? { ...fresh, epoch: observation.level_epoch, spentCharge: false,
          triedSymbols: [], refs: [cycleModel.ref], stopped: false } : null);
        const step = learned ? chooseCycleStep(rows, learned) : null;
        if (learned && step && available.includes(step.action)) {
          const proposed = cycleProposal(family, { cycle: { local: learned, step } }, observation, execution?.reasoningMode, remaining, rows);
          if (proposed) return proposed;
        }
      }
      if (recalled) meter.observe(observation.level_epoch, observation.observation_ref, rows);
      if (fallback && !local.body && !execution?.readDirectionalMotion) return null;
      const [pairs, parts] = await morphologyPairs(rows, 'eligible_components');
      const visiblePair = !local.inset && pairs.length === 1 && pairs[0]!.quarter_turns !== null ? pairs[0]! : null;
      const partlyCovered = recalled && local.body && local.lastPair?.sites.some(site => overlaps(footprint(local.body!.at, local.body!.pitch), site));
      const pair = visiblePair ?? (partlyCovered ? local.lastPair! : null);
      const inset = !pair ? local.inset ?? (!local.body ? measureInsetContact(rows, parts) : null) : null;
      if (!pair && !inset) return null;
      const motion = fallback && !local.body ? execution?.readDirectionalMotion?.() : null;
      if (fallback && !local.body) {
        if (!motion || motion.afterRef !== observation.observation_ref || motion.levelEpoch !== observation.level_epoch) return null;
        const measured = bindTranslation(motion, rows);
        if (!measured || (inset && measured.pitch !== inset.body[2] - inset.body[0] + 1)) return null;
        local = { ...local, body: measured };
      }
      const body = local.body, ref = observation.observation_ref;
      const surface = inset?.surface ?? (body ? local.surface ?? parts.filter(part => part.color === body.floor
        && overlaps([body.at[0] - 1, body.at[1] - 1, body.at[0] + body.pitch, body.at[1] + body.pitch], part.bbox))
        .sort((a, b) => b.area - a.area)[0]?.bbox ?? null : null);
      const sites = pair?.sites ?? [inset!.target];
      const peers = surface ? sites.filter(site => site[0]! >= surface[0] && site[1]! >= surface[1]
        && site[2]! <= surface[2] && site[3]! <= surface[3]) : [];
      const retained = local.target && sites.some(site => site.every((value, index) => value === local.target![index])) ? local.target : null;
      const target = inset?.target ?? retained ?? (peers.length === 1 ? peers[0] as unknown as NativeBox : null);
      const forecast = recalled && body && pair ? meter.forecast() : null;
      const rotation = local.rotation ?? recalled?.rotation;
      const directions = recalled ? Object.fromEntries(available.filter(command => recalled.confirmedMoves.includes(command))
        .map(command => [command, directionVectors[command]])) : {};
      const transit = rotation && body && pair && surface && local.reserveBand && local.transports?.length
        ? chooseManagedTransitPlan(rows, parts, pair, { body, surface, beneath: local.beneath, blocked: local.blocked,
          transports: local.transports, directions }, rotation, local.reserveBand, observation, execution?.remainingLevelActions ?? remaining)
        : null;
      const managed = transit ?? (forecast && body && pair && rotation ? chooseManagedFramedPlan(rows, parts, pair, body, local.beneath,
        rotation, forecast, directions, local.blocked, execution?.remainingLevelActions ?? remaining) : null);
      const managedWalk: WalkStep[] = [];
      if (managed && body) for (const step of managed.walk) {
        const beneath = pixelsAt(rows, step.to, body.pitch);
        if (!Object.hasOwn(directionVectors, step.command) || beneath.length !== body.pitch ** 2
          || beneath.some(pixel => pixel !== body.floor)) break;
        managedWalk.push({ command: step.command as Direction, from: step.from, landing: step.to, beneath,
          remainingReserve: step.remaining_after });
      }
      const plan: Plan | null = managed ? { command: managed.command as Direction, landing: managed.landing, target: managed.target,
        contact: managed.contact, walk: managedWalk } : body && surface
        ? route(rows, body, surface, available, target, !!inset || (pair?.quarter_turns === 0 && !!target), local, remaining, !!inset) : null;
      const trial = !body && available.find(key => !local.trials.includes(key));
      const command = inputs.find(input => input.action_ref === (plan?.command ?? trial));
      if (!command) return null;
      const action = command.action_ref as Direction;
      const transport = plan && body && local.transports?.find(edge => edge.action === action && pointKey(edge.from) === pointKey(body.at));
      const proof = [body?.evidence, motion?.beforeRef, transport ? transport.evidence : null, ...(managed ? [rotation?.evidence, recalled?.victory] : [])];
      const evidence: [string, ...string[]] = [ref, ...new Set(proof.filter((value): value is string => !!value && value !== ref))];
      const native = resolveStrategyGraph({ graph, mode: 'active', facts: {
        canReachPeer: { value: plan?.contact === true && !inset, evidence },
        canReachInset: { value: plan?.contact === true && !!inset, evidence },
        canReachContrast: { value: !!plan && !plan.contact, evidence },
        controlTrial: { value: !!trial, evidence },
      }, planners: { reach_matching_pattern: () => command, reach_inlaid_pattern: () => command,
        test_pattern_change: () => command, locate_rigid_control: () => command } });
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: action, expected: plan?.landing ?? null, evidence };
      const reachesTest = !!plan && pointKey(plan.landing) === pointKey(plan.target);
      const primitive = fallback || managed ? resolveNavigationPrimitives({ mode, evidence, probe: reachesTest ? offer : null,
        access: reachesTest ? null : offer, interaction: null }) : null;
      const selected = primitive?.selected ?? native.selected;
      if (!selected || !native.selected) return null;
      const strategy = selected.id, objective = 'G_official_completion';
      const label = managed ? {
        recharge: 'Reach the candidate recharge before the measured reserve runs out',
        rotation: 'Reach the observed rotator within the measured reserve',
        exit: 'Reach the exit with the matching orientation and enough reserve',
        color: 'Test the marked contact that may match the target color',
        transport: 'Use the candidate transport and check its actual landing',
      }[managed.obligation] : framedContactStrategies[native.selected.id];
      const moves = (count: number) => `${count} ${count === 1 ? 'move' : 'moves'}`;
      const plannedRefills = managed?.recharges ? ` with ${managed.recharges} planned ${managed.recharges === 1 ? 'recharge' : 'recharges'}` : '';
      const situation = managed ? `${label}. Reserve for ${moves(managed.reserve)}. Current route ${moves(managed.steps)}${plannedRefills}.` : label;
      const goal = { kind: managed ? 'align_and_reach_with_reserve' : 'test_access_to_visible_motif',
        scope: ref.split(':revision:', 1)[0]!, subjects: sites.map(site => site.join(',')),
        parentObjective: objective, satisfactionContract: 'observe_public_contact_and_official_progress' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `framed-contact:${need.id}`;
      const walk = (!recalled || managed) && plan?.walk && plan.walk.length > 1
        ? plan.walk.slice(0, Math.min(remaining, maximumCommittedActions)) : [];
      const actions = walk.length ? walk.map(step => ({ action_ref: step.command, data: {} })) : [command];
      // Only the previous settled scene can justify linking a control test to a rule edit.
      const prior = !plan && !managed && visiblePair && execution?.readPriorDirectionalScene?.(before => {
        const edits = visiblePair.sites.map(([l,t,r,b]) => {
          if (l == null || t == null || r == null || b == null || l > r || t > b) return 0;
          let changed = 0;
          for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
            if (before[y]?.[x] == null || rows[y]?.[x] == null) return 0;
            if (before[y]![x] !== rows[y]![x]) changed++;
          }
          return changed;
        });
        return edits.filter(Boolean).length === 1 ? edits : null;
      });
      const priorEdit = prior && prior.family === 'sic_verify_sequence_edits' && prior.afterRef === ref
        && prior.levelEpoch === observation.level_epoch ? prior : undefined;
      return { status: 'proposed', kind: family, actions, action, plan, target, surface, inset, needId: need.id, pair,
        ...(managed && rotation ? { managed, rotation } : {}),
        ...(fallback && body ? { adoptedBody: body } : {}),
        ...(body && plan && (inset || managed) ? { beneath: pixelsAt(rows, plan.landing, body.pitch) } : {}),
        steps: actions.map((action, index) => ({ action, expected_after: walk[index]?.landing ?? null,
          ...(walk[index] ? { landingBefore: walk[index]!.beneath } : {}),
          resolutionExplanation: { ...explainFramedWalk(plan, managed, walk[index], index, !!inset),
            choice: framedContactChoice({ kind: managed ? 'managed' : 'initial', purpose: managed?.obligation ?? (plan ? 'contact' : 'control'),
              input: action.action_ref, contact: !!plan?.contact, inset: !!inset, trials: local.trials,
              known: { rotation: !!rotation, shape: false, color: false }, current: body, target, step: walk[index] ?? plan,
              model: { pair, inset, surface, blocked: local.blocked, tested: local.tested }, route: managed ?? plan, reserve: managed?.reserve,
              distance: managed?.steps, budget: managed?.budget, index,
              ...(priorEdit ? { priorEdit } : {}) }, priorEdit ? [...evidence, priorEdit.beforeRef] : evidence) } })),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, mode: managed ? mode : plan?.contact ? 'solving' : 'exploration',
          need: managed ? transit ? 'Match the color and orientation and reach the exit within the reserve'
            : 'Match the orientation and reach the exit within the reserve'
            : inset ? 'Test what happens on reaching the inlaid motif' : 'Find how to reach the matching motif',
          situation, evidence, agenda: primitive?.entries ?? native.entries, motifs: sites,
          ...(walk.length ? { plannedSeries: walk.map(step => step.landing) } : {}),
          ...(managed ? { routeObligation: managed.obligation, exit: managed.targetBox } : {}),
          ...(motion ? { motionSource: motion.family, motionBefore: motion.beforeRef } : {}),
          ...(body ? { controlledPiece: footprint(body.at, body.pitch) } : {}),
          ...(body && plan ? { addressedRegion: footprint(plan.target, body.pitch) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent: objective }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0) {
        const step = proposal.steps?.[index];
        const pitch = proposal.cycle?.local.layout.pitch ?? proposal.composite?.local.layout.pitch
          ?? proposal.glyphRoute?.local.layout.pitch ?? proposal.glyphWorkshop?.local.layout.pitch ?? proposal.adoptedBody?.pitch ?? state.body?.pitch;
        if (!step || !pitch || !Array.isArray(step.expected_after) || step.expected_after.length !== 2
          || !step.expected_after.every(Number.isSafeInteger) || !Array.isArray(step.landingBefore)
          || proposal.binding?.level_epoch !== observation.level_epoch) {
          return { admitted: false, reason: 'framed_contact_scope_changed' };
        }
        if (proposal.glyphWorkshop) {
          const prior = workshopReturns.get(proposal)?.[index - 1];
          if (!prior?.result?.matched || prior.afterRef !== observation.observation_ref
            || prior.result.state.epoch !== observation.level_epoch) {
            return { admitted: false, reason: 'workshop_prefix_return_not_bound' };
          }
        }
        const [x, y] = step.expected_after;
        const pixels = pixelsAt(packet.frame_rows, [x, y], pitch);
        const expected = step.landingBefore;
        const admitted = pixels.length === pitch ** 2 && pixels.every((pixel, i) => pixel === expected[i]);
        return { admitted, reason: admitted ? 'declared_bfs_landing_still_available' : 'declared_bfs_landing_changed' };
      }
      const admitted = proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'framed_contact_scope_bound' : 'framed_contact_scope_changed' };
    },
    async after(proposal, index, before, after, first, second) {
      const scored = after.levels_completed > before.levels_completed;
      const complete = index + 1 >= proposal.actions.length;
      const walk = proposal.plan?.walk?.[index];
      if (!scored && walk?.terminalContact && proposal.actions.length > 1) return {
        matched: false, seal_prefix: true, reason: 'planned_contact_did_not_advance_the_level',
      };
      if (!scored && walk && proposal.actions.length > 1) {
        const body = proposal.adoptedBody ?? state.body;
        const prior = body && pixelsAt(first, walk.from, body.pitch);
        const landing = body && pixelsAt(second, walk.landing, body.pitch);
        const reserve = proposal.managed?.reserveBand;
        const matched = (!reserve || reserveSteps(second, reserve) === walk.remainingReserve)
          && !!body && !!prior && !!landing && prior.length === body.pitch ** 2
          && prior.every((pixel, i) => pixel === landing[i])
          && pixelsAt(second, walk.from, body.pitch).some((pixel, i) => pixel !== prior[i]);
        return { matched, seal_prefix: !matched, reason: matched ? 'declared_bfs_translation_confirmed' : 'declared_bfs_translation_diverged' };
      }
      // Bind each reading to its own pair of boards, including the middle
      // of a prefix. A later record() must never backfill an earlier step.
      const resolutionObservation = { schema: 'sic.framed-step.v1', family,
        beforeRef: before.observation_ref, afterRef: after.observation_ref, input: proposal.actions[index]!.action_ref };
      if (proposal.fogGlyph && !scored) {
        const { local, step } = proposal.fogGlyph;
        const observed = observeFogGlyphStep(second, local, step, after.observation_ref);
        return { resolutionObservation, matched: observed?.matched ?? false, seal_prefix: true, reason: observed?.evidence ?? 'partial_map_landing_unresolved' };
      }
      if (proposal.glyphRoute && !scored) {
        const { local, step } = proposal.glyphRoute;
        const from = step.walk?.[index - 1]?.step;
        const result = observeGlyphRoute(first, second, from ? { ...local, at: from } : local, cycleLeg(step, index), after.observation_ref);
        return { resolutionObservation, matched: result?.matched ?? false, seal_prefix: complete || result?.matched !== true, reason: result?.reason ?? 'glyph_or_landing_unresolved' };
      }
      if (proposal.glyphWorkshop && !scored) {
        const { local, step } = proposal.glyphWorkshop;
        const returns = workshopReturns.get(proposal) ?? [], prior = returns[index - 1];
        if (index > 0 && (!prior?.result?.matched || prior.afterRef !== before.observation_ref
          || prior.result.state.epoch !== before.level_epoch)) {
          return { matched: false, seal_prefix: true, reason: 'workshop_prefix_return_not_bound' };
        }
        const current = index > 0 ? prior!.result!.state : local;
        const result = observeGlyphWorkshop(first, second, current, workshopLeg(step, index), after.observation_ref);
        workshopReturns.set(proposal, [...returns.slice(0, index), {
          beforeRef: before.observation_ref, afterRef: after.observation_ref, result,
        }]);
        return { resolutionObservation, matched: result?.matched ?? false, seal_prefix: complete || result?.matched !== true,
          reason: result?.reason ?? 'glyph_or_landing_unresolved' };
      }
      if (proposal.composite && !scored) {
        const { local, step } = proposal.composite;
        const leg = cycleLeg(step, index);
        const observed = hasOrientation(local) ? observeOrientedCycleStep(first, second, local, leg) : observeCompositeCycleStep(first, second, local, leg);
        return { resolutionObservation, matched: !!observed, seal_prefix: complete || !observed, reason: observed?.reason ?? 'glyph_or_reserve_prediction_contradicted' };
      }
      if (proposal.cycle && !scored) {
        const { local, step } = proposal.cycle;
        const observed = observeCycleStep(second, first, local, cycleLeg(step, index));
        return { resolutionObservation, matched: !!observed, seal_prefix: complete || !observed, reason: observed?.reason ?? 'cycle_or_reserve_prediction_contradicted' };
      }
      const body = fallback ? proposal.adoptedBody : state.body;
      const moved = !scored && proposal.plan && body ? sameLanding(first, second, body, proposal.plan.landing, state.beneath) : null;
      const effect = moved && proposal.managed ? await managedEffect(proposal, second) : null;
      const matched = effect ? effect.matched : moved;
      return { matched, seal_prefix: true, reason: scored ? 'official_boundary'
        : effect?.reason ?? (matched === false ? 'predicted_piece_did_not_leave' : 'observe_the_contact_or_displacement'),
        ...(scored ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    async record(before, after, _command, first, second, proposal, index, frames) {
      const walk = proposal.actions.length > 1 ? proposal.plan?.walk?.[index] : null;
      if (walk) proposal = { ...proposal, action: walk.command, beneath: walk.beneath, plan: {
        ...proposal.plan!, command: walk.command, landing: walk.landing,
      } };
      if (proposal.glyphRoute) proposal = { ...proposal, glyphRoute: {
        local: index > 0 && glyphRoute ? glyphRoute : proposal.glyphRoute.local, step: cycleLeg(proposal.glyphRoute.step, index) } };
      if (proposal.composite) proposal = { ...proposal, composite: {
        local: index > 0 && composite ? composite : proposal.composite.local, step: cycleLeg(proposal.composite.step, index) } };
      if (proposal.cycle) proposal = { ...proposal, cycle: {
        local: index > 0 && cycle ? cycle : proposal.cycle.local, step: cycleLeg(proposal.cycle.step, index) } };
      if (after.levels_completed > before.levels_completed) {
        if (proposal.fogGlyph) {
          const { local, step } = proposal.fogGlyph;
          fogCarry = { epoch: after.level_epoch, knowledge: { ...local.carry, shapes: local.shapes, colors: local.colors,
            memory: { ...local.carry.memory, epoch: before.level_epoch, evidence: after.observation_ref } } };
          return fogExitEvidence(local, step, first, frames) ?? { events: [], ...(step.need === 'exit'
            ? { reviewEvidence: 'The final action followed the route to the exit on the partial map. The visible return leaves the arrival unverified.' } : {}) };
        }
        if (proposal.glyphWorkshop) {
          const { local, step } = proposal.glyphWorkshop;
          const { layout } = local;
          if (transfer?.rotation) {
            const { actor, pitch, floor, peerScale, reserve, bandInks, directions, stations, shownBox, display } = layout;
            const priorReserve = glyphMemory?.reserve;
            const sameMeter = priorReserve && priorReserve.row === reserve.row && priorReserve.left === reserve.left
              && priorReserve.right === reserve.right && priorReserve.active === reserve.active && priorReserve.depleted === reserve.depleted;
            const calibratedReserve = sameMeter ? { ...reserve, cost: Math.max(reserve.cost, priorReserve.cost) } : reserve;
            fogCarry = { epoch: after.level_epoch, knowledge: {
              memory: { epoch: before.level_epoch, evidence: after.observation_ref, actor, pitch, floor, peerScale, reserve: calibratedReserve, bandInks, directions },
              display: { box: shownBox, scale: display.scale }, stations, shapes: local.shapes, colors: local.colors, rotation: transfer.rotation,
            } };
          }
          const current = index > 0 && glyphWorkshop?.epoch === before.level_epoch ? glyphWorkshop : local;
          const goal = layout.goals[step.goal];
          const witness = goal && pointKey(goal.at) === pointKey(workshopLeg(step, index).step)
            ? glyphArrival(goal.at, current.at, layout.pitch, layout.actor, layout.shownBox, layout.display.scale, goal.glyph, first, frames) : undefined;
          if (witness) return { events: [], resolutionCompletion: witness,
            reviewEvidence: 'The winning animation shows the piece at the final frame with the matching displayed motif.' };
          return { events: [], reviewEvidence: goal
            ? describeUnverifiedGlyphArrival(first, layout.shownBox, layout.display.scale, goal.at, goal.glyph)
            : 'The level advanced while SIC was preparing the displayed motif. The return leaves the expected arrival unverified.' };
        }
        const compositeEvidence = proposal.composite
          ? compositeExitEvidence(proposal.composite.local, proposal.composite.step, first, frames) : undefined;
        const transitions = proposal.composite?.local.transitions;
        if (proposal.composite && transitions) {
          const { local } = proposal.composite;
          const { pitch, body, floor, gauge, fullReserve, exitRim, display, anchorInk, shape } = local.layout;
          const rotation = hasOrientation(local) && local.rotation
            ? { advance: local.rotation, stamp: local.layout.orientationStamp, evidence: local.rotationEvidence } : undefined;
          compositeModel = { epoch: before.level_epoch, ref: after.observation_ref, pitch, body, floor, gauge, fullReserve, exitRim, display,
            patternStation: pixelsAt(first, shape, pitch), observed: { anchorInk, transitions, ...(rotation ? { rotation } : {}) } };
          if (hasOrientation(local)) {
            const knowledge = carryOrientedFogGlyph(local, first, after.observation_ref);
            if (knowledge) fogCarry = { epoch: after.level_epoch, knowledge };
          }
          const step = proposal.composite.step;
          if (compositeEvidence) return compositeEvidence;
          if (hasOrientation(local) && step.purpose === 'exit') {
            return { events: [],
              reviewEvidence: 'The final action followed a route to an exit for the matching shape, color and orientation. The board transition leaves the arrival unverified.' };
          }
          return { events: [] };
        }
        if (proposal.glyphRoute) {
          const { local, step } = proposal.glyphRoute;
          const { actor, pitch, floor, peerScale, reserve, bandInks, directions, exit, shownBox, display, wanted } = local.layout;
          glyphMemory = { epoch: before.level_epoch, evidence: after.observation_ref, actor, pitch, floor, peerScale, reserve, bandInks, directions };
          const witness = pointKey(exit) === pointKey(step.step)
            ? glyphArrival(exit, local.at, pitch, actor, shownBox, display.scale, wanted, first, frames) : undefined;
          if (witness) return { events: [], resolutionCompletion: witness,
            reviewEvidence: 'The winning animation shows the piece reaching the exit with the matching shape and color on the display.' };
          return { events: [], reviewEvidence: describeUnverifiedGlyphArrival(first, shownBox, display.scale, exit, wanted) };
        }
        const learned = proposal.cycle?.local;
        if (learned?.restoredReserve && cycleModel?.epoch === before.level_epoch - 1) {
          const { pitch, gauge, body, station, exit, symbol } = learned.layout;
          compositeModel = { epoch: before.level_epoch, ref: after.observation_ref, pitch, gauge, body, floor: cycleModel.floor,
            patternStation: pixelsAt(first, station, pitch), exitRim: first[exit[1]]![exit[0]]!,
            fullReserve: learned.restoredReserve, display: symbol };
        }
        if (proposal.inset && state.body && gauge?.epoch === before.level_epoch && gauge.reading.observations >= 2) {
          cycleModel = { epoch: before.level_epoch, gauge: gauge.reading, pitch: state.body.pitch,
            floor: state.body.floor, ref: after.observation_ref };
        }
        const rotation = state.rotation ?? proposal.rotation;
        if (rotation && state.confirmedMoves?.length) {
          if (state.body && state.reserveBand && state.reserveBand.samples >= 2 && state.transports?.length) {
            const { body, reserveBand } = state;
            const bandInks = carriedBandInks(first, body, state.transports);
            if (bandInks.length) glyphMemory = { epoch: before.level_epoch, evidence: after.observation_ref,
              actor: pixelsAt(first, body.at, body.pitch), pitch: body.pitch, floor: body.floor, peerScale: rotation.peerScale,
              reserve: reserveBand, bandInks, directions: state.confirmedMoves };
          }
          transfer = { epoch: before.level_epoch, rotation, confirmedMoves: state.confirmedMoves, victory: after.observation_ref };
          meter.observe(after.level_epoch, after.observation_ref, second);
          if (compositeEvidence) return compositeEvidence;
          const body = proposal.adoptedBody ?? state.body;
          const landing = walk?.landing ?? proposal.plan?.landing;
          const start = body && footprint(walk?.from ?? body.at, body.pitch);
          const end = body && landing && footprint(landing, body.pitch);
          const reserve = state.reserveBand ?? proposal.managed?.reserveBand;
          const gauge: NativeBox | undefined = reserve && [reserve.left, reserve.row, reserve.right - 1, reserve.row + 1];
          const path = start && end && encloseReturnRegions(start, [end]);
          const reaction = path && start && end && observeScopedWinningReaction(before, after, first, second, frames,
            [path, ...(gauge ? [gauge] : [])], [start, end]);
          const comparedMotif = path && proposal.pair?.sites.find((site): site is [number, number, number, number] =>
            site.length === 4 && !overlaps(path, site));
          const anchored = !reaction && path && comparedMotif
            ? observeAnchoredWinningReaction(before, after, first, second, frames, path, [comparedMotif]) : undefined;
          const witness = reaction?.resolutionCompletion ?? anchored?.resolutionCompletion;
          const observedFrame = witness && frames[witness.frameIndex];
          const spent = reserve && observedFrame ? reserveSteps(first, reserve) - reserveSteps(observedFrame, reserve) : 0;
          const cost = spent > 0 ? ` The measured reserve fell by ${moves(spent)}.` : '';
          const detail = reaction?.detail ?? (anchored ? `${anchored.pixels} ${anchored.pixels === 1 ? 'pixel changed' : 'pixels changed'} around the starting square and the projected landing. The separate motif kept its appearance.` : '');
          return { events: [], ...(witness ? { resolutionCompletion: witness } : {}),
            reviewEvidence: `SIC reused the measured rotation to prepare the motif alignment.${landing ? ` The move was expected to reach ${position(landing)}.` : ''}${detail ? ` ${detail}${cost}` : ''} The available images leave the final arrival unverified.` };
        }
        if (compositeEvidence && (after.level_epoch !== before.level_epoch || after.state !== before.state)) return compositeEvidence;
        const step = proposal.cycle?.step;
        if (learned && step?.purpose === 'exit' && pointKey(step.step) === pointKey(learned.layout.exit)
          && (after.level_epoch !== before.level_epoch || after.state !== before.state)) {
          const { layout, at } = learned, { exit, pitch, body, symbol } = layout;
          const display = footprint(symbol.point, symbol.side * symbol.scale);
          const witness = observedGlyphArrival(exit, at, pitch, body, display, first, frames,
            frame => readCycleSymbol(frame, layout) === symbol.target);
          if (witness) return { events: [], resolutionCompletion: witness,
            reviewEvidence: 'The winning animation shows the piece at the exit while the displayed motif matches the measured exit motif.' };
        }
        const body = proposal.adoptedBody ?? state.body;
        if (proposal.inset && proposal.plan && body && (after.level_epoch !== before.level_epoch || after.state !== before.state)) {
          return observeInsetArrival(proposal, body, walk?.from ?? body.at, before, after, first, second, frames);
        }
      }
      if (after.level_epoch !== before.level_epoch || after.state !== before.state) return { events: [] };
      if (proposal.fogGlyph) {
        const { local, step } = proposal.fogGlyph;
        const observed = observeFogGlyphStep(second, local, step, after.observation_ref);
        fogGlyph = observed?.state ?? { ...local, stopped: true };
        return { events: [], ...(observed ? reviewFogStep(local, step, observed, second, frames, before.palette ?? []) : {}) };
      }
      if (proposal.glyphWorkshop) {
        const { local, step } = proposal.glyphWorkshop;
        const current = index > 0 && glyphWorkshop?.epoch === before.level_epoch ? glyphWorkshop : local;
        const returned = workshopReturns.get(proposal)?.[index];
        const result = returned?.beforeRef === before.observation_ref && returned.afterRef === after.observation_ref
          ? returned.result : observeGlyphWorkshop(first, second, current, workshopLeg(step, index), after.observation_ref);
        glyphWorkshop = result?.state ?? { ...current, stopped: true };
        if (!result?.evidence) return { events: [] };
        const { reserve } = current.layout;
        const animation = result.state.layout.reserve.cost !== reserve.cost ? observedTrackedRegions(frames ?? [], second, [
          { label: 'Movement gauge', box: [reserve.left, reserve.row, reserve.right - 1, reserve.row] },
        ]) : undefined;
        return { events: [], reviewEvidence: result.evidence, ...(animation ? { resolutionAnimation: animation } : {}) };
      }
      if (proposal.glyphRoute) {
        const { local, step } = proposal.glyphRoute;
        const result = observeGlyphRoute(first, second, local, step, after.observation_ref);
        if (result) glyphRoute = result.state;
        const { reserve } = local.layout;
        if (result?.matched && result.reason === 'recharge_observed') {
          const beforeUnits = reserveSteps(first, reserve), afterUnits = reserveSteps(second, reserve);
          if (afterUnits > beforeUnits) {
            const observed = `Contact at ${position(result.state.at)} raised the measured reserve from ${moves(beforeUnits)} to ${moves(afterUnits)}.`;
            const animation = observedTrackedRegions(frames ?? [], second, [
              { label: 'Movement gauge', box: [reserve.left, reserve.row, reserve.right - 1, reserve.row] },
            ]);
            return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
              ...(animation ? { resolutionAnimation: animation } : {}) };
          }
        }
        const animation = result && result.state.layout.reserve.cost !== reserve.cost ? observedTrackedRegions(frames ?? [], second, [
          { label: 'Movement gauge', box: [reserve.left, reserve.row, reserve.right - 1, reserve.row] },
        ]) : undefined;
        return { events: [], reviewEvidence: result?.evidence, ...(animation ? { resolutionAnimation: animation } : {}) };
      }
      if (proposal.composite) {
        const { local, step } = proposal.composite;
        if (hasOrientation(local)) {
          const observed = observeOrientedCycleStep(first, second, local, step, after.observation_ref);
          composite = { ...(observed?.state ?? local), stopped: !observed, refs: [...local.refs.slice(-5), after.observation_ref] };
          if (observed?.reason === 'recharge_preserved_all_glyph_properties') {
            const gauge = local.layout.gauge, from = readCycleReserve(first, gauge), to = readCycleReserve(second, gauge);
            const reviewEvidence = `After contact at ${position(observed.state.at)}, the reserve ${to > from
              ? `rose from ${moves(from)} to ${moves(to)}` : `showed ${moves(to)}`}. The displayed motif stayed the same.`;
            const animation = observedTrackedRegions(frames ?? [], second, [{
              label: 'Movement gauge', box: [Math.min(...gauge.dots), gauge.line, Math.max(...gauge.dots), gauge.line],
            }]);
            return { events: [], reviewEvidence, ...(animation ? { resolutionAnimation: animation } : {}) };
          }
          if (observed?.reason === 'rotation_preserved_shape_and_color') {
            const { point: [x, y], side, scale } = local.layout.display, size = side * scale;
            const animation = observedTrackedRegions(frames ?? [], second, [
              { label: 'Displayed motif', box: [x, y, x + size - 1, y + size - 1] },
            ]);
            return { events: [], reviewEvidence: observed.evidence, resolutionAnimation: animation };
          }
          if (observed?.reason === 'step_preserved_all_glyph_properties' || observed?.reason === 'matched_exit_removed') {
            const { pitch, gauge, display } = local.layout;
            const at = observed.state.at;
            const from = readCycleReserve(first, gauge), to = readCycleReserve(second, gauge);
            const request = observed.state.pendingExit ? ' The piece is now at a request matching the displayed motif.' : '';
            const reviewEvidence = `The piece reached ${position(at)} with its displayed shape, color and orientation preserved. The gauge changed from ${moves(from)} to ${moves(to)}.${request}${observed.evidence ? ' ' + observed.evidence : ''}`;
            const focus = [{ label: 'Piece before the command', box: footprint(local.at, pitch) },
              { label: 'Observed position of the piece', box: footprint(at, pitch) },
              { label: 'Displayed motif', box: footprint(display.point, display.side * display.scale) },
              { label: 'Movement gauge', box: [Math.min(...gauge.dots), gauge.line, Math.max(...gauge.dots), gauge.line] as NativeBox }];
            return { events: [], reviewEvidence, resolutionAnimation: observedTrackedRegions(frames ?? [], second, focus) };
          }
          return { events: [], ...(observed?.evidence ? { reviewEvidence: observed.evidence } : {}) };
        }
        const observed = observeCompositeCycleStep(first, second, local, step);
        if (observed?.changedColor && !observed.changedShape && !firstColorContact) {
          firstColorContact = { from: observed.changedColor[0], to: observed.changedColor[1], at: step.step,
            before: before.observation_ref, after: after.observation_ref };
        }
        const repeated = !!observed?.symbol && !observed.matchesGoal && local.seen.includes(observed.symbol);
        const shape = local.transitions?.shape ?? {}, color = local.transitions?.color ?? {};
        const transitions = { shape: observed?.changedShape ? { ...shape, [observed.changedShape[0]]: observed.changedShape[1] } : shape,
          color: observed?.changedColor ? { ...color, [observed.changedColor[0]]: observed.changedColor[1] } : color };
        composite = { ...local, at: observed ? step.step : local.at, stopped: !observed || repeated,
          transitions,
          seen: observed?.symbol ? [...local.seen, observed.symbol] : local.seen,
          spent: observed && step.charge >= 0 ? local.spent | (1 << step.charge) : local.spent,
          refs: [...local.refs.slice(-5), after.observation_ref] };
        if (!observed) return { events: [] };
        const reserve = `The measured reserve now covers ${moves(readCycleReserve(second, local.layout.gauge))}.`;
        const change = observed.changedShape ? 'The shown shape changed and its color stayed the same.'
          : observed.changedColor ? 'The shown color changed and its shape stayed the same.'
            : `The piece reached ${position(step.step)} and the displayed motif stayed the same.`;
        return { events: [], reviewEvidence: `${change} ${reserve}${observed.matchesGoal && observed.symbol ? ' The new motif matches the exit.'
          : repeated ? ' This motif had already been tried.' : ''}` };
      }
      if (proposal.cycle) {
        const { local, step } = proposal.cycle, observed = observeCycleStep(second, first, local, step);
        const priorSymbol = observed?.symbol ? readCycleSymbol(first, local.layout) : null;
        const repeated = !!observed?.symbol && observed.symbol !== local.layout.symbol.target && local.triedSymbols.includes(observed.symbol);
        cycle = { ...local, at: observed ? step.step : local.at, stopped: !observed || repeated,
          triedSymbols: priorSymbol ? [...new Set([...local.triedSymbols, priorSymbol])] : local.triedSymbols,
          spentCharge: local.spentCharge || observed?.recovered === true, refs: [...local.refs.slice(-5), after.observation_ref],
          ...(observed?.recovered ? { restoredReserve: readCycleReserve(second, local.layout.gauge) } : {}) };
        if (!observed) return { events: [] };
        const reserve = `The reserve went from ${moves(step.units)} to ${moves(readCycleReserve(second, local.layout.gauge))}.`;
        const change = observed.symbol ? 'Contact changed the displayed motif.' : `The piece landed at ${position(step.step)} and the displayed motif stayed the same.`;
        return { events: [], reviewEvidence: `${change} ${reserve}${observed.symbol === local.layout.symbol.target ? ' The new motif matches the exit.'
          : repeated ? ' This motif had already been tried.' : ''}` };
      }
      if (proposal.inset && before.frame_hash !== after.frame_hash) {
        const pitch = proposal.inset.body[2] - proposal.inset.body[0] + 1;
        const reading = learnCycleGauge(first, second, pitch, gauge?.epoch === before.level_epoch ? gauge.reading : undefined);
        if (reading) gauge = { epoch: before.level_epoch, reading };
      }
      if (state.epoch !== before.level_epoch) state = empty(before.level_epoch);
      if (walk && transfer?.epoch === before.level_epoch - 1 && !state.reserveContradicted) {
        meter.observe(after.level_epoch, after.observation_ref, second);
      }
      state.score = before.levels_completed;
      if (fallback && !state.body && proposal.adoptedBody) state.body = proposal.adoptedBody;
      state.count++;
      state.target = proposal.target;
      state.surface = proposal.surface;
      state.inset = proposal.inset;
      if (proposal.surface && proposal.pair && (state.reserveBand || proposal.pair.palette_values[0] !== proposal.pair.palette_values[1])) {
        const reserve = observeFramedReserve(first, second, proposal.surface, state.reserveBand);
        if (reserve) state.reserveBand = reserve;
      }
      if (!state.body) {
        state.trials.push(proposal.action);
        state.body = bindTranslation(measureDirectionalMotion(first, second, { command: proposal.action, family,
          beforeRef: before.observation_ref, afterRef: after.observation_ref, levelEpoch: after.level_epoch }), second);
        if (state.body && proposal.inset && state.body.pitch !== proposal.inset.body[2] - proposal.inset.body[0] + 1) state.body = null;
        if (state.body) state.confirmedMoves = [...new Set([...(state.confirmedMoves ?? []), proposal.action])];
      } else if (proposal.plan) {
        const { plan } = proposal, body = state.body, { at, pitch } = body;
        const key = pointKey(plan.landing);
        if (key === pointKey(plan.target)) state.tested.push(`${plan.contact}:${key}`);
        const prior = pixelsAt(first, at, pitch), vacancy = pixelsAt(second, at, pitch);
        if (sameLanding(first, second, state.body, plan.landing, state.beneath)) {
          const cue = !state.reserveBand && proposal.surface && key !== pointKey(at)
            ? trackReserveCue(first, second, proposal.surface, after.observation_ref, state.reserveCue) : undefined;
          if (cue) state.reserveCue = cue;
          else delete state.reserveCue;
          if (proposal.inset && !plan.contact && key === pointKey(plan.target)) state.crossed.push(key);
          state.body = { ...state.body, at: plan.landing, evidence: after.observation_ref };
          state.beneath = proposal.beneath ?? null;
          state.confirmedMoves = [...new Set([...(state.confirmedMoves ?? []), proposal.action])];
          if (proposal.managed) {
            if (proposal.pair) state.lastPair = proposal.pair;
            const effect = await managedEffect(proposal, second);
            if (effect && !effect.matched) state.reserveContradicted = true;
            if (effect?.matched && proposal.managed.effect) {
              if (proposal.managed.effect === 'recharge') {
                const measurement = measureManagedRefill(first, second, proposal.managed);
                if (measurement) {
                  const observed = `Contact at ${position(plan.landing)} raised the movement reserve from ${moves(measurement.from)} to ${moves(measurement.to)}.`;
                  const animation = observedTrackedRegions(frames, second, [{ label: 'Movement gauge', box: measurement.gauge }]);
                  return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
                    ...(animation ? { resolutionAnimation: animation } : {}) };
                }
              }
              const evidence = {
                recharge: 'Contact restored the visible reserve.',
                rotation: 'Contact applied the predicted rotation.',
                color: 'Contact changed the mobile glyph to the target color.',
                transport: 'The animated response reached the projected landing.',
                exit: 'Contact advanced the level.',
              };
              return reviewFramedArrival(first, second, frames, body, plan.landing, plan, proposal.managed, state.reserveBand,
                evidence[proposal.managed.effect], cue);
            }
          } else if (!state.rotation && proposal.pair && !plan.contact && key === pointKey(plan.target)) {
            const [next] = await morphologyPairs(second, 'eligible_components');
            const rotation = next.length === 1 && observedFramedRotation(proposal.pair, next[0]!,
              pixelsAt(first, plan.landing, pitch), after.observation_ref);
            if (rotation) {
              state.rotation = rotation;
              const turn = measuredContactTurn(first, second, proposal.pair.sites);
              if (turn) return reviewFramedArrival(first, second, frames, body, plan.landing, plan, proposal.managed, state.reserveBand,
                `The motif at ${position(turn.at)} rotated by a ${turn.amount} turn. The other motif stayed the same.`, cue, turn);
            }
          }
          return reviewFramedArrival(first, second, frames, body, plan.landing, plan, proposal.managed, state.reserveBand, undefined, cue);
        } else {
          const displaced = frames.length > 1 ? observedTransport(first, second, state.body, plan.landing) : null;
          if (displaced) {
            const edge = { from: at, action: proposal.action, landing: displaced, evidence: after.observation_ref };
            const previous = (state.transports ?? []).filter(item => item.action !== edge.action || pointKey(item.from) !== pointKey(at));
            state.transports = [...previous, edge];
            state.body = { ...state.body, at: displaced, evidence: edge.evidence };
            state.beneath = pixelsAt(first, displaced, pitch);
            return reviewFramedArrival(first, second, frames, body, displaced, plan, proposal.managed, state.reserveBand,
              'The animated response transported the same piece to a different landing from the one projected.');
          }
          state.blocked.push(key);
          if (vacancy.some((pixel, index) => pixel !== prior[index])) state.body = null;
        }
      }
      return { events: [] };
    },
    state: () => ({ ...state, transfer, reserveMeter: transfer ? meter.state() : null, gauge, cycleModel, cycle, compositeModel, composite, glyphMemory, glyphRoute,
      ...(firstColorContact ? { firstColorContact } : {}),
      ...(glyphWorkshop ? { glyphWorkshop } : {}), ...(fogCarry ? { fogCarry } : {}), ...(fogGlyph ? { fogGlyph } : {}) }),
    restore(value: NativeRecord) {
      const { transfer: savedTransfer, reserveMeter, gauge: savedGauge, cycleModel: savedModel, cycle: savedCycle,
        compositeModel: savedCompositeModel, composite: savedComposite, glyphMemory: savedGlyphMemory, glyphRoute: savedGlyphRoute,
        firstColorContact: savedColorContact, glyphWorkshop: savedGlyphWorkshop, fogCarry: savedFogCarry, fogGlyph: savedFogGlyph,
        ...local } = structuredClone(value);
      state = local as State;
      transfer = (savedTransfer ?? null) as Transfer | null;
      gauge = (savedGauge ?? null) as typeof gauge;
      cycleModel = (savedModel ?? null) as CycleKnowledge | null;
      cycle = (savedCycle ?? null) as CycleState | null;
      firstColorContact = savedColorContact as ColorContactProof | undefined;
      compositeModel = (savedCompositeModel ?? null) as CompositeCycleEvidence | null;
      composite = (savedComposite ?? null) as CompositeCycleState | null;
      glyphMemory = (savedGlyphMemory ?? null) as GlyphRouteMemory | null;
      glyphRoute = (savedGlyphRoute ?? null) as GlyphRouteState | null;
      glyphWorkshop = (savedGlyphWorkshop ?? null) as GlyphWorkshopState | null;
      fogCarry = (savedFogCarry ?? null) as typeof fogCarry;
      fogGlyph = (savedFogGlyph ?? null) as FogGlyphRoute | null;
      meter = new ObservedMeter();
      if (reserveMeter) meter.restore(reserveMeter as ReturnType<ObservedMeter['state']>);
    },
  };
}

async function managedEffect(proposal: Proposal, rows: NativeRows) {
  const planned = proposal.managed;
  if (planned?.effect === 'recharge') {
    const matched = planned.reserveBand ? reserveSteps(rows, planned.reserveBand) > planned.reserve
      : stripUnits(rows, planned.meter) > planned.meter.current_units;
    return { matched, reason: matched ? 'reserve_restored_by_contact' : 'predicted_recharge_absent' };
  }
  if (planned?.effect === 'color' && planned.mobileIndex !== undefined) {
    const [next] = await morphologyPairs(rows, 'eligible_components');
    const matched = next.length === 1 && next[0]!.palette_values[planned.mobileIndex] === planned.colorAfter;
    return { matched, reason: matched ? 'selective_color_confirmed' : 'predicted_color_absent' };
  }
  if (planned?.effect === 'transport' && planned.reserveBand) {
    const matched = reserveSteps(rows, planned.reserveBand) === planned.reserve - 1;
    return { matched, reason: matched ? 'observed_transport_landing_and_reserve' : 'transport_reserve_contradicted' };
  }
  if (planned?.effect === 'rotation' && proposal.rotation) {
    const [next] = await morphologyPairs(rows, 'eligible_components');
    const matched = next.length === 1 && framedResidual(next[0]!, proposal.rotation.peerScale) === planned.orientationAfter;
    return { matched, reason: matched ? 'selective_rotation_confirmed' : 'predicted_rotation_absent' };
  }
  if (planned?.effect === 'exit') return { matched: false, reason: 'predicted_exit_did_not_advance' };
  return null;
}

import { remoteChoiceRationale } from './choice-route-rationales.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { maximumCommittedActions, unchangedOutside } from './plan-step.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { publicActionLabels } from './public-command-label.ts';
import { measurePhasedSupport, observePhaseStep, phaseAffectedSupport, phaseFootprint, phaseTerrainChanges, planPhasedSupport,
  type PhasedSupport, type PhaseStep } from './phased-support-route.ts';
import { carriedTerrainChanges, measureCarriedSupport, nextCarriedStep, observeCarriedStep,
  type CarriedMeasurement, type CarriedStep, type CarriedSupport } from './carried-support-route.ts';

export const remoteSupportRouteId = 'sic_remote_support_route';
export const learnRemoteAccessId = 'sic_learn_remote_access';
export const remoteSupportRouteStrategies = {
  test_supported_translation: 'Identify which piece moves across the visible support',
  test_remote_support_control: 'Test whether the control changes a distant passage',
  follow_supported_route: 'Move along a passage on the current layout',
  change_support_to_continue: 'Use the measured control to prepare the next landing',
} as const;
const graph = compileStrategyGraph({ id: 'reach_target_across_switchable_supports', version: 1, order: 'FALLBACK',
  priorities: ['change_support_to_continue', 'follow_supported_route', 'test_remote_support_control', 'test_supported_translation'],
  strategies: {
    test_supported_translation: [{ fact: 'trial', expected: true, label: 'Two framed pieces and a uniquely measured group of remote controls are visible' }],
    test_remote_support_control: [{ fact: 'probe', expected: true, label: 'The moving piece is on stable support and a remote control has no observed effect yet' }],
    follow_supported_route: [{ fact: 'move', expected: true, label: 'The route starts with a movement across a measured support' }],
    change_support_to_continue: [{ fact: 'switch', expected: true, label: 'The route starts with a measured change of support and the piece can stay on its current cell' }],
  },
}, ['trial', 'probe', 'move', 'switch']);

type Strategy = keyof typeof remoteSupportRouteStrategies;
type Piece = { at: NativePoint; color: number; floor: number };
type Control = { box: NativeBox; color: number };
type Edit = readonly [x: number, y: number, before: number, after: number];
type Pad = { at: NativePoint; floor: number; pixels: number[] };
type Circuit = { button: Control; pads: [Pad, Pad]; pickups: Acquisition[] };
type Scene = { arena: NativeBox; panel: NativeBox; template: string; pitch: number; candidates: Piece[]; controls: Control[]; supports: number[];
  circuit?: Circuit };
type Transfer = { epoch: number; pitch: number; actor: number; target: number; controlColors: number[]; evidence: string[];
  template?: string; portalConfirmed?: boolean };
type Acquisition = { at: NativePoint; color: number; floor: number };
type State = { epoch: number; scene: Scene; actor: Piece | null; target: Piece | null; effects: (Edit[] | null)[];
  evidence: string[]; effectRefs?: (string | null)[]; stopped: boolean; count: number; recalled?: Transfer; triedAcquisitions?: string[];
  transferred?: boolean };
type Move = { command: NativeCommand; landing: NativePoint | null; floor: number | null; control: number | null; acquisition?: Acquisition;
  transfer?: Control };
type Proposal = NativeProposal & { strategy: Strategy; local: State; move: Move; needId: string; route?: readonly Move[] };
type PhaseMemory = { epoch: number; scene: PhasedSupport; refs: string[]; lastRef: string; stopped: boolean };
type PhaseProposal = NativeProposal & { phased: PhaseMemory; step: PhaseStep; needId: string };
type RefusedWalk = { from: NativePoint; landing: NativePoint; observationRef: string };
type CarriedControlClue = { appearedAt?: string; terrain?: { ref: string; cells: number } };
type CarryMemory = { epoch: number; model: CarriedSupport; refs: string[]; lastRef: string; stopped: boolean;
  refusedWalk?: RefusedWalk; controlClues?: Record<number, CarriedControlClue> };
type CarryProposal = NativeProposal & { carried: CarryMemory; carryStep: CarriedStep; needId: string };
type RemoteProposal = Proposal | PhaseProposal | CarryProposal;
const isPhased = (proposal: RemoteProposal): proposal is PhaseProposal => 'phased' in proposal;
const isCarried = (proposal: RemoteProposal): proposal is CarryProposal => 'carried' in proposal;
const directions = [
  ['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0],
] as const;
const inside = (outer: NativeBox, inner: NativeBox) =>
  outer[0] <= inner[0] && outer[1] <= inner[1] && outer[2] >= inner[2] && outer[3] >= inner[3];
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const cell = ([x, y]: NativePoint, pitch: number): NativeBox => [x, y, x + pitch - 1, y + pitch - 1];
const origin = ([x, y]: NativeBox): NativePoint => [x, y];
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const pixelAt = (rows: NativeRows, [x, y]: NativePoint) => rows[y]?.[x];
const position = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const pixelCount = (count: number) => `${count} ${count === 1 ? 'pixel' : 'pixels'}`;
const controlTemplate = (part: ReturnType<typeof geometricComponents>[number]) =>
  JSON.stringify([width(part.bbox), height(part.bbox), part.mask]);

function editBounds(edits: readonly Edit[]): NativeBox {
  const [x, y] = edits[0]!;
  return edits.reduce<NativeBox>(([l, t, r, b], [u, v]) =>
    [Math.min(l, u), Math.min(t, v), Math.max(r, u), Math.max(b, v)], [x, y, x, y]);
}

function affectedFootprints(local: State, edits: readonly Edit[]): NativePoint[] {
  const { actor, target, scene: { arena, pitch, circuit } } = local;
  if (!actor) return [];
  const aligned = (pixel: number, start: number) => start + Math.floor((pixel - start) / pitch) * pitch;
  const sites = new Map<string, NativePoint>();
  for (const [x, y] of edits) {
    const at: NativePoint = [aligned(x, actor.at[0]), aligned(y, actor.at[1])];
    if (inside(arena, cell(at, pitch)) && !same(at, actor.at) && !(target && same(at, target.at))
      && !circuit?.pads.some(pad => same(pad.at, at))) sites.set(at.join(','), at);
  }
  return [...sites.values()];
}

function changedFooting(local: State, edits: readonly Edit[], before: NativeRows, after: NativeRows, supports: readonly number[]) {
  const { pitch } = local.scene;
  return affectedFootprints(local, edits).map(at => {
    const prior = uniform(before, at, pitch), next = uniform(after, at, pitch);
    return { at, wasSupported: prior !== null && local.scene.supports.includes(prior),
      isSupported: next !== null && supports.includes(next) };
  }).filter(({ wasSupported, isSupported }) => wasSupported !== isSupported);
}

function projectedSwitch(local: State, edits: readonly Edit[], rows: NativeRows) {
  const forward = edits.every(([x, y, before]) => rows[y]?.[x] === before);
  if (!forward && !edits.every(([x, y, , after]) => rows[y]?.[x] === after)) return [];
  const copy: number[][] = rows.map(row => [...row]);
  for (const [x, y, before, after] of edits) copy[y]![x] = forward ? after : before;
  return changedFooting(local, edits, rows, copy, local.scene.supports);
}

function firstLandingInChangedArea(local: State, path: readonly Move[], step: number) {
  const control = path[step]?.control;
  const edits = control == null ? null : local.effects[control];
  if (!edits?.length) return undefined;
  for (const next of path.slice(step + 1)) {
    if (next.control === control) break;
    if (!next.landing) continue;
    const box = cell(next.landing, local.scene.pitch);
    if (edits.some(([x, y]) => inside(box, [x, y, x, y]))) return next.landing;
  }
  return undefined;
}

function explainNextRouteChange(local: State, path: readonly Move[], index: number) {
  const offset = path.slice(index + 1).findIndex(next => next.control !== null || next.transfer);
  if (offset < 0) return undefined;
  const nextIndex = index + offset + 1;
  const next = path[nextIndex]!;
  const when = `In ${offset + 1} more ${offset === 0 ? 'command' : 'commands'}`;
  if (next.transfer && next.landing) return `${when}, the route uses the patterned pad to reach ${position(next.landing)}.`;
  if (next.control === null) return undefined;
  const at = position(center(local.scene.controls[next.control]!.box));
  const landing = firstLandingInChangedArea(local, path, nextIndex);
  const finish = landing ? ` to change the support near the later landing at ${position(landing)}` : '';
  return `${when}, the route uses the measured control at ${at}${finish}.`;
}

function explainRouteStep(local: State, move: Move, path: readonly Move[], index: number, rows: NativeRows,
  palette: readonly string[], acquisition?: Acquisition) {
  const { actor, target, effects } = local;
  if (!actor) return {
    why: `${publicActionLabels[move.command.action_ref]} has a supported landing next to the pieces at ${local.scene.candidates.map(piece => position(piece.at)).join(' and ')}. Testing that direction can distinguish which piece receives the command.`,
    expected: 'One piece should shift by one cell while the other keeps its position.',
  };
  if (move.transfer) return {
    why: local.transferred
      ? `An earlier use of the matching control moved the active piece between the patterned pads. Repeating it can take the piece across the gap to ${position(move.landing!)}.`
      : `The active piece is on one of two matching pads. This control matches the pair and is a candidate for reaching the other pad at ${position(move.landing!)}.`,
    expected: `Check whether the piece appears on the other pad at ${position(move.landing!)} and whether the passage layout stays fixed.`,
  };
  if (move.control !== null) {
    const edits = effects[move.control];
    const selected = local.scene.controls[move.control]!;
    const matchingRegion = local.scene.supports.includes(selected.color);
    const at = position(center(selected.box));
    const landing = firstLandingInChangedArea(local, path, index);
    const link = landing ? ` The next landing over part of that changed area is at ${position(landing)}.` : '';
    const changes = edits?.length ? terrainChangeDetails(projectedSwitch(local, edits, rows)) : '';
    const untested = local.scene.controls.flatMap((control, index) => index !== move.control && effects[index] === null
      && control.color !== actor.floor ? [{ id: `${colorName(control.color, palette)} control at ${position(center(control.box))}`,
        applicability: 'applicable', result: 'lower_priority',
        reason: 'This control has no recorded effect yet. The chosen control comes first in the current test order.' }] : []);
    return edits?.length ? {
      why: `An earlier click at ${at} changed ${pixelCount(edits.length)} near ${position(origin(editBounds(edits)))}.${link} The active piece can wait on a support the change leaves in place.`,
      expected: `Check the measured passage region while both pieces stay in place.${changes ? ` ${changes}` : ''}`,
    } : {
      why: matchingRegion ? `The control at ${at} is first among controls with no recorded effect. Its ${colorName(selected.color, palette)} color matches part of the passage, which gives SIC a region to check. The active piece is on ${colorName(actor.floor, palette)} support, so SIC can test the control from here.`
        : `Contact with a marker revealed the control at ${at}. It is first among controls with no recorded effect. Test the passage while the piece waits on its current support.`,
      expected: `Check whether a distant part of the passage changes while the active piece stays at ${position(actor.at)}${target ? ` and the other stays at ${position(target.at)}` : ''}.`,
      ...(untested.length ? { alternatives: untested } : {}),
    };
  }
  const destination = acquisition ? `the marker at ${position(acquisition.at)}`
    : `the other piece at ${position(target!.at)}`;
  const stepsLeft = Math.max(path.length - index, 1);
  const route = `The current measured route to ${destination} has ${stepsLeft} ${stepsLeft === 1 ? 'action' : 'actions'} left.`;
  const milestone = explainNextRouteChange(local, path, index);
  const next = position(move.landing!);
  const support = move.floor === null ? 'visible' : colorName(move.floor, palette);
  const why = acquisition ? `The modeled route to the other piece is still missing, so SIC tries a marker whose color has no matching control yet. The ${support} tile at ${next} is the next step toward it.`
    : `The ${support} tile at ${next} supports the whole piece on the way to ${destination}.`;
  return {
    why: [why, milestone ?? route].join(' '),
    expected: acquisition && same(move.landing!, acquisition.at)
      ? `The piece should reach ${position(move.landing!)}. Check whether contact adds a matching control to the panel.`
      : `The piece should move to ${position(move.landing!)} and expose the support beneath its previous position.`,
  };
}

function terrainChangeDetails(changes: readonly { at: NativePoint; wasSupported: boolean; isSupported: boolean }[]) {
  const opened = changes.filter(change => !change.wasSupported && change.isSupported);
  const closed = changes.filter(change => change.wasSupported && !change.isSupported);
  const describe = (cells: typeof opened, change: 'gain' | 'lose') => cells.length
    ? `The cell at ${position(cells[0]!.at)}${cells.length > 1 ? ` and ${cells.length - 1} ${cells.length === 2 ? 'other cell' : 'other cells'}` : ''} ${change}${cells.length === 1 ? 's' : ''} ground support.` : '';
  const details = [describe(opened, 'gain'), describe(closed, 'lose')].filter(Boolean).join(' ');
  return details || (changes.length ? `The terrain changes at ${position(changes[0]!.at)}${changes.length > 1 ? ` and ${changes.length - 1} other ${changes.length === 2 ? 'cell' : 'cells'}` : ''}.` : '');
}

function explainCarriedStep(model: CarriedSupport, step: CarriedStep, clue?: CarriedControlClue) {
  const route = step.route;
  const destinationLabel = route && { destination: 'marked destination', control_mark: 'mark that may reveal a control', transfer_pad: 'transfer pad' }[route.purpose];
  const onward = route ? ` The projected route reaches the ${destinationLabel} at ${position(route.destination)} in ${route.commands} ${route.commands === 1 ? 'command' : 'commands'} from here.` : '';
  switch (step.kind) {
    case 'grip': return {
      why: 'The opening of the tool now lines up with the handle. This position lets SIC test whether the two pieces can attach.',
      expected: 'Check whether the tool changes shape around the handle. A later movement must show whether the support moves with it.',
    };
    case 'button': {
      const destination = step.expectedTool && position(step.expectedTool);
      const at = position(step.point);
      return {
        why: model.grip === 'held' && destination
          ? `Earlier clicks showed that the tool carries the support. The projected position at ${destination} lets SIC reposition it while the cursor waits.${onward}`
          : step.approachesGrip
            ? `The movement measured for the control at ${at} brings the tool’s opening closest to the handle among the available movements.`
            : destination ? `This control previously moved the tool to ${destination}. Reuse that step to reach a position where SIC can test another command.`
              : `The cursor can stay on its current support while SIC measures a control with no recorded return at this tool position. Clicking at ${at} tests where the tool moves${model.grip === 'held' ? ' and whether the support follows it' : ''}.`,
        expected: destination ? `Check whether the tool reaches ${destination}, with the cursor still on its current cell.`
          : 'Compare the tool and support positions before and after the command while the cursor stays in place.',
      };
    }
    case 'walk': {
      const landing = position(step.expectedActor);
      return {
        why: step.discoveryInk !== undefined ? `The supported route reaches the mark at ${landing}. Entering it can test whether it grants another control.`
          : step.carried ? `The cursor can cross the gap because the placed support covers the entire landing at ${landing}.${onward}`
            : `The cursor can reach ${landing} because the terrain there supports its entire footprint with the tool in its current position.${onward}`,
        expected: step.discoveryInk !== undefined ? `Check for a new matching control after the cursor reaches ${landing}.`
          : `The cursor should move to ${landing} with the tool in the same position.`,
      };
    }
    case 'portal': return {
      why: 'The cursor has reached one of two matching pads. The paired control provides a route to the other side.',
      expected: `Check whether the cursor appears on the other pad at ${position(step.expectedActor)} while the tool stays in place.`,
    };
    case 'switch': {
      const sampled = model.switchCycles?.find(cycle => cycle.index === step.index)?.phases.length ?? 0;
      const phase = step.expectedPhase;
      const changes = phase === undefined ? '' : terrainChangeDetails(carriedTerrainChanges(model, step.index, phase));
      const control = model.layout.switches[step.index];
      const evidence = clue?.terrain?.ref ?? clue?.appearedAt;
      const intro = clue?.terrain ? `An earlier click here changed ${clue.terrain.cells} passage ${clue.terrain.cells === 1 ? 'cell' : 'cells'} while the cursor stayed in place.`
        : clue?.appearedAt ? 'The control appeared on the panel after the cursor reached a matching mark.'
          : 'This square is a separate control on the panel.';
      return {
        why: step.measureCycle ? `The cursor has stable footing for testing the switch at ${position(step.point)}. SIC has logged ${sampled} ${sampled === 1 ? 'layout' : 'layouts'} so far and needs to see which layout follows before relying on a cycle.`
          : step.probe ? `${intro} The stable footing lets SIC test what clicking at ${position(step.point)} changes in the passage from here.`
            : `${intro} The cursor can keep its footing while the control at ${position(step.point)} prepares a layout used by the plan.${onward}`,
        expected: phase !== undefined ? `Check for measured layout ${phase + 1} while the cursor stays on its current cell.${changes ? ` ${changes}` : ''}`
          : step.edits?.length ? `Check the ${step.edits.length} passage ${step.edits.length === 1 ? 'cell' : 'cells'} expected to change while the cursor keeps its footing.`
            : 'Check what changes in the passage and whether the cursor keeps its footing throughout the return.',
        ...(evidence ? { primaryEvidence: evidence } : {}),
        ...(control ? { boardFocus: [{ label: 'Passage control under test', box: control.box }], retainDecisionBoard: true } : {}),
      };
    }
  }
}

function recordCarriedControl(carried: CarryMemory, update: CarriedSupport, step: CarriedStep,
  measured: CarriedMeasurement, ref: string) {
  const existing = carried.controlClues;
  const discovered = carried.model.layout.switches.length;
  if (update.layout.switches.length > discovered) return { ...existing, [discovered]: { appearedAt: ref } };
  if (step.kind !== 'switch' || !measured.changedCells || measured.from.some((coordinate, i) => coordinate !== measured.to[i])) return existing;
  return { ...existing, [step.index]: { ...existing?.[step.index], terrain: { ref, cells: measured.changedCells } } };
}

function carriedReturn(model: CarriedSupport, update: CarriedSupport, step: CarriedStep, measured: CarriedMeasurement,
  refusedWalk: RefusedWalk | undefined, settled: NativeRows, frames: readonly NativeRows[]) {
  const { from, to, toolFrom, toolTo, changedCells, cursorFlashFrame } = measured;
  if ((update.interruptedSwitches?.length ?? 0) > (model.interruptedSwitches?.length ?? 0)) return {
    events: [], resolutionFinding: { verdict: 'refuted' as const,
      observed: 'The cursor’s whole cell changed during the animation. The cursor was back at the same position when the board settled. This footing is excluded for this switch.' },
    ...(cursorFlashFrame === undefined ? {} : { resolutionAnimation: { frameIndex: cursorFlashFrame, bounds: cell(from, model.layout.pitch) } }),
  };
  if ((update.phaseRefusals?.length ?? 0) > (model.phaseRefusals?.length ?? 0)) return {
    events: [], resolutionFinding: { verdict: 'refuted' as const,
      observed: `The passage stayed in its current measured layout from ${position(from)}. SIC recorded this position and layout so the route search can avoid repeating the same attempt.` },
  };
  if (refusedWalk) {
    const observed = `The cursor stayed at ${position(from)}. It did not reach the predicted landing at ${position(refusedWalk.landing)}. `
      + 'SIC records this blocked move for the observed landing surface.';
    const pitch = model.layout.pitch;
    const resolutionAnimation = observedTrackedRegions(frames, settled, [
      { label: 'Cursor’s starting position', box: cell(from, pitch) },
      { label: 'Predicted landing', box: cell(refusedWalk.landing, pitch) },
    ]);
    return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'refuted' as const, observed },
      ...(resolutionAnimation ? { resolutionAnimation } : {}) };
  }
  let observed: string;
  switch (step.kind) {
    case 'grip': observed = update.grip === 'pending'
      ? 'The tool changed shape while the cursor and support stayed put. A joint movement is still needed to confirm the grip.'
      : 'The tool kept the same shape at this alignment. The grip remains unconfirmed.'; break;
    case 'button': {
      const sites = measured.buttonSites;
      if (!sites) return { events: [] };
      const start = origin(sites.support[0]), finish = origin(sites.support[1]);
      const cursor = `The cursor settled at its starting position, ${position(to)}.`;
      if (same(toolFrom, toolTo)) {
        observed = `On the settled board the tool remains at ${position(toolFrom)} and the support remains at ${position(start)}. ${cursor}`;
        break;
      }
      const tool = `The tool moved from ${position(toolFrom)} to ${position(toolTo)}.`;
      const support = same(start, finish) ? `The support stayed at ${position(start)}.`
        : `The support moved with it, from ${position(start)} to ${position(finish)}.`;
      const proof = observedTrackedRegions(frames, settled, [
        { label: 'Tool position before and after', box: encloseReturnRegions(sites.tool[0], [sites.tool[1]]) },
        { label: 'Support position before and after', box: encloseReturnRegions(sites.support[0], [sites.support[1]]) },
        { label: 'Cursor’s unchanged position', box: cell(to, model.layout.pitch) },
      ]);
      return { events: [], reviewEvidence: `${tool} ${support} ${cursor}`, ...(proof ? { resolutionAnimation: proof } : {}) };
    }
    case 'switch': {
      const cycle = update.switchCycles?.find(item => item.index === step.index);
      const priorCycle = model.switchCycles?.find(item => item.index === step.index);
      const change = changedCells ? `${changedCells} passage ${changedCells === 1 ? 'cell changed' : 'cells changed'} while the cursor kept its position.`
        : 'The tracked passage cells kept the same appearance when the board settled.';
      if (step.measureCycle && cycle?.period && !priorCycle?.period) {
        observed = cycle.period === 1 ? 'Repeated uses of the control showed the same settled layout. The cursor kept its position.'
          : `${change} The measured layout returned after a cycle of ${cycle.period} uses of the control.`;
      } else if (step.expectedPhase !== undefined) {
        const details = terrainChangeDetails(carriedTerrainChanges(model, step.index, step.expectedPhase));
        observed = `The passage matched layout ${step.expectedPhase + 1}. ${change}${details ? ` ${details}` : ''}`;
      } else observed = change;
      break;
    }
    case 'walk': observed = `The cursor reached ${position(to)} ${step.carried ? 'on the placed support' : 'on the terrain'}.`;
      if (step.discoveryInk !== undefined) observed += update.layout.switches.length > model.layout.switches.length
        ? ' Contact revealed a new matching control.' : ' The panel kept the same set of detected controls.';
      break;
    case 'portal': observed = `The cursor appeared on the paired pad at ${position(to)} while the tool stayed in place.`; break;
  }
  return { events: [], reviewEvidence: observed };
}

function explainPhasedStep(scene: PhasedSupport, step: PhaseStep, route: readonly PhaseStep[]) {
  const at = (cell: number) => position(origin(phaseFootprint(scene.terrain, cell)));
  const target = at(scene.target);
  const landing = at(step.next.cell);
  if ('control' in step && step.probing) {
    const sampled = scene.cycles[step.control]!.phases.length;
    return {
      why: `SIC can plan a crossing once it knows the order in which this control changes the terrain. It has measured ${sampled} ${sampled === 1 ? 'layout' : 'layouts'} and can test the control at ${position(center(scene.controls[step.control]!))} with the cursor starting on supported ground at ${landing}.`,
      expected: `Check that the cursor stays at ${landing}. Compare the terrain with its starting layout. A match closes the measured cycle. Otherwise record which cells changed.`,
    };
  }
  if ('control' in step) {
    const on = position(center(scene.controls[step.control]!));
    const layout = step.next.phases[step.control]! + 1;
    const changes = phaseTerrainChanges(scene, scene.position, step.next);
    const sameControl = (leg: PhaseStep) => 'control' in leg && leg.control === step.control;
    const supportedLanding = (after: number, edits: typeof changes) => {
      const later = route.slice(after + 1);
      const nextUse = later.findIndex(sameControl);
      return (nextUse < 0 ? later : later.slice(0, nextUse)).find(leg => 'direction' in leg
        && edits.some(change => change.cell === leg.next.cell && !change.wasSupported && change.isSupported));
    };
    const supportedByChange = supportedLanding(0, changes);
    const nextDifferentCommand = route.findIndex(leg => !sameControl(leg));
    const finalUse = nextDifferentCommand === -1 ? route.length - 1 : nextDifferentCommand - 1;
    const laterPhase = finalUse > 0 ? route[finalUse]?.next : undefined;
    const laterLanding = !supportedByChange && laterPhase
      ? supportedLanding(finalUse, phaseTerrainChanges(scene, scene.position, laterPhase)) : undefined;
    const next = route[1];
    const delayedSupport = laterLanding && laterPhase ? {
      box: phaseFootprint(scene.terrain, laterLanding.next.cell),
      phase: laterPhase.phases[step.control]! + 1,
    } : undefined;
    const onward = supportedByChange ? ` This layout adds ground support for the planned landing at ${at(supportedByChange.next.cell)}.`
      : delayedSupport ? ` From here the plan uses this control ${finalUse + 1} times, including this click. In measured layout ${delayedSupport.phase}, the planned landing at ${position(origin(delayedSupport.box))} gains support.`
        : next && 'direction' in next ? ` The next move then leads to ${at(next.next.cell)}.` : '';
    const details = terrainChangeDetails(changes);
    const foot = supportedByChange ? phaseFootprint(scene.terrain, supportedByChange.next.cell) : delayedSupport?.box;
    return {
      why: `This click advances the control at ${on} from measured layout ${scene.position.phases[step.control]! + 1} to layout ${layout}. The cursor stays supported at ${landing} while the route toward ${target} is prepared.${onward}`,
      expected: `Check for measured layout ${layout} with the cursor still at ${landing}.${details ? ` ${details}` : ''}`,
      ...(foot ? { boardFocus: [{ label: 'Footing while the layout changes', box: phaseFootprint(scene.terrain, step.next.cell) },
        { label: delayedSupport ? `Landing supported in layout ${delayedSupport.phase}` : 'Landing supported by this click', box: foot }] } : {}),
    };
  }
  if ('portal' in step) return {
    why: `The route to ${target} uses the previously verified transfer from the patterned pad at ${at(scene.position.cell)} to its partner at ${landing}.`,
    expected: `The cursor should land on the matching pad at ${landing} with the terrain in the same layout.`,
  };
  const nextInteraction = route.findIndex(candidate => !('direction' in candidate));
  const walking = nextInteraction < 0 ? route : route.slice(0, nextInteraction);
  const interaction = route[nextInteraction], waypoint = walking.at(-1)?.next ?? step.next;
  const stop = at(waypoint.cell);
  let purpose = 'Reach the marked target across the supported terrain';
  let destination = `Marked target at ${target}`;
  let approach = `This leg continues to the marked target at ${target}.`;
  if (interaction && 'control' in interaction) {
    const control = position(center(scene.controls[interaction.control]!));
    const losesSupport = phaseTerrainChanges(scene, waypoint, interaction.next)
      .some(change => change.cell === scene.position.cell && change.wasSupported && !change.isSupported);
    purpose = 'Reach a foothold before switching the terrain';
    destination = `Foothold at ${stop}`;
    approach = `After ${walking.length} ${walking.length === 1 ? 'move' : 'moves'}, including this one, the cursor can wait at ${stop} while the control at ${control} changes the terrain.`
      + (losesSupport ? ' That change would remove support from the cursor’s current position.' : '');
  } else if (interaction && 'portal' in interaction) {
    purpose = 'Reach the patterned pad for the measured transfer';
    destination = `Patterned pad at ${stop}`;
    approach = `The pad at ${stop} gives access to the verified transfer to ${at(interaction.next.cell)}.`;
  }
  const points = [scene.position, ...walking.map(leg => leg.next)]
    .map(({ cell }) => center(phaseFootprint(scene.terrain, cell)));
  return {
    purpose,
    why: `The current layout supports this move to ${landing}. ${approach} The shortest route SIC found to the target takes ${route.length} ${route.length === 1 ? 'command' : 'commands'} from here.`,
    expected: `The cursor should land at ${landing} with the terrain in the same layout.`,
    ...(points.length > 1 && points.length <= 256 ? { projectedPaths: { destination, paths: [points] } } : {}),
  };
}

function phaseReturn(scene: PhasedSupport, step: PhaseStep, update: PhasedSupport) {
  const at = position(origin(phaseFootprint(scene.terrain, step.next.cell)));
  if ('control' in step) {
    const cycle = update.cycles[step.control]!;
    if (step.probing) {
      if (cycle.closed) return `The terrain returned to its starting layout after ${cycle.phases.length} ${cycle.phases.length === 1 ? 'use' : 'uses'} of the control. The cursor stayed at ${at}.`;
      const cells = cycle.phases.at(-1)!.length;
      return `The measured layout differs from the starting layout at ${cells} ${cells === 1 ? 'cell' : 'cells'}. The cursor stayed at ${at}.`;
    }
    const details = terrainChangeDetails(phaseTerrainChanges(scene, scene.position, step.next));
    return `The terrain matched the measured layout ${step.next.phases[step.control]! + 1}. The cursor stayed at ${at}.${details ? ` ${details}` : ''}`;
  }
  return 'portal' in step ? `The cursor appeared on the matching pad at ${at} and the passage kept its layout.`
    : `The cursor reached ${at} with the passage still in the same layout.`;
}

function carriedArrival(model: CarriedSupport, step: CarriedStep, first: NativeRows, frames: readonly NativeRows[]) {
  if (step.kind !== 'walk') return undefined;
  const { pitch, actorInk, targetInk } = model.layout;
  const destination = step.expectedActor;
  if (uniform(first, destination, pitch) !== targetInk) return undefined;
  const direction = directions.find(([key]) => key === step.direction);
  if (!direction) return undefined;
  const [, dx, dy] = direction;
  const source: NativePoint = [destination[0] - dx * pitch, destination[1] - dy * pitch];
  if (uniform(first, source, pitch) !== actorInk) return undefined;
  const departure = cell(source, pitch), arrival = cell(destination, pitch);
  return observedCompletionFrame(frames, encloseReturnRegions(departure, [arrival]), frame =>
    uniform(frame, destination, pitch) === actorInk && uniform(frame, source, pitch) !== actorInk
    && unchangedOutside(first, frame, [departure, arrival]));
}

function uniform(rows: NativeRows, [x, y]: NativePoint, pitch: number): number | null {
  const value = pixelAt(rows, [x, y]);
  if (value === undefined || y + pitch > rows.length || x + pitch > rows[0]!.length) return null;
  for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) if (rows[y + dy]![x + dx] !== value) return null;
  return value;
}

const patch = (rows: NativeRows, [x, y]: NativePoint, pitch: number) => rows.slice(y, y + pitch).flatMap(row => row.slice(x, x + pitch));
const diagonalPad = (pixels: readonly number[]) => pixels.length === 4 && pixels[0] === pixels[3] && pixels[1] === pixels[2] && pixels[0] !== pixels[1];
const padVisible = (rows: NativeRows, pad: Pad, pitch: number) => {
  const actual = patch(rows, pad.at, pitch);
  return diagonalPad(actual) && actual.every(ink => pad.pixels.includes(ink));
};

function measureCircuit(rows: NativeRows, known: Transfer): Scene | null {
  const { pitch, template } = known;
  if (pitch !== 2 || !template) return null;
  const parts = geometricComponents(rows);
  const regions = parts.filter(part => !part.rectangular && part.area * 5 >= rows.length * rows[0]!.length);
  const scenes: Scene[] = [];
  for (const field of regions) for (const panel of regions) {
    if (field === panel || field.bbox[0] <= panel.bbox[2] && panel.bbox[0] <= field.bbox[2]) continue;
    const controls = parts.filter(part => inside(panel.bbox, part.bbox) && controlTemplate(part) === template
      && pixelAt(rows, center(part.bbox)) === part.color).map(part => ({ box: part.bbox, color: part.color }));
    if (controls.length < 3 || controls.length > 5 || new Set(controls.map(control => control.color)).size !== controls.length) continue;
    const actors = parts.filter(part => inside(field.bbox, part.bbox) && part.rectangular
      && width(part.bbox) === pitch && height(part.bbox) === pitch && part.color === known.actor);
    const targets = parts.filter(part => inside(field.bbox, part.bbox) && part.rectangular
      && width(part.bbox) === pitch && height(part.bbox) === pitch && part.color === known.target);
    if (actors.length !== 1 || targets.length !== 1) continue;
    const start = origin(actors[0]!.bbox), goal = origin(targets[0]!.bbox);
    const aligned = ([x, y]: NativePoint) => (x - start[0]) % pitch === 0 && (y - start[1]) % pitch === 0;
    if (!aligned(goal)) continue;
    const excluded = [field.color, known.actor, known.target];
    const floorAt = ([x, y]: NativePoint) => {
      const adjacent = directions.map(([, dx, dy]) => uniform(rows, [x + dx * pitch, y + dy * pitch], pitch));
      const colors = [...new Set(adjacent)].filter((ink): ink is number =>
        ink !== null && !excluded.includes(ink) && adjacent.filter(value => value === ink).length >= 2);
      return colors.length === 1 ? colors[0]! : null;
    };
    const actorFloor = floorAt(start), goalFloor = floorAt(goal);
    if (actorFloor === null || goalFloor === null || actorFloor !== goalFloor) continue;
    const terrain = parts.filter(part => part.rectangular && inside(field.bbox, part.bbox) && aligned(origin(part.bbox))
      && width(part.bbox) % pitch === 0 && height(part.bbox) % pitch === 0 && !excluded.includes(part.color));
    const supports = [...new Set([actorFloor, ...terrain.map(part => part.color)])];
    const [l,t,r,b] = field.bbox;
    const first = (anchor: number, from: number) => from + ((anchor - from) % pitch + pitch) % pitch;
    const markers: { at: NativePoint; inks: number[]; pixels: number[]; floor: number }[] = [];
    const pickups: Acquisition[] = [];
    for (let y = first(start[1], t); y + pitch - 1 <= b; y += pitch) {
      for (let x = first(start[0], l); x + pitch - 1 <= r; x += pitch) {
        const at: NativePoint = [x, y], pixels = patch(rows, at, pitch), inks = [...new Set(pixels)];
        if (inks.length !== 2 || inks.some(ink => excluded.includes(ink))) continue;
        if (diagonalPad(pixels)) {
          const floor = floorAt(at);
          if (floor === actorFloor && !inks.includes(floor)) markers.push({ at, inks, pixels, floor });
        } else if (pixels.filter(ink => ink === actorFloor).length === 1) {
          const color = inks.find(ink => ink !== actorFloor)!;
          if (!controls.some(control => control.color === color)) pickups.push({ at, color, floor: actorFloor });
        }
      }
    }
    const linked = controls.flatMap<Pick<Circuit, 'button' | 'pads'>>(button => {
      const endpoints = markers.filter(marker => marker.inks.includes(button.color));
      const [first, second] = endpoints;
      return endpoints.length === 2 && first && second && first.inks.every(ink => second.inks.includes(ink))
        ? [{ button, pads: [first, second] }] : [];
    });
    if (linked.length !== 1 || new Set(pickups.map(item => item.color)).size !== 1 || pickups.length > 4) continue;
    const { button, pads } = linked[0]!, other = controls.filter(control => control !== button);
    if (other.some(control => !supports.includes(control.color))) continue;
    scenes.push({ arena: field.bbox, panel: panel.bbox, template, pitch, supports,
      controls: other, candidates: [{ at: start, color: known.actor, floor: actorFloor }, { at: goal, color: known.target, floor: goalFloor }],
      circuit: { button, pads, pickups } });
  }
  return scenes.length === 1 ? scenes[0]! : null;
}

function measureScene(rows: NativeRows, recalled?: Transfer | null): Scene | null {
  const parts = geometricComponents(rows);
  const regions = parts.filter(part => !part.rectangular && part.area * 5 >= rows.length * rows[0]!.length);
  const scenes: Scene[] = [];
  for (const field of regions) for (const panel of regions) {
    if (field === panel || (field.bbox[0] <= panel.bbox[2] && panel.bbox[0] <= field.bbox[2])) continue;
    const controls = parts.filter(part => !part.rectangular && part.area >= 8 && inside(panel.bbox, part.bbox)
      && part.color !== panel.color && pixelAt(rows, center(part.bbox)) === part.color);
    if (controls.length < (recalled ? 1 : 2) || controls.length > (recalled ? 6 : 3)
      || new Set(controls.map(part => part.color)).size !== controls.length) continue;
    if (new Set(controls.map(controlTemplate)).size !== 1) continue;
    const pieces = parts.filter(part => part.rectangular && width(part.bbox) === height(part.bbox) && width(part.bbox) >= 2
      && (!recalled || (width(part.bbox) === recalled.pitch && [recalled.actor, recalled.target].includes(part.color)))
      && inside(field.bbox, part.bbox) && part.color !== field.color).flatMap(part => {
      const [x, y] = origin(part.bbox), pitch = width(part.bbox);
      const surrounds = directions.map(([, dx, dy]) => uniform(rows, [x + dx * pitch, y + dy * pitch], pitch));
      if (recalled) {
        const votes = new Map<number, number>();
        for (const value of surrounds) if (value !== null && value !== field.color && value !== recalled.actor && value !== recalled.target) {
          votes.set(value, (votes.get(value) ?? 0) + 1);
        }
        const winners = [...votes].filter(([, count]) => count >= 2);
        return winners.length === 1 ? [{ part, floor: winners[0]![0] }] : [];
      }
      return surrounds[0] !== null && surrounds[0] !== undefined && surrounds[0] !== field.color
        && surrounds.every(value => value === surrounds[0]) ? [{ part, floor: surrounds[0] }] : [];
    });
    if (pieces.length !== 2) continue;
    const [first, second] = pieces as [typeof pieces[number], typeof pieces[number]];
    const pitch = width(first.part.bbox);
    const candidates = pieces.map(({ part, floor }) => ({ at: origin(part.bbox), color: part.color, floor }));
    if (pitch !== width(second.part.bbox) || first.floor !== second.floor || first.part.color === second.part.color
      || candidates.some(({ at: [x, y] }) => (x - candidates[0]!.at[0]) % pitch || (y - candidates[0]!.at[1]) % pitch)) continue;
    const supports = new Set(parts.filter(part => part.rectangular && part.area >= pitch * pitch && inside(field.bbox, part.bbox)
      && width(part.bbox) % pitch === 0 && height(part.bbox) % pitch === 0
      && (part.bbox[0] - candidates[0]!.at[0]) % pitch === 0 && (part.bbox[1] - candidates[0]!.at[1]) % pitch === 0)
      .map(part => part.color));
    candidates.forEach(piece => supports.delete(piece.color));
    supports.delete(field.color);
    if (!controls.every(control => supports.has(control.color))) continue;
    scenes.push({ arena: field.bbox, panel: panel.bbox, template: controlTemplate(controls[0]!), pitch, candidates,
      controls: controls.map(control => ({ box: control.bbox, color: control.color })),
      supports: [...supports] });
  }
  return scenes.length === 1 ? scenes[0]! : null;
}

function remoteEdits(first: NativeRows, second: NativeRows, arena: NativeBox, control: Control, recalled: boolean, circuit = false) {
  const edits: Edit[] = [], [l, t, r, b] = arena;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    const before = first[y]![x]!, after = second[y]![x]!;
    if (before === after) continue;
    if (!recalled && before !== control.color && after !== control.color) return null;
    edits.push([x, y, before, after]);
  }
  if (recalled) {
    const colors = new Set(edits.flatMap(edit => [edit[2], edit[3]]));
    const [a] = colors, forward = edits.filter(edit => edit[2] === a).length;
    if (circuit && colors.size === 2 && colors.has(control.color) && edits.every(edit => edit[3] === control.color)) return edits;
    return colors.size === 2 && forward > 0 && forward < edits.length
      && (colors.has(control.color) || forward * 2 === edits.length) ? edits : null;
  }
  const countGained = edits.filter(edit => edit[3] === control.color).length;
  return edits.length > 0 && countGained * 2 === edits.length ? edits : null;
}

function sameEdits(actual: Edit[], expected: Edit[]) {
  const reversed = actual[0]?.[2] === expected[0]?.[3];
  return actual.length === expected.length && actual.every(([x, y, before, after], index) => {
    const [u, v, a, b] = expected[index]!;
    return x === u && y === v && (reversed ? before === b && after === a : before === a && after === b);
  });
}

function atPiece(rows: NativeRows, piece: Piece, pitch: number) {
  return uniform(rows, piece.at, pitch) === piece.color;
}

function controlCommand(control: Pick<Control, 'box'>): NativeCommand {
  const [x, y] = center(control.box);
  return { action_ref: 'ACTION6', data: { x, y } };
}

function searchRoute(rows: NativeRows, local: State, inputs: readonly NativeCommand[], remaining: number, acquisitions: Acquisition[] = []): Move[] | null {
  const { scene: { arena, pitch, supports, controls, circuit }, effects } = local;
  const actor = local.actor!, target = local.target!;
  const occupied = cell(actor.at, pitch);
  const editsAt = new Map<string, { bit: number; value: number }>();
  let knownMask = 0;
  for (const [i, edits] of effects.entries()) {
    if (!edits) continue;
    const bit = 1 << i;
    const current = edits.map(([x, y, before, after]) => {
      const value = inside(occupied, [x, y, x, y]) ? actor.floor : rows[y]![x];
      return value === before ? false : value === after ? true : null;
    });
    if (current.some(value => value === null || value !== current[0])) return null;
    const activationOnly = circuit && edits.every(edit => edit[3] === controls[i]!.color);
    if (!activationOnly || !current[0]) knownMask |= bit;
    for (const [x, y, before, after] of edits) {
      const key = `${x},${y}`;
      if (editsAt.has(key)) return null;
      editsAt.set(key, { bit, value: current[0] ? before : after });
    }
  }
  const passes = (at: NativePoint, mask: number) => {
    const footprint = cell(at, pitch);
    if (!inside(arena, footprint)) return null;
    if (same(at, target.at)) return target.floor;
    const pad = circuit?.pads.find(pad => same(at, pad.at));
    if (pad) return pad.floor;
    const marker = acquisitions.find(item => same(at, item.at));
    if (marker) return marker.floor;
    let first: number | undefined;
    for (let y = at[1]; y <= footprint[3]; y++) for (let x = at[0]; x <= footprint[2]; x++) {
      const edit = editsAt.get(`${x},${y}`);
      const value = edit && (mask & edit.bit) ? edit.value : same(at, actor.at) ? actor.floor : rows[y]![x]!;
      first ??= value;
      if (value !== first) return null;
    }
    return first !== undefined && supports.includes(first) ? first : null;
  };
  const options = directions.flatMap(([key, dx, dy]) => {
    const command = inputs.find(input => input.action_ref === key);
    return command ? [{ command, dx, dy }] : [];
  });
  type Position = { at: NativePoint; mask: number; parent: Position | null; move: Move | null; depth: number };
  const queue: Position[] = [{ at: actor.at, mask: 0, parent: null, move: null, depth: 0 }];
  const seen = new Set([`${actor.at.join(',')}:0`]);
  for (const position of queue) {
    const { at, mask, depth } = position;
    const acquisition = acquisitions.find(item => same(at, item.at));
    if (depth && (acquisition || (!acquisitions.length && same(at, target.at)))) {
      const path: Move[] = [];
      for (let step: Position | null = position; step?.move; step = step.parent) path.push(step.move);
      path.reverse();
      if (acquisition) path[path.length - 1] = { ...path.at(-1)!, acquisition };
      return path;
    }
    if (depth >= remaining) continue;
    const add = (next: NativePoint, nextMask: number, move: Move) => {
      const key = `${next.join(',')}:${nextMask}`;
      if (seen.has(key)) return;
      seen.add(key);
      queue.push({ at: next, mask: nextMask, parent: position, move, depth: depth + 1 });
    };
    for (const { command, dx, dy } of options) {
      const next: NativePoint = [at[0] + dx * pitch, at[1] + dy * pitch];
      const floor = passes(next, mask);
      if (floor !== null) add(next, mask, { command, landing: next, floor, control: null });
    }
    const here = circuit?.pads.findIndex(pad => same(at, pad.at)) ?? -1;
    if (circuit && here >= 0) {
      const landing = circuit.pads[1 - here]!;
      add(landing.at, mask, { command: controlCommand(circuit.button), landing: landing.at, floor: landing.floor,
        control: null, transfer: circuit.button });
    }
    for (const [index, control] of controls.entries()) {
      const bit = 1 << index, nextMask = mask ^ bit;
      const support = passes(at, mask);
      if ((knownMask & bit) && support !== null && support === passes(at, nextMask)) {
        add(at, nextMask, { command: controlCommand(control), landing: null, floor: null, control: index });
      }
    }
  }
  return null;
}

function confirmedLanding(rows: NativeRows, local: State, move: Move): boolean {
  if (move.control !== null || move.transfer || move.acquisition || !move.landing || move.floor === null) return false;
  const { circuit, pitch } = local.scene;
  const onPad = circuit?.pads.find(pad => same(pad.at, move.landing!));
  return onPad ? padVisible(rows, onPad, pitch) : uniform(rows, move.landing, pitch) === move.floor;
}

function confirmedSwitch(rows: NativeRows, local: State, move: Move): boolean {
  const actor = local.actor, edits = move.control === null ? null : local.effects[move.control];
  if (!actor || !edits?.length) return false;
  const footprint = cell(actor.at, local.scene.pitch);
  if (edits.some(([x, y]) => inside(footprint, [x, y, x, y]))) return false;
  return edits.every(([x, y, before]) => rows[y]?.[x] === before)
    || edits.every(([x, y, , after]) => rows[y]?.[x] === after);
}

function projectedStep(proposal: Proposal, index: number, local = proposal.local): { local: State; move: Move } {
  const previous = proposal.route?.[index - 1];
  const actor = local.actor;
  return { local: previous?.landing && previous.floor !== null && actor
    ? { ...local, actor: { ...actor, at: previous.landing, floor: previous.floor } } : local,
  move: proposal.route?.[index] ?? proposal.move };
}

function acquisitionSites(rows: NativeRows, local: State): Acquisition[] {
  const { scene: { arena, pitch, controls, supports, circuit }, actor, recalled } = local;
  if (!recalled || !actor) return [];
  if (circuit) return circuit.pickups.filter(marker => !controls.some(control => control.color === marker.color)
    && !local.triedAcquisitions?.includes(marker.at.join(',')) && patch(rows, marker.at, pitch).includes(marker.color));
  const missing = recalled.controlColors.filter(color => !controls.some(control => control.color === color));
  if (!missing.length) return [];
  const phase = (from: number, at: number) => from + ((at - from) % pitch + pitch) % pitch;
  const candidates: Acquisition[] = [];
  for (let y = phase(arena[1], actor.at[1]); y + pitch - 1 <= arena[3]; y += pitch) {
    for (let x = phase(arena[0], actor.at[0]); x + pitch - 1 <= arena[2]; x += pitch) {
      const at: NativePoint = [x, y];
      if (same(at, actor.at) || local.triedAcquisitions?.includes(at.join(','))) continue;
      const colors = new Set(rows.slice(y, y + pitch).flatMap(row => row.slice(x, x + pitch)));
      const markers = missing.filter(color => colors.has(color));
      if (colors.size !== 2 || markers.length !== 1) continue;
      const [color] = markers, floor = [...colors].find(value => value !== color)!;
      if (supports.includes(floor)) candidates.push({ at, color: color!, floor });
    }
  }
  return candidates;
}

function newControls(rows: NativeRows, scene: Scene) {
  return geometricComponents(rows).filter(part => inside(scene.panel, part.bbox) && controlTemplate(part) === scene.template
    && pixelAt(rows, center(part.bbox)) === part.color && !scene.controls.some(control => control.color === part.color))
    .map(part => ({ box: part.bbox, color: part.color }));
}

function motionTrial(rows: NativeRows, scene: Scene, inputs: readonly NativeCommand[]): Move | null {
  const choices = directions.flatMap(([action, dx, dy]) => {
    const command = inputs.find(input => input.action_ref === action);
    if (!command) return [];
    const landing = scene.candidates.map(piece =>
      [piece.at[0] + dx * scene.pitch, piece.at[1] + dy * scene.pitch] as NativePoint);
    if (!landing.every((at, i) => uniform(rows, at, scene.pitch) === scene.candidates[i]!.floor)) return [];
    return [{ command, landing: null, floor: null, control: null }];
  });
  return choices[0] ?? null;
}

export function createSicRemoteSupportRoute(family = remoteSupportRouteId): NativeFamily<RemoteProposal> {
  const learns = family === learnRemoteAccessId;
  let state: State | null = null;
  let transfer: Transfer | null = null;
  let phaseMemory: PhaseMemory | null = null;
  let carryMemory: CarryMemory | null = null;
  const offerCarried: NativeFamily<CarryProposal>['propose'] = async (observation, rows, inputs, remaining, execution) => {
    const { observation_ref: ref, level_epoch: epoch } = observation;
    if (learns || transfer?.epoch !== epoch - 1 || !transfer.portalConfirmed) return null;
    const prior = carryMemory?.epoch === epoch ? carryMemory : null;
    if (prior && (prior.stopped || prior.lastRef !== ref)) return null;
    const model = prior?.model ?? measureCarriedSupport(rows, transfer);
    const carryStep = model && nextCarriedStep(model, rows, remaining);
    if (!model || !carryStep) return null;
    const action = carryStep.kind === 'walk' ? inputs.find(input => input.action_ref === carryStep.direction)
      : { action_ref: 'ACTION6', data: { x: carryStep.point[0], y: carryStep.point[1] } };
    if (!action) return null;
    const evidence: [string, ...string[]] = [ref, ...new Set([...transfer.evidence, ...(prior?.refs ?? [])].filter(value => value !== ref))];
    const probing = carryStep.kind === 'grip' || 'probe' in carryStep && carryStep.probe;
    const mode = execution?.reasoningMode ?? 'exploration', reason = carryStep.label;
    const offer = { input: action.action_ref, expected: carryStep.expectedActor ?? carryStep.expectedTool ?? null, evidence };
    const navigation = resolveNavigationPrimitives({ mode, evidence, probe: probing ? offer : null,
      access: carryStep.kind === 'walk' ? offer : null, interaction: !probing && carryStep.kind !== 'walk' ? offer : null });
    if (!navigation.selected) return null;
    const binding = carryStep.kind === 'walk' ? null : await ObservedInputDomain.makeLocusWitness(observation, rows, carryStep.point, { reason, evidence });
    if (carryStep.kind !== 'walk' && !binding) return null;
    const parent = 'G_official_completion', goal = { kind: 'open_passage_with_carried_support', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['panel_controls', 'attached_support'], parentObjective: parent, satisfactionContract: 'observe_access_after_repositioning_support' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = family + ':' + need.id, actions = [action];
    const refused = prior?.refusedWalk;
    const controlClue = carryStep.kind === 'switch' ? prior?.controlClues?.[carryStep.index] : undefined;
    const revision = refused?.observationRef === ref && carryStep.kind === 'walk' && carryStep.route
      ? { observationRef: refused.observationRef,
        explanation: `The cursor stayed at ${position(refused.from)} when SIC tried to reach ${position(refused.landing)}. `
          + 'The new route leaves out that move on the same landing surface.' }
      : undefined;
    return { status: 'proposed', kind: family, carried: prior ?? { epoch, model, refs: [], lastRef: ref, stopped: false }, carryStep, needId: need.id,
      actions, binding: { observation_ref: ref, level_epoch: epoch },
      steps: [{ action, expected_after: carryStep.expectedActor ?? carryStep.expectedTool ?? null, ...(binding ? { point_binding: binding } : {}),
        resolutionExplanation: { ...explainCarriedStep(model, carryStep, controlClue),
          choice: remoteChoiceRationale({ kind: 'carried', operation: carryStep.kind, probe: probing, current: model.graph, step: carryStep, model,
            route: carryStep.route, remaining: carryStep.route?.commands ?? 1, held: model.grip === 'held', expectedTool: carryStep.expectedTool,
            approachesGrip: carryStep.kind === 'button' && !!carryStep.approachesGrip, carried: carryStep.kind === 'walk' && carryStep.carried,
            discovery: carryStep.kind === 'walk' ? carryStep.discoveryInk : undefined, knownTransfer: carryStep.kind === 'portal',
            sampled: carryStep.kind === 'switch' && carryStep.measureCycle ? model.switchCycles?.find(cycle => cycle.index === carryStep.index)?.phases.length ?? 0 : undefined,
            phase: carryStep.kind === 'switch' ? carryStep.expectedPhase : undefined,
            changes: carryStep.kind === 'switch' && carryStep.expectedPhase !== undefined ? carriedTerrainChanges(model, carryStep.index, carryStep.expectedPhase) : undefined,
            refused: revision ? refused : undefined, clue: controlClue },
            [...new Set([...evidence, ...(controlClue?.appearedAt ? [controlClue.appearedAt] : []), ...(controlClue?.terrain ? [controlClue.terrain.ref] : [])])]), evidence, ...(revision ? { revision } : {}) } }],
      sicSituationCard: { strategy: navigation.selected.id, need: 'Open access by placing the carried support', mode, situation: reason,
        agenda: navigation.entries, triggerCard: navigation.card, evidence },
      question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: reason, relations: [`contributes_to:${parent}`] }],
      sicLocalDecision: { strategy: navigation.selected.id, objective: { id, label: navigationPrimitives[navigation.selected.id], parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  };
  const offerPhased: NativeFamily<PhaseProposal>['propose'] = async (observation, rows, inputs, remaining, execution) => {
    const { observation_ref: ref, level_epoch: epoch } = observation;
    if (learns || transfer?.epoch !== epoch - 1 || !transfer.portalConfirmed) return null;
    const prior = phaseMemory?.epoch === epoch ? phaseMemory : null;
    if (prior && (prior.stopped || prior.lastRef !== ref)) return null;
    const measured = prior?.scene ?? measurePhasedSupport(rows, transfer);
    if (!measured) return null;
    const directionInputs = directions.map(([name]) => inputs.find(candidate => candidate.action_ref === name));
    const available = directionInputs.flatMap((input, index) => input ? [index] : []);
    const route = planPhasedSupport(measured, available, remaining), step = route[0];
    if (!step) return null;
    const probe = 'control' in step && step.probing;
    const actionBox = 'control' in step ? measured.controls[step.control]! : 'portal' in step ? measured.portal : null;
    const action = 'direction' in step ? directionInputs[step.direction] : actionBox && controlCommand({ box: actionBox });
    if (!action) return null;
    const evidence: [string, ...string[]] = [ref, ...new Set([...transfer.evidence, ...(prior?.refs ?? [])].filter(item => item !== ref))];
    const landing = phaseFootprint(measured.terrain, step.next.cell);
    const mode = execution?.reasoningMode ?? 'exploration', offer = { input: action.action_ref, expected: origin(landing), evidence };
    const navigation = resolveNavigationPrimitives({ mode, evidence, probe: probe ? offer : null,
      access: 'direction' in step ? offer : null, interaction: actionBox && !probe ? offer : null });
    if (!navigation.selected) return null;
    const situation = probe ? 'Measure the next support position while the cursor remains on fixed ground'
      : 'portal' in step ? 'Use the verified transfer between the two patterned pads'
        : 'control' in step ? 'Advance the support to a measured phase that still holds the cursor'
          : 'Cross to the next supported cell in the current phase';
    const pointBinding = actionBox && await ObservedInputDomain.makeLocusWitness(observation, rows, center(actionBox), { reason: situation, evidence });
    if (actionBox && !pointBinding) return null;
    const parent = 'G_official_completion';
    const goal = { kind: 'reach_target_on_observed_support_phases', scope: ref.split(':revision:', 1)[0]!,
      subjects: [String(measured.target)], parentObjective: parent, satisfactionContract: 'observe_official_progress_after_supported_navigation' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = family + ':' + need.id;
    const actor = phaseFootprint(measured.terrain, measured.position.cell), target = phaseFootprint(measured.terrain, measured.target);
    return { status: 'proposed', kind: family, step, needId: need.id,
      phased: { epoch, scene: { ...measured, route: probe ? [] : route }, refs: prior?.refs ?? [], lastRef: ref, stopped: false },
      actions: [action], binding: { observation_ref: ref, level_epoch: epoch },
      steps: [{ action, expected_after: landing, ...(pointBinding ? { point_binding: pointBinding } : {}),
        resolutionExplanation: { ...explainPhasedStep(measured, step, route), evidence,
          choice: remoteChoiceRationale({ kind: 'phased', operation: 'control' in step ? 'control' : 'portal' in step ? 'portal' : 'walk',
            probe, current: measured.position, step, model: measured, route, remaining: route.length,
            sampled: 'control' in step && step.probing ? measured.cycles[step.control]!.phases.length : undefined,
            phase: 'control' in step ? step.next.phases[step.control] : undefined, knownTransfer: 'portal' in step,
            changes: 'control' in step ? phaseTerrainChanges(measured, measured.position, step.next) : undefined,
            laterLanding: 'direction' in step ? route.find(leg => 'control' in leg) : undefined }, evidence) } }],
      sicSituationCard: { strategy: navigation.selected.id, need: 'Maintain support throughout the route',
        mode, situation, agenda: navigation.entries, triggerCard: navigation.card, evidence, actor, target, control: actionBox, landing,
        affectedSupport: 'control' in step ? phaseAffectedSupport(measured, step.control) : null },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy: navigation.selected.id, objective: { id, label: navigationPrimitives[navigation.selected.id], parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } } };
  };
  return {
    id: family,
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (learns || transfer?.epoch !== observation.level_epoch - 1) return null;
      const proposed = await this.propose(observation, rows, inputs, remaining, execution);
      return proposed && (isPhased(proposed) || isCarried(proposed) || proposed.local.scene.circuit) ? proposed : null;
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      if (carryMemory?.epoch === observation.level_epoch) return offerCarried(observation, rows, inputs, remaining, execution);
      if (phaseMemory?.epoch === observation.level_epoch) return offerPhased(observation, rows, inputs, remaining, execution);
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const recalled = transfer?.epoch === observation.level_epoch - 1 ? transfer : null;
      if (prior?.stopped || (prior?.count ?? 0) >= 64) return null;
      if (learns && !prior && !recalled && !execution?.readDirectionalMotion) return null;
      const fresh = prior ? null : measureScene(rows);
      const revalidated = !prior && !fresh && recalled ? measureScene(rows, recalled) : null;
      const circuit = !prior && !fresh && !revalidated && recalled ? measureCircuit(rows, recalled) : null;
      const scene = prior?.scene ?? fresh ?? revalidated ?? circuit;
      if (!scene) return await offerPhased(observation, rows, inputs, remaining, execution) ?? offerCarried(observation, rows, inputs, remaining, execution);
      let local: State = prior ?? { epoch: observation.level_epoch, scene, actor: null, target: null,
        effects: scene.controls.map(() => null), evidence: (revalidated || circuit) && recalled ? recalled.evidence : [], stopped: false, count: 0,
        ...((revalidated || circuit) && recalled ? { recalled } : {}) };
      if ((revalidated || circuit) && recalled) {
        local = { ...local, actor: scene.candidates.find(piece => piece.color === recalled.actor)!,
          target: scene.candidates.find(piece => piece.color === recalled.target)!, effectRefs: scene.controls.map(() => null) };
      } else if (learns && !prior) {
        const motion = execution?.readDirectionalMotion?.();
        if (motion?.afterRef !== observation.observation_ref || motion.levelEpoch !== observation.level_epoch) return null;
        const candidates = scene.candidates.filter(piece => motion.translations.some(({ to, displacement, color }) =>
          color === piece.color && same(piece.at, origin(to)) && width(to) === scene.pitch && height(to) === scene.pitch
          && (displacement[0] === 0 || displacement[1] === 0) && Math.abs(displacement[0]) + Math.abs(displacement[1]) === scene.pitch));
        if (candidates.length !== 1) return null;
        local = { ...local, actor: candidates[0]!, target: scene.candidates.find(piece => piece !== candidates[0])!,
          evidence: [motion.beforeRef, motion.afterRef], effectRefs: scene.controls.map(() => null) };
      }
      const { actor, target } = local;
      if (actor && target && (!atPiece(rows, actor, scene.pitch) || !atPiece(rows, target, scene.pitch))) return null;
      const probe = local.effects.findIndex(effect => effect === null);
      const trial = !actor ? motionTrial(rows, scene, inputs) : null;
      const question = actor && probe !== -1 && scene.controls[probe]!.color !== actor.floor
        ? { command: controlCommand(scene.controls[probe]!), landing: null, floor: null, control: probe } : null;
      const limit = Math.min(remaining, 64 - local.count);
      let path = actor && target && probe === -1 ? searchRoute(rows, local, inputs, limit) : null;
      if (!path && actor && target && probe === -1 && local.recalled) {
        const markers = acquisitionSites(rows, local);
        if (markers.length) path = searchRoute(rows, local, inputs, limit, markers);
      }
      const acquisition = path?.at(-1)?.acquisition;
      const route = path?.[0] ? (acquisition ? { ...path[0], acquisition } : path[0]) : null;
      const ref = observation.observation_ref;
      const effectRef = route?.control == null ? null : local.effectRefs?.[route.control];
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(effectRef ? [effectRef] : [])].filter(item => item !== ref))];
      const normal = resolveStrategyGraph({ graph, mode: 'active', facts: {
        trial: { value: !!trial, evidence }, probe: { value: !!question, evidence },
        move: { value: !!route?.landing, evidence }, switch: { value: route?.control != null, evidence },
      }, planners: { test_supported_translation: () => trial, test_remote_support_control: () => question,
        follow_supported_route: () => route, change_support_to_continue: () => route } });
      if (!normal.selected) return null;
      const move = normal.selected.plan, parent = 'G_official_completion';
      const label = move.transfer ? (local.transferred ? 'Use the observed transfer between the two matching pads'
        : 'Test the matching control while standing on one of the two patterned pads')
        : move.acquisition ? 'Reach the marker to test whether it makes the missing control available'
        : remoteSupportRouteStrategies[normal.selected.id];
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: move.command.action_ref, expected: move.landing, evidence };
      const primitive = learns ? resolveNavigationPrimitives({ mode, evidence, probe: route ? null : offer,
        access: route?.landing ? offer : null, interaction: route?.control != null ? offer : null }) : null;
      const strategy = primitive?.selected?.id ?? normal.selected.id;
      const goal = { kind: 'reach_target_on_switchable_support', scope: ref.split(':revision:', 1)[0]!, subjects: ['visible_support_and_controls'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_supported_navigation' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `${learns ? family : 'remote-support'}:${need.id}`;
      const verified: Move[] = [];
      let laterControl = null;
      if (move === route) {
        for (const step of path?.slice(0, maximumCommittedActions) ?? []) {
          if (!confirmedLanding(rows, local, step)) {
            const previous = verified.at(-1);
            if (previous?.landing && previous.floor !== null && local.actor && step.control !== null
              && confirmedSwitch(rows, { ...local, actor: { ...local.actor, at: previous.landing, floor: previous.floor } }, step)) {
              const control = scene.controls[step.control]!;
              try {
                laterControl = await ObservedInputDomain.makeLocusWitness(observation, rows, center(control.box), { reason: label, evidence });
              } catch (error) { if (!(error instanceof TypeError)) throw error; }
              if (laterControl) verified.push(step);
            }
            break;
          }
          verified.push(step);
        }
      }
      const committed = verified.length > 1 ? verified : [move];
      const actions = committed.map(step => step.command);
      const control = move.transfer ?? (move.control === null ? null : scene.controls[move.control]!);
      const edits = move.control === null ? null : local.effects[move.control];
      const affectedSupport = edits?.length ? editBounds(edits) : null;
      const pointBinding = control ? await ObservedInputDomain.makeLocusWitness(observation, rows, center(control.box), { reason: label, evidence }) : null;
      return { status: 'proposed', kind: family, actions, strategy: normal.selected.id, local, move, needId: need.id,
        ...(committed.length > 1 ? { route: committed } : {}),
        steps: committed.map((step, index) => {
          const measuredAt = step.control === null ? null : local.effectRefs?.[step.control];
          const previous = committed[index - 1];
          const current = previous?.landing && previous.floor !== null && local.actor
            ? { ...local, actor: { ...local.actor, at: previous.landing, floor: previous.floor } } : local;
          return { action: step.command, expected_after: step.landing,
            ...(pointBinding ? { point_binding: pointBinding } : step.control !== null && laterControl ? { point_binding: laterControl } : {}),
            resolutionExplanation: { ...explainRouteStep(current, step, path ?? [], index, rows, observation.palette ?? [], acquisition),
              choice: remoteChoiceRationale({ kind: 'initial', operation: !current.actor ? 'trial' : step.transfer ? 'portal' : step.control !== null ? 'control' : 'walk',
                probe: step.control !== null ? current.effects[step.control] === null : !current.actor, current: current.actor, step, model: current,
                route: path, remaining: Math.max((path?.length ?? 1) - index, 1), effect: step.control === null ? undefined : current.effects[step.control],
                changedPixels: step.control === null ? undefined : current.effects[step.control]?.length,
                unmeasured: current.effects.filter(effect => effect === null).length, matchingRegion: step.control !== null && current.scene.supports.includes(current.scene.controls[step.control]!.color),
                acquisition, knownTransfer: !!current.transferred,
                laterLanding: step.control === null ? undefined : firstLandingInChangedArea(current, path ?? [], index) },
                measuredAt && !evidence.includes(measuredAt) ? [...evidence, measuredAt] : evidence),
              ...(measuredAt ? { primaryEvidence: measuredAt } : {}),
              evidence: measuredAt && !evidence.includes(measuredAt) ? [...evidence, measuredAt] : evidence } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Reach the other piece by finding connected support', mode: learns ? mode : route ? 'solving' : 'exploration',
          situation: label, agenda: primitive?.entries ?? normal.entries, evidence, actor: actor ? cell(actor.at, scene.pitch) : null,
          target: target ? cell(target.at, scene.pitch) : null, control: control?.box ?? null,
          landing: move.landing ? cell(move.landing, scene.pitch) : null, affectedSupport,
          acquisition: move.acquisition ? cell(move.acquisition.at, scene.pitch) : null,
          ...(committed.length > 1 ? { plannedSeries: committed.flatMap(step => step.landing ? [step.landing] : []) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label: primitive?.selected ? navigationPrimitives[primitive.selected.id] : label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && !isPhased(proposal) && !isCarried(proposal) && proposal.route) {
        const { local, move } = projectedStep(proposal, index);
        const admitted = proposal.binding?.level_epoch === observation.level_epoch && !!local.actor && !!local.target
          && atPiece(packet.frame_rows, local.actor, local.scene.pitch) && atPiece(packet.frame_rows, local.target, local.scene.pitch)
          && (confirmedLanding(packet.frame_rows, local, move) || confirmedSwitch(packet.frame_rows, local, move));
        return { admitted, reason: admitted ? 'expected_actor_and_support_still_visible' : 'support_route_landing_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'support_route_observation_bound' : 'support_route_observation_changed' };
    },
    after(proposal, index, before, after, first, second, frames) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isCarried(proposal)) {
        const model = proposal.carried.model;
        const update = observeCarriedStep(model, proposal.carryStep, first, second, after.observation_ref, frames);
        const interrupted = (update?.interruptedSwitches?.length ?? 0) > (model.interruptedSwitches?.length ?? 0);
        const refusedPhase = (update?.phaseRefusals?.length ?? 0) > (model.phaseRefusals?.length ?? 0);
        const matched = !!update && !interrupted && !refusedPhase && update.blocked.length === model.blocked.length;
        return { matched, seal_prefix: true, reason: !update ? 'carried_support_projection_contradicted'
          : interrupted ? 'cursor_disappeared_and_returned_during_switch'
          : refusedPhase ? 'measured_support_phase_did_not_advance'
          : !matched ? 'route_blocked_on_observed_surface' : update.grip === 'held' && model.grip === 'pending'
            ? 'tool_and_support_translation_confirmed' : 'carried_support_effect_observed' };
      }
      if (isPhased(proposal)) {
        const observed = observePhaseStep(proposal.phased.scene, proposal.step, second);
        const { step } = proposal;
        const reason = !observed ? 'support_phase_or_landing_contradicted' : 'portal' in step ? 'paired_pad_landing_confirmed'
          : 'control' in step ? step.probing ? 'support_phase_measured' : 'cursor_support_preserved_after_phase_change'
            : 'landing_on_phase_support_confirmed';
        return { matched: !!observed, seal_prefix: true, reason };
      }
      const { local, move } = projectedStep(proposal, index);
      const update = observeReturn({ local, move }, first, second);
      const { landing, acquisition } = move;
      if (move.transfer) return { matched: !update.stopped, seal_prefix: true,
        reason: update.stopped ? 'paired_pad_transfer_contradicted' : 'nonlocal_transfer_and_unchanged_terrain_confirmed' };
      if (!update.stopped && landing && acquisition && same(landing, acquisition.at)) {
        const matched = update.scene.controls.length > local.scene.controls.length;
        return { matched, seal_prefix: true, reason: matched ? 'new_control_appeared_on_contact' : 'expected_control_did_not_appear' };
      }
      const canContinue = index + 1 < proposal.actions.length && local.actor && landing
        && unchangedOutside(first, second, [cell(local.actor.at, local.scene.pitch), cell(landing, local.scene.pitch)]);
      return { matched: !update.stopped, seal_prefix: update.stopped || !canContinue,
        reason: update.stopped ? 'support_route_hypothesis_contradicted' : 'support_route_effect_observed' };
    },
    record(before, after, _command, first, second, proposal, index, frames) {
      if (isCarried(proposal)) {
        const { carried, carryStep } = proposal;
        if (after.levels_completed > before.levels_completed && transfer) {
          transfer = { ...transfer, epoch: before.level_epoch, evidence: [before.observation_ref, after.observation_ref] };
        }
        const witness = after.levels_completed > before.levels_completed ? carriedArrival(carried.model, carryStep, first, frames) : undefined;
        const completion = witness ? { events: [], resolutionCompletion: witness,
          reviewEvidence: 'The winning animation shows the cursor occupying the target cell after the final move.' } : undefined;
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return completion ?? { events: [] };
        let measured: CarriedMeasurement | undefined;
        const update = observeCarriedStep(carried.model, carryStep, first, second, after.observation_ref, frames, result => { measured = result; });
        const refusedWalk: RefusedWalk | undefined = carryStep.kind === 'walk' && measured && update && update.blocked.length > carried.model.blocked.length
          ? { from: measured.from, landing: carryStep.expectedActor, observationRef: after.observation_ref } : undefined;
        carryMemory = { ...carried, model: update ?? carried.model, stopped: !update,
          lastRef: after.observation_ref, refs: [...carried.refs.slice(-7), after.observation_ref] };
        if (update && measured) {
          const controlClues = recordCarriedControl(carried, update, carryStep, measured, after.observation_ref);
          if (controlClues) carryMemory.controlClues = controlClues;
        }
        if (refusedWalk) carryMemory.refusedWalk = refusedWalk;
        else delete carryMemory.refusedWalk;
        return completion ?? (update && measured ? carriedReturn(carried.model, update, carryStep, measured, refusedWalk, second, frames) : { events: [] });
      }
      if (isPhased(proposal)) {
        const { phased, step } = proposal;
        if (after.levels_completed > before.levels_completed && transfer) {
          transfer = { ...transfer, epoch: before.level_epoch, evidence: [before.observation_ref, after.observation_ref] };
        }
        const { scene } = phased;
        const witness = after.levels_completed > before.levels_completed && step.next.cell === scene.target
          ? observedCompletionFrame(frames, encloseReturnRegions(phaseFootprint(scene.terrain, scene.position.cell),
            [phaseFootprint(scene.terrain, scene.target)]), frame => !!observePhaseStep(scene, step, frame)) : undefined;
        const completion = witness ? { events: [], resolutionCompletion: witness,
          reviewEvidence: 'The winning animation shows the cursor reaching the target with the terrain in the measured layout.' } : undefined;
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return completion ?? { events: [] };
        const update = observePhaseStep(phased.scene, step, second);
        phaseMemory = { ...phased, scene: update ?? phased.scene, stopped: !update,
          lastRef: after.observation_ref, refs: update ? [...phased.refs.slice(-7), after.observation_ref] : phased.refs };
        if (completion || !update) return completion ?? { events: [] };
        const reviewEvidence = phaseReturn(scene, step, update);
        if (!('control' in step) || step.probing) return { events: [], reviewEvidence };
        const changes = phaseTerrainChanges(scene, scene.position, step.next);
        const gains = changes.find(edit => !edit.wasSupported && edit.isSupported);
        const losses = changes.find(edit => edit.wasSupported && !edit.isSupported);
        const focus = [{ label: 'Cursor’s unchanged footing', box: phaseFootprint(scene.terrain, step.next.cell) },
          { label: 'Control used to change the layout', box: scene.controls[step.control]! }];
        for (const edit of [gains, losses]) if (edit)
          focus.push({ label: edit.isSupported ? 'Cell that gains support' : 'Cell that loses support', box: phaseFootprint(scene.terrain, edit.cell) });
        const proof = observedTrackedRegions(frames, second, focus);
        return { events: [], reviewEvidence, ...(proof ? { resolutionAnimation: proof } : {}) };
      }
      const { local, move } = projectedStep(proposal, index, index > 0 && state?.epoch === proposal.local.epoch ? state : proposal.local);
      const { actor, target, scene } = local;
      if (after.levels_completed > before.levels_completed && local.actor && local.target) {
        transfer = { epoch: before.level_epoch, pitch: local.scene.pitch, actor: local.actor.color, target: local.target.color,
          controlColors: local.scene.controls.filter((_, i) => !!local.effects[i]).map(control => control.color),
          evidence: [before.observation_ref, after.observation_ref], template: local.scene.template,
          ...(local.transferred ? { portalConfirmed: true } : {}) };
        if (actor && target && move.landing && same(move.landing, target.at)) {
          const { pitch } = scene;
          const departure = cell(actor.at, pitch), arrival = cell(target.at, pitch);
          const onPad = scene.circuit?.pads.find(pad => same(pad.at, actor.at));
          const completion = observedCompletionFrame(frames, encloseReturnRegions(departure, [arrival]), frame =>
            atPiece(frame, { ...actor, at: target.at }, pitch)
            && (onPad ? padVisible(frame, onPad, pitch) : uniform(frame, actor.at, pitch) === actor.floor)
            && unchangedOutside(first, frame, [departure, arrival]));
          if (completion) return { events: [], resolutionCompletion: completion,
            reviewEvidence: 'The winning animation shows the active piece reaching the other piece’s position and exposing its previous support.' };
        }
        return { events: [] };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const update = observeReturn({ local, move }, first, second);
      state = { ...update, count: update.count + 1, evidence: [...update.evidence.slice(-5), after.observation_ref] };
      const { control } = move;
      if (state.effectRefs && control !== null && !local.effects[control] && update.effects[control]) {
        state.effectRefs = state.effectRefs.map((ref, i) => i === control ? after.observation_ref : ref);
      }
      if (state.scene.controls.length > local.scene.controls.length) {
        return { events: [], reviewEvidence: 'Contact with the marker made the missing control visible.' };
      }
      if (update.stopped) {
        if (!actor || !target || control === null) return { events: [] };
        const stayed = atPiece(second, actor, scene.pitch) && atPiece(second, target, scene.pitch);
        const expected = local.effects[control];
        const observed = !stayed ? 'The two pieces could not both be verified at their starting positions. This return cannot establish an isolated change to the passage.'
          : expected?.length ? `Both pieces stayed in place. The passage did not reproduce the measured change near ${position(origin(editBounds(expected)))}.`
            : 'Both pieces stayed in place. This return did not show a passage change that SIC could attribute to this control.';
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: stayed && expected?.length ? 'refuted' : 'undecided', observed } };
      }
      if (actor && target && control !== null) {
        const edits = update.effects[control];
        if (edits?.length) {
          const firstMeasurement = !local.effects[control];
          const actualEdits = remoteEdits(first, second, scene.arena, scene.controls[control]!, !!local.recalled, !!scene.circuit);
          const footing = actualEdits ? changedFooting(local, actualEdits, first, second, update.scene.supports) : [];
          const changes = terrainChangeDetails(footing);
          const animation = actualEdits ? frames.findIndex(frame => {
            if (frame.length !== first.length || frame.some((row, y) => row.length !== first[y]!.length)) return false;
            const actual = remoteEdits(first, frame, scene.arena, scene.controls[control]!, !!local.recalled, !!scene.circuit);
            return actual && sameEdits(actual, actualEdits) && atPiece(frame, actor, scene.pitch) && atPiece(frame, target, scene.pitch);
          }) : -1;
          const observed = `The control changed ${pixelCount(edits.length)} in the passage while both pieces stayed in place.${changes ? ` ${changes}` : ''}${firstMeasurement ? ' SIC can now use this measured change to search for a route.' : ''}`;
          const testedControl = scene.controls[control]!.box, changedArea = editBounds(edits);
          const opened = footing.find(site => site.isSupported), closed = footing.find(site => !site.isSupported);
          const focus = [{ label: 'Control used', box: testedControl }, { label: 'Affected passage', box: changedArea },
            ...(opened ? [{ label: 'Cell that gained support', box: cell(opened.at, scene.pitch) }] : []),
            ...(closed ? [{ label: 'Cell that lost support', box: cell(closed.at, scene.pitch) }] : [])];
          return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
            ...(animation >= 0 ? { resolutionAnimation: { frameIndex: animation,
              bounds: encloseReturnRegions(testedControl, [...focus.map(item => item.box), cell(actor.at, scene.pitch), cell(target.at, scene.pitch)]),
              comparison: 'tracked_sites' as const, focus } } : {}) };
        }
      }
      if (update.actor && !actor) return { events: [], reviewEvidence:
        `One piece moved by one cell to ${position(update.actor.at)}. The other kept its position. The piece that moved is the one controlled by this input.` };
      if (move.transfer && update.actor) return { events: [], reviewEvidence:
        `The active piece appeared on the matching pad at ${position(update.actor.at)}. The rest of the passage stayed in place.` };
      if (actor && move.landing && move.acquisition && same(move.landing, move.acquisition.at)) {
        const count = newControls(second, scene).filter(control => control.color === move.acquisition!.color).length;
        const reached = `The piece reached the marker at ${position(move.landing)}.`;
        if (count === 1) return { events: [], reviewEvidence: `${reached} A new control with the marker’s color appeared.` };
        return { events: [], resolutionFinding: { verdict: count ? 'undecided' : 'refuted', observed: count
          ? `${reached} ${count} new controls matched its color, leaving the link to a particular control unresolved.`
          : `${reached} The panel still had the same controls with the marker’s color.` } };
      }
      if (actor && move.landing) return { events: [], reviewEvidence:
        `The active piece reached ${position(move.landing)} and exposed the support at ${position(actor.at)}.` };
      return { events: [] };
    },
    state: () => ({ state, transfer, phaseMemory, ...(carryMemory ? { carryMemory } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      transfer = structuredClone(value.transfer as Transfer | null) ?? null;
      phaseMemory = structuredClone((value.phaseMemory ?? null) as PhaseMemory | null);
      carryMemory = structuredClone((value.carryMemory ?? null) as CarryMemory | null);
    },
  };
}

function observeReturn({ local, move }: Pick<Proposal, 'local' | 'move'>, first: NativeRows, second: NativeRows): State {
  const { scene: { arena, candidates, controls, pitch }, actor, target, effects } = local;
  const stopped = { ...local, stopped: true };
  if (!actor) {
    const direction = directions.find(([key]) => key === move.command.action_ref);
    if (!direction) return stopped;
    const [, dx, dy] = direction;
    const translated = candidates.flatMap((piece, index) => {
      const at: NativePoint = [piece.at[0] + dx * pitch, piece.at[1] + dy * pitch];
      return atPiece(second, { ...piece, at }, pitch) && !atPiece(second, piece, pitch) ? [{ index, at }] : [];
    });
    if (translated.length !== 1) return stopped;
    const { index, at } = translated[0]!, peer = candidates[1 - index]!;
    return atPiece(second, peer, pitch) ? { ...local, actor: { ...candidates[index]!, at }, target: peer } : stopped;
  }
  if (!target || !atPiece(second, target, pitch)) return stopped;
  if (move.control !== null) {
    const control = controls[move.control]!;
    const edit = remoteEdits(first, second, arena, control, !!local.recalled, !!local.scene.circuit);
    const expected = effects[move.control];
    if (!atPiece(second, actor, pitch) || !edit || (expected && !sameEdits(edit, expected))) return stopped;
    const supports = local.scene.circuit && !local.scene.supports.includes(control.color) && edit.some(entry => entry[3] === control.color)
      ? [...local.scene.supports, control.color] : local.scene.supports;
    return expected ? local : { ...local, scene: { ...local.scene, supports }, effects: effects.map((old, index) => index === move.control ? edit : old) };
  }
  if (!move.landing || move.floor === null) return stopped;
  const translated = { ...actor, at: move.landing, floor: move.floor };
  const circuit = local.scene.circuit, departed = circuit?.pads.find(pad => same(pad.at, actor.at));
  const restored = departed ? padVisible(second, departed, pitch) : uniform(second, actor.at, pitch) === actor.floor;
  if (!atPiece(second, translated, pitch) || !restored) return stopped;
  if (move.transfer) {
    const arrived = circuit?.pads.find(pad => same(pad.at, translated.at));
    if (!departed || !arrived || arrived === departed || !padVisible(first, arrived, pitch)) return stopped;
    const sourceBox = cell(departed.at, pitch), targetBox = cell(arrived.at, pitch);
    for (let y = arena[1]; y <= arena[3]; y++) for (let x = arena[0]; x <= arena[2]; x++) {
      const point: NativeBox = [x, y, x, y];
      if (!inside(sourceBox, point) && !inside(targetBox, point) && first[y]?.[x] !== second[y]?.[x]) return stopped;
    }
    return { ...local, actor: translated, transferred: true };
  }
  if (!move.acquisition || !same(translated.at, move.acquisition.at)) return { ...local, actor: translated };
  const discovered = newControls(second, local.scene).filter(control => control.color === move.acquisition!.color);
  if (discovered.length !== 1 || controls.length >= 6) return { ...local, actor: translated,
    triedAcquisitions: [...(local.triedAcquisitions ?? []), translated.at.join(',')] };
  return { ...local, actor: translated, scene: { ...local.scene, controls: [...controls, discovered[0]!] },
    effects: [...effects, null], ...(local.effectRefs ? { effectRefs: [...local.effectRefs, null] } : {}) };
}

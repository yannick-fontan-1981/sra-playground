import { assemblyCheck } from './choice-preparation-checks.ts';
import { materialAssemblyChoice } from './choice-access-rationales.ts';
import { materialAssemblyRationale, type AssemblySelectionWitness } from './choice-material-assembly.ts';
import { measureTypedCarriers, typedReplacementCandidate, typedMaterialDescendants, typedMaterialRequests,
  typedChildPresent, typedLocalChildMark, typedMaterialDigest, typedSmallParts, novelTypedControls, rotatedTypedMarks,
  currentTypedMarks, typedControlMatches } from '../logos-engine/v6-typed-material-observation.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBoardFocus, NativeBox, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeReturnAnimation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { pythonEqual } from '../logos-engine/v6-operations.ts';
import { encloseReturnRegions, measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';

export const materialAssemblyId = 'sic_material_assembly';
export const learnMaterialAssemblyId = 'sic_assemble_after_observed_mark';
export const materialAssemblyStrategies = {
  P02: navigationPrimitives.P02,
  P05: navigationPrimitives.P05,
  activate_material_source: 'Test whether a framed marker produces the missing pieces',
  test_marked_material: 'Test the response of a piece with internal marks',
  combine_compatible_material: 'Test a second piece with a matching border pattern',
  open_replacement_material: 'Test the new piece that contains the previous marks',
  select_produced_piece: 'Select a produced piece with a compatible destination',
  orient_produced_core: 'Turn the selected piece’s internal marks toward a verified orientation',
  deliver_produced_piece: 'Test whether the selected piece fills the matching frame',
} as const;

const graph = compileStrategyGraph({
  id: 'assemble_and_apply_material_preserving_marks', version: 1, order: 'FALLBACK',
  priorities: ['deliver_produced_piece', 'orient_produced_core', 'select_produced_piece', 'open_replacement_material', 'combine_compatible_material',
    'test_marked_material', 'activate_material_source'],
  strategies: {
    activate_material_source: [{ fact: 'source', expected: true, label: 'Open requests remain and repeated framed markers are visible where carrier inputs are missing' }],
    test_marked_material: [{ fact: 'probe', expected: true, label: 'Several pieces have comparable internal marks and an input may reveal their role' }],
    combine_compatible_material: [{ fact: 'pair', expected: true, label: 'The first click marked a piece, and one other piece has the same border colors in the same counts' }],
    open_replacement_material: [{ fact: 'open', expected: true, label: 'A new piece contains marks from the pieces that disappeared' }],
    select_produced_piece: [{ fact: 'select', expected: true, label: 'A produced piece has a single compatible frame' }],
    orient_produced_core: [{ fact: 'turn', expected: true, label: 'An open frame matches another orientation of the selected marks, and a separate control is available' }],
    deliver_produced_piece: [{ fact: 'deliver', expected: true, label: 'The last return marked this piece, and its candidate frame is still visible' }],
  },
}, ['probe', 'pair', 'open', 'select', 'turn', 'deliver', 'source']);

type Piece = { id: string; bbox: NativeBox; center: NativePoint; point: NativePoint; signature: string;
  body_palette: number; marks: number[][]; fringe: number[][]; support_source?: string };
type Child = Piece & { core_signature: string; marks: number[][]; source_ref: string };
type AssemblyStrategy = Exclude<keyof typeof materialAssemblyStrategies, 'P02' | 'P05'>;
type Request = { bbox: NativeBox; point: NativePoint;
  descriptor: { palette: number; width: number; height: number; mask: readonly NativePoint[] } };
type Delivery = { core: string; destination: Request['descriptor']; evidence: string[] };
type SmallPart = { bbox: NativeBox; color: number; mask: number[][] };
type Control = { bbox: NativeBox; point: NativePoint; epoch: number; projection: NativeRows; source_ref: string };
type TurnWitness = { projection: NativeRows; contact: NativePoint; ref: string };
type Calibration = { size: NativePoint; evidence: string[] };
type CompletedAssembly = { nextEpoch: number; score: number; deliveries: Delivery[];
  parts?: SmallPart[]; calibrations?: Calibration[]; turn?: TurnWitness };
type Scene = { carriers: Piece[]; source_ref: string };
type Replacement = { selected: Piece; removed: Piece[]; evidence: string[] };
type Source = { bbox: NativeBox; point: NativePoint; projection: string };
type State = { epoch: number; frameHash: string; steps: number; marked: Piece | null; replacement: Replacement | null; children: Child[];
  selected: Child | null; filled: NativeBox[]; associations: Record<string, Request['descriptor']>;
  calibrations: Calibration[]; evidence: string[]; stopped: boolean; initialParts?: SmallPart[];
  deliveries?: Delivery[]; confirmed?: AssemblyStrategy[]; control?: Control; rotation?: { turns: number; evidence: string[] }; sources?: Source[];
  selectionWitness?: AssemblySelectionWitness };
type Choice = { piece: { bbox: NativeBox; point: NativePoint }; child?: Child; request?: Request; recalled?: Delivery | null;
  reorient?: boolean; source?: Source; assignment?: { totalTurns: number; pieceTurns: number } };
type Proposal = NativeProposal & { local: State; scene: Scene | null; choice: Choice; strategy: AssemblyStrategy; needId: string };

const config = { minimum_body_fill: 0.75, minimum_distinct_internal_marks: 2, maximum_pixels_per_mark: 1, minimum_repeated_carriers: 2 };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const shape = ([x, y, r, b]: NativeBox): [number, number] => [r - x, b - y];
const byPosition = (a: Piece, b: Piece) => a.center[1] - b.center[1] || a.center[0] - b.center[0];
function fringeCounts(piece: Piece) {
  const counts: Record<number, number> = {};
  for (const [, , value] of piece.fringe) counts[value!] = (counts[value!] ?? 0) + 1;
  return counts;
}

function observedTurnLabel(turns: number) {
  return turns === 2 ? 'a half turn' : `a quarter turn ${turns === 1 ? 'clockwise' : 'counterclockwise'}`;
}

function explainAssemblyStep(strategy: AssemblyStrategy, choice: Choice, local: State) {
  switch (strategy) {
    case 'activate_material_source':
      return { why: 'Some frames still need pieces. With the usual marked inputs missing, SIC tests the first intact marker in a repeated row or column.',
        expected: 'Check whether clicking the marker brings new marked pieces into view while the target frames stay the same.' };
    case 'test_marked_material':
      return { why: 'Several pieces have small marks inside. SIC starts with the uppermost one and tests whether clicking it singles it out.',
        expected: 'Look for a change around this piece while its marks and the other pieces stay in place.' };
    case 'combine_compatible_material':
      return { why: 'The previous click marked one piece. Only this other piece has the same colors in the same amounts along its edges. Test whether the two pieces combine.',
        expected: 'Check whether the two original pieces disappear and a new piece carries their marks.' };
    case 'open_replacement_material':
      return { why: 'A new piece appeared after the original pieces disappeared. It contains their marks, so SIC tests whether it releases pieces for the frames.',
        expected: 'Look for smaller pieces that retain the earlier marks.' };
    case 'orient_produced_core': {
      const turns = local.rotation?.turns;
      const primaryEvidence = local.rotation?.evidence.at(-1) ?? choice.recalled?.evidence.at(-1);
      return { why: turns ? 'The current orientation misses a match already observed. Use the control that was seen turning the marks to bring them toward that orientation.'
        : 'An earlier delivery matched these marks in a different orientation. Test the separate control to see if it turns the selected piece’s marks.',
      expected: turns ? `The same piece should stay in place while its marks make ${observedTurnLabel(turns)}.`
        : 'Look for the same marks at rotated positions within the piece.', ...(primaryEvidence ? { primaryEvidence } : {}) };
    }
    case 'select_produced_piece':
    case 'deliver_produced_piece': {
      const currentMatch = choice.child && local.associations[choice.child.core_signature];
      const reason = choice.reorient ? 'An earlier delivery linked these internal marks to a frame when the marks faced a different way.'
        : choice.recalled || currentMatch ? 'An earlier delivery linked this arrangement of internal marks to this type of frame.'
          : 'Only one open frame shows the same color as the body of this piece. SIC tests that match.';
      const assignment = choice.assignment;
      const allocation = assignment && assignment.totalTurns > 0 ? ` Among the previously supported matches, this pairing minimizes the total turns. This piece needs ${assignment.pieceTurns} of the ${assignment.totalTurns} turns.` : '';
      const child = choice.child, request = choice.request;
      const core = child && visibleCore(child);
      const earlier = choice.recalled ?? (core && request ? local.deliveries?.filter(delivery =>
        delivery.core === core && pythonEqual(delivery.destination, request.descriptor)).at(-1) : undefined);
      const primaryEvidence = earlier?.evidence.at(-1);
      const placement = request ? ` The candidate frame is at ${boardPixelLocation(...request.point)}.` : '';
      return { why: reason + placement + allocation, ...(primaryEvidence ? { primaryEvidence } : {}),
        expected: strategy === 'select_produced_piece' ? 'Check for a selection mark around this piece while the piece itself stays in place.'
          : 'Check whether the piece’s marks leave its original position and appear inside the selected frame.' };
    }
  }
}
function externalMark(box: NativeBox, before: NativeRows, after: NativeRows): boolean {
  const [l, t, r, b] = box, margin = Math.max(r - l + 1, b - t + 1) / 2;
  let changed = false;
  for (let y = 0; y < before.length; y++) for (let x = 0; x < before[y]!.length; x++) {
    if (before[y]![x] === after[y]?.[x]) continue;
    if (x < l - margin || x > r + margin || y < t - margin || y > b + margin || (l <= x && x <= r && t <= y && y <= b)) return false;
    changed = true;
  }
  return changed;
}

function selectionFocus(box: NativeBox, before: NativeRows, after: NativeRows): NativeBoardFocus[] {
  const measured = measureChangedRegions(before, after);
  return [{ label: 'Selected piece and its new mark', box: encloseReturnRegions(box, measured.regions.map(region => region.box)) }];
}
const patch = (rows: NativeRows, [l, t, r, b]: NativeBox) => rows.slice(t, b + 1).map(row => row.slice(l, r + 1));
const visibleCore = (child: Child) => typedMaterialDigest(child.marks);
const rotateMarks = (marks: number[][], turns: number) => rotatedTypedMarks(marks, turns)
  .map(([value, dx, dy]) => [value!, dx || 0, dy || 0]);

function repeatedSources(rows: NativeRows, observation: NativeObservation) {
  const requests = typedMaterialRequests(rows, observation);
  if (requests.length < 2) return [];
  const groups = new Map<string, Source[]>();
  for (const part of geometricComponents(rows)) {
    const [l, t, r, b] = part.bbox, [w, h] = [r - l + 1, b - t + 1];
    if (w !== h || w < 5 || w > rows.length / 4 || requests.some(request => same(part.bbox, request.bbox))) continue;
    if (part.mask.length !== 4 * (w - 1) || !part.mask.every(([x, y]) => x === 0 || y === 0 || x === w - 1 || y === h - 1)) continue;
    const roles = new Map<number, number>(), numberRole = (color: number) => {
      if (!roles.has(color)) roles.set(color, roles.size);
      return roles.get(color)!;
    };
    const inside = patch(rows, [l + 1, t + 1, r - 1, b - 1]);
    const motif = inside.map(row => row.map(numberRole));
    if (roles.size < 3 || motif.flat().filter(value => value !== 0).length * 2 >= (w - 2) ** 2) continue;
    const key = JSON.stringify([part.color, w, motif]), sources = groups.get(key) ?? [];
    sources.push({ bbox: part.bbox, point: [Math.floor((l + r) / 2), Math.floor((t + b) / 2)],
      projection: typedMaterialDigest(patch(rows, part.bbox)) });
    groups.set(key, sources);
  }
  const aligned = [...groups.values()].filter(group => group.length >= 2
    && (group.every(source => source.point[0] === group[0]!.point[0]) || group.every(source => source.point[1] === group[0]!.point[1])));
  return aligned.length === 1 ? aligned[0]!.sort((a, b) => a.point[1] - b.point[1] || a.point[0] - b.point[0]) : [];
}

function spawnedCarriers(proposal: Proposal, before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows) {
  const { local, choice, scene } = proposal, source = choice.source;
  if (!source || same(patch(first, source.bbox), patch(second, source.bbox))) return null;
  const measured = measureTypedCarriers(second, after, { ...config, observed_body_shapes: local.calibrations }) as Scene | null;
  const previous = scene?.carriers ?? [];
  const preserved = (a: Piece, b: Piece) => same(a.bbox, b.bbox) && a.signature === b.signature && a.body_palette === b.body_palette;
  if (!measured || !previous.every(piece => measured.carriers.some(candidate => preserved(piece, candidate)))) return null;
  const added = measured.carriers.filter(piece => !previous.some(candidate => preserved(piece, candidate)));
  const [x, y] = source.point, reach = source.bbox[2] - source.bbox[0] + 1;
  if (added.length !== 2 || !added.every(piece => Math.abs(piece.center[0] - x) <= reach && Math.abs(piece.center[1] - y) <= reach)) return null;
  if (local.sources?.some(candidate => !same(candidate.bbox, source.bbox)
    && !same(patch(first, candidate.bbox), patch(second, candidate.bbox)))) return null;
  const requests = (rows: NativeRows, observation: NativeObservation) => typedMaterialRequests(rows, observation, local.filled.map(shape))
    .map(request => [request.bbox, request.descriptor]);
  return same(requests(first, before), requests(second, after)) ? added : null;
}

function resolveVisibleDescendants(children: Child[], requests: Request[], rows: NativeRows): Child[] {
  const fits = children.filter(child => {
    const targets = requests.filter(request => request.descriptor.palette === child.body_palette);
    if (targets.length !== 1) return false;
    const { width, height, mask, palette } = targets[0]!.descriptor;
    const [cx, cy] = child.center, x = cx - (width - 1) / 2, y = cy - (height - 1) / 2;
    if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
    const contained = new Set(mask.map(point => point.join(',')));
    const marks = new Map(child.marks.map(([value, dx, dy]) => [[cx + dx!, cy + dy!].join(','), value]));
    let visible = 0;
    for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
      const ink = rows[y + v]?.[x + u], needed = contained.has([u, v].join(','));
      if (ink === palette) {
        if (!needed) return false;
        visible++;
      } else if (needed && (ink === undefined || marks.get([x + u, y + v].join(',')) !== ink)) return false;
    }
    return visible >= Math.max(2, Math.ceil(mask.length / 2));
  });
  if (!fits.length) return children;
  const resolved = new Set(fits.map(child => child.body_palette));
  return [...children.filter(child => !resolved.has(child.body_palette)), ...fits];
}

function reorientation(child: Child, requests: Request[], deliveries: Delivery[], step: number): Choice | null {
  const options = [1, 2, 3].flatMap(count => {
    const core = typedMaterialDigest(rotateMarks(child.marks, count * step));
    return deliveries.filter(delivery => delivery.core === core).flatMap(recalled =>
      requests.filter(request => pythonEqual(request.descriptor, recalled.destination)).map(request => ({ request, recalled })));
  });
  const option = options[0];
  return option && options.every(item => same(item.request.bbox, option.request.bbox))
    ? { ...option, child, piece: child, reorient: true } : null;
}

function matchOrientedDeliveries(children: Child[], requests: Request[], deliveries: Delivery[], step: number, selected: Child | null) {
  if (!children.length || requests.length > 12) return null;
  type Option = { request: Request; child: Child; recalled: Delivery; index: number; turns: number };
  const options = children.map(child => {
    const choices = new Map<number, Option>();
    for (let turns = 0; turns < 4; turns++) {
      const marks = turns ? rotateMarks(child.marks, turns * step) : child.marks, core = typedMaterialDigest(marks);
      for (const [index, request] of requests.entries()) {
        if (choices.has(index)) continue;
        const recalled = deliveries.find(delivery => delivery.core === core && pythonEqual(delivery.destination, request.descriptor));
        if (recalled) choices.set(index, { request, child, recalled, index, turns });
      }
    }
    return [...choices.values()];
  });
  type Assignment = { cost: number; choices: Option[] };
  const memo = new Map<number, Assignment | null>();
  function assign(index: number, occupied: number): Assignment | null {
    if (index === options.length) return { cost: 0, choices: [] };
    const key = index * 2 ** requests.length + occupied;
    if (memo.has(key)) return memo.get(key)!;
    let best: Assignment | null = null;
    for (const option of options[index]!) {
      const bit = 1 << option.index;
      if (occupied & bit) continue;
      const rest = assign(index + 1, occupied | bit);
      if (rest && (!best || rest.cost + option.turns < best.cost)) {
        best = { cost: rest.cost + option.turns, choices: [option, ...rest.choices] };
      }
    }
    memo.set(key, best);
    return best;
  }
  const assignment = assign(0, 0);
  const choice = selected ? assignment?.choices.find(option => option.child.id === selected.id) : assignment?.choices[0];
  return choice ? { ...choice, totalTurns: assignment!.cost } : null;
}

function locateRetainedTurn(rows: NativeRows, observation: NativeObservation, retained: TurnWitness): Control | null {
  const { projection, contact, ref } = retained;
  const width = projection[0]?.length ?? 0, height = projection.length;
  if (!width || !height) return null;
  const matches: Control[] = [];
  for (let y = 0; y + height <= rows.length; y++) for (let x = 0; x + width <= rows[0]!.length; x++) {
    if (!projection.every((row, v) => row.every((ink, u) => rows[y + v]?.[x + u] === ink))) continue;
    matches.push({ bbox: [x, y, x + width - 1, y + height - 1], point: [x + contact[0], y + contact[1]],
      epoch: observation.level_epoch, projection, source_ref: ref });
    if (matches.length > 1) return null;
  }
  return matches[0] ?? null;
}

function observedCoreTurn(child: Child, control: Control, before: NativeRows, after: NativeRows, expected?: number) {
  const marks = currentTypedMarks(child, after);
  if (!marks) return null;
  const turns = [1, 2, 3].filter(turn => same(rotateMarks(child.marks, turn), marks));
  if (turns.length !== 1 || (expected !== undefined && turns[0] !== expected)) return null;
  const [cx, cy] = child.center, [left, top, right, bottom] = control.bbox;
  const affected = [...child.marks, ...marks];
  for (let y = 0; y < before.length; y++) for (let x = 0; x < before[y]!.length; x++) {
    if (before[y]![x] === after[y]?.[x] || (left <= x && x <= right && top <= y && y <= bottom)) continue;
    if (!affected.some(([, dx, dy]) => x === cx + dx! && y === cy + dy!)) return null;
  }
  return { marks, turns: turns[0]! };
}

function deliveryReceipt(choice: Choice, before: NativeObservation, after: NativeObservation): Delivery | null {
  if (!choice.child || !choice.request) return null;
  return { core: visibleCore(choice.child), destination: choice.request.descriptor,
    evidence: [choice.child.source_ref, before.observation_ref, after.observation_ref] };
}

function observeDeliveredCore(choice: Choice, filled: NativeBox[], before: NativeRows, frames: readonly NativeRows[]) {
  const { child, request } = choice;
  if (!child || !request || !typedChildPresent(child, before)) return undefined;
  const [l, t, r, b] = request.bbox;
  const center: NativePoint = [(l + r) / 2, (t + b) / 2];
  if (child.marks.some(([, dx, dy]) => !(l < Math.trunc(center[0] + dx!) && Math.trunc(center[0] + dx!) < r
    && t < Math.trunc(center[1] + dy!) && Math.trunc(center[1] + dy!) < b))) return undefined;
  const arrived = { ...child, center };
  if (typedChildPresent(arrived, before)) return undefined;
  const bounds = encloseReturnRegions(request.bbox, [child.bbox, ...filled]);
  return observedCompletionFrame(frames, bounds, frame => !typedChildPresent(child, frame) && typedChildPresent(arrived, frame)
    && filled.every(box => same(patch(before, box), patch(frame, box))));
}

function confirmsMark(piece: Piece, scene: Scene, first: NativeRows, second: NativeRows, after: NativeObservation, calibrations: State['calibrations']) {
  if (!externalMark(piece.bbox, first, second)) return false;
  const updated = measureTypedCarriers(second, after, { ...config, observed_body_shapes: calibrations }) as Scene | null;
  return !!updated && updated.carriers.length === scene.carriers.length && scene.carriers.every(old =>
    updated.carriers.some(result => same(old.bbox, result.bbox) && old.signature === result.signature && old.body_palette === result.body_palette));
}

function calibrateMark(calibrations: State['calibrations'], piece: Piece, evidence: string[]) {
  const [width, height] = shape(piece.bbox), size: NativePoint = [width + 1, height + 1];
  return piece.support_source === 'component' && !calibrations.some(calibration => same(calibration.size, size))
    ? [...calibrations, { size, evidence }] : calibrations;
}

async function acquireMark(rows: NativeRows, observation: NativeObservation, execution: NativeExecution | undefined) {
  const receipt = await execution?.readPriorClickScene?.((first, before, command) => {
    const scene = measureTypedCarriers(first, before, { ...config, observed_body_shapes: [] }) as Scene | null;
    if (!scene) return null;
    const { x, y } = command.data;
    if (x === undefined || y === undefined) return null;
    const targets = scene.carriers.filter(({ bbox: [l, t, r, b] }) => l <= x && x <= r && t <= y && y <= b);
    return targets.length === 1 && confirmsMark(targets[0]!, scene, first, rows, observation, []) ? targets[0]! : null;
  });
  return receipt?.afterRef === observation.observation_ref && receipt.levelEpoch === observation.level_epoch ? receipt : null;
}

export function createSicMaterialAssembly(family = materialAssemblyId): NativeFamily<Proposal> {
  const learns = family === learnMaterialAssemblyId;
  let state: State | null = null;
  let completed: CompletedAssembly | null = null;
  let decide: NativeProgramHandle | undefined;
  const currentMemory = (observation: NativeObservation) => completed?.nextEpoch === observation.level_epoch
    && completed.score === observation.levels_completed ? completed : null;
  return {
    id: family,
    proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      const reusing = !learns && !!currentMemory(observation)?.deliveries.length;
      if ((group === observedMechanicsGroup) !== reusing) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior && (prior.stopped || prior.steps >= 36 || prior.frameHash !== observation.frame_hash)) return null;
      const acquired = learns && !prior ? await acquireMark(rows, observation, execution) : null;
      if (learns && !prior && !acquired) return null;
      const evidenceRefs = acquired ? [acquired.beforeRef, acquired.afterRef] : [];
      const memory = currentMemory(observation);
      const [controls, parts] = !prior && memory?.parts && memory.calibrations?.length
        ? novelTypedControls(memory.parts, rows, observation, { ...config, observed_body_shapes: memory.calibrations }) as [Control[], SmallPart[]]
        : [[], prior ? [] : typedSmallParts(rows) as SmallPart[]];
      const retainedControl = !prior && memory?.turn ? locateRetainedTurn(rows, observation, memory.turn) : null;
      const control = retainedControl ?? (controls.length === 1 ? controls[0]! : null);
      let local: State = prior ?? { epoch: observation.level_epoch, frameHash: observation.frame_hash, steps: acquired ? 1 : 0,
        marked: acquired?.scene ?? null, replacement: null, children: [], selected: null, filled: [], associations: {},
        calibrations: acquired ? calibrateMark([], acquired.scene, evidenceRefs) : [], evidence: evidenceRefs, stopped: false,
        ...(acquired ? { selectionWitness: { kind: 'material' as const, pieceId: acquired.scene.id, box: acquired.scene.bbox,
          beforeRef: acquired.beforeRef, afterRef: acquired.afterRef } } : {}),
        initialParts: parts, ...(control ? { control } : {}) };
      const scene = measureTypedCarriers(rows, observation, { ...config, observed_body_shapes: local.calibrations }) as Scene | null;
      if (!prior && !scene && memory?.calibrations?.length && memory.deliveries.length) {
        const sources = repeatedSources(rows, observation);
        if (sources.length) local = { ...local, sources, calibrations: memory.calibrations };
      }
      const carriers = scene?.carriers ?? [];
      let select: Choice | null = null, deliver: Choice | null = null, pair: Choice | null = null, turn: Choice | null = null;
      if (local.children.length) {
        const transferred = memory?.deliveries ?? [];
        const requests = (typedMaterialRequests(rows, observation, local.filled.map(shape)) as Request[])
          .filter(request => !local.filled.some(box => same(request.bbox, box)));
        const produced = [...local.children].sort(byPosition).filter(child => typedChildPresent(child, rows));
        const assignment = memory?.turn && local.control && typedControlMatches(local.control, rows, observation.level_epoch)
          ? matchOrientedDeliveries(produced, requests, transferred, local.rotation?.turns ?? 1, local.selected) : null;
        if (assignment) {
          const { child, request, recalled, turns, totalTurns } = assignment;
          const choice = { piece: child, child, request, recalled, reorient: !!turns, assignment: { totalTurns, pieceTurns: turns } };
          if (!local.selected) select = choice;
          else if (turns) turn = { ...choice, piece: local.control! };
          else deliver = { ...choice, piece: request };
        }
        const children = local.selected ? [local.selected] : [...local.children].sort(byPosition);
        for (const child of assignment ? [] : children) {
          if (!typedChildPresent(child, rows)) continue;
          const core = visibleCore(child);
          const remembered = transferred.filter(delivery => delivery.core === core);
          const localDestination = local.associations[child.core_signature];
          const recalled = localDestination ? null : remembered[0] ?? null;
          if (recalled && remembered.some(delivery => !pythonEqual(delivery.destination, recalled.destination))) continue;
          const prior = localDestination ?? recalled?.destination;
          const candidates = requests.filter(request => prior ? pythonEqual(request.descriptor, prior) : request.descriptor.palette === child.body_palette);
          if (candidates.length !== 1) continue;
          const request = candidates[0]!;
          if (local.selected) deliver = { piece: request, child, request, recalled };
          else select = { piece: child, child, request, recalled };
          break;
        }
        if (!select && !deliver && !turn && local.control && typedControlMatches(local.control, rows, observation.level_epoch)) {
          for (const child of children) {
            if (!typedChildPresent(child, rows)) continue;
            const choice = reorientation(child, requests, transferred, local.rotation?.turns ?? 1);
            if (!choice) continue;
            if (local.selected) turn = { ...choice, piece: local.control };
            else select = choice;
            break;
          }
        }
      } else if (local.marked && !local.replacement) {
        const profile = fringeCounts(local.marked);
        const peers = carriers.filter(piece => !same(piece.bbox, local.marked!.bbox) && same(fringeCounts(piece), profile));
        if (peers.length === 1) pair = { piece: peers[0]! };
      }
      const open: Choice | null = local.replacement ? { piece: local.replacement.selected } : null;
      const first = !local.children.length && !local.replacement && !local.marked ? [...carriers].sort(byPosition)[0] : null;
      const probe: Choice | null = first ? { piece: first } : null;
      const visibleSource = !local.children.length && !local.replacement && !local.marked && !probe
        ? local.sources?.find(source => source.projection === typedMaterialDigest(patch(rows, source.bbox))) : undefined;
      const source = visibleSource && (typedMaterialRequests(rows, observation, local.filled.map(shape)) as Request[])
        .some(request => !local.filled.some(box => same(box, request.bbox))) ? visibleSource : undefined;
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence,
        ...(deliver?.recalled?.evidence ?? select?.recalled?.evidence ?? turn?.recalled?.evidence ?? []),
        ...(turn && local.control ? [local.control.source_ref, ...(local.rotation?.evidence ?? [])] : [])].filter(value => value !== ref))];
      const { selected, entries } = resolveStrategyGraph({
        graph, mode: 'active',
        facts: { probe: { value: !!probe, evidence }, pair: { value: !!pair, evidence }, open: { value: !!open, evidence },
          select: { value: !!select, evidence }, turn: { value: !!turn, evidence }, deliver: { value: !!deliver, evidence },
          source: { value: !!source, evidence } },
        planners: { test_marked_material: () => probe, combine_compatible_material: () => pair, open_replacement_material: () => open,
          select_produced_piece: () => select, orient_produced_core: () => turn, deliver_produced_piece: () => deliver,
          activate_material_source: () => source ? { piece: source, source } : null },
      });
      if (!selected) return null;
      const choice: Choice = selected.plan, strategy = selected.id, parent = 'G_official_completion';
      const label = choice.reorient
        ? strategy === 'select_produced_piece' ? 'Select the piece whose internal marks need a different orientation'
          : local.rotation ? materialAssemblyStrategies.orient_produced_core : 'Test whether the new control rotates the selected marks in place'
        : choice.recalled
        ? strategy === 'deliver_produced_piece' ? 'Deliver the selected piece to the frame previously verified for its core'
          : 'Select the piece whose internal marks identify a previously verified frame'
        : materialAssemblyStrategies[strategy];
      const mode = execution?.reasoningMode ?? 'exploration';
      const repeated = local.confirmed?.includes(strategy) ?? false;
      const facts = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = repeated ? 'P02' : 'P05';
      if (learns && decision?.result !== primitive) return null;
      const selectedStrategy = learns ? primitive : strategy;
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, choice.piece.point, { reason: label, evidence });
      if (!pointBinding) return null;
      const [x, y] = choice.piece.point, action = { action_ref: 'ACTION6', data: { x, y } }, actions = [action];
      const objective = { kind: 'assemble_and_apply_material_preserving_marks', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['marked_pieces', 'produced_piece', 'matching_frame'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_a_compatible_placement' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'material-assembly:' + need.id;
      const openFrames = (typedMaterialRequests(rows, observation, local.filled.map(shape)) as Request[])
        .filter(request => !local.filled.some(box => same(box, request.bbox)));
      const rationaleFacts = { strategy, marked: !!local.marked, replacement: !!local.replacement,
        fringe: local.marked ? fringeCounts(local.marked) : null, carriers: carriers.length,
        recalled: !!choice.recalled || !!(choice.child && local.associations[choice.child.core_signature]),
        reorient: !!choice.reorient, measuredTurn: local.rotation?.turns ?? null,
        totalTurns: choice.assignment?.totalTurns ?? null, pieceTurns: choice.assignment?.pieceTurns ?? null,
        source: !!source, targetColor: choice.child?.body_palette ?? null, openRequests: openFrames.length,
        marks: choice.child?.marks ?? null };
      const recalledForNarrative = choice.recalled ?? (choice.child && choice.request ? local.deliveries?.filter(delivery =>
        delivery.core === visibleCore(choice.child!) && pythonEqual(delivery.destination, choice.request!.descriptor)).at(-1) : undefined);
      const rationaleEvidence = [...new Set([...evidence,
        ...(local.selectionWitness ? [local.selectionWitness.beforeRef, local.selectionWitness.afterRef] : []),
        ...(recalledForNarrative?.evidence ?? [])])];
      const narrative = materialAssemblyRationale(rationaleFacts, rationaleEvidence, {
        ref, rows, scene, choice, marked: local.marked, replacement: local.replacement, selected: local.selected,
        ...(local.selectionWitness ? { selectionWitness: local.selectionWitness } : {}),
        requests: openFrames, filled: local.filled, deliveries: local.deliveries ?? [],
      }) ?? assemblyCheck(materialAssemblyChoice(rationaleFacts, evidence), {
        click: choice.piece.point, child: choice.child?.point, frame: choice.request?.point,
      });
      return { status: 'proposed', kind: family, local, scene, choice, strategy, actions, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, steps: [{ action, point_binding: pointBinding,
          resolutionExplanation: { ...explainAssemblyStep(strategy, choice, local),
            choice: narrative },
          expected_after: turn?.child && local.rotation ? rotateMarks(turn.child.marks, local.rotation.turns) : null }],
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy: selectedStrategy, need: 'Find how marked pieces produce material that fills the frames', situation: label, evidence, agenda: entries,
          mode: learns ? mode : strategy === 'deliver_produced_piece' || (turn && local.rotation) ? 'solving'
            : strategy === 'select_produced_piece' ? 'assimilation' : 'exploration',
          ...(decision ? { triggerCard: decision.receipt.workflow } : {}),
          focus: choice.child?.bbox ?? choice.piece.bbox, partner: local.marked?.bbox ?? null, destination: choice.request?.bbox ?? null,
          ...(turn ? { control: turn.piece.bbox } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy: selectedStrategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_material_and_test_point_bound' : 'material_context_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { local, choice, strategy } = proposal;
      if (strategy === 'activate_material_source') {
        const matched = !!spawnedCarriers(proposal, before, after, first, second);
        return { matched, seal_prefix: true, reason: matched ? 'two_material_inputs_observed' : 'material_inputs_not_confirmed' };
      }
      if (strategy === 'orient_produced_core' && choice.child && local.control) {
        const matched = !!observedCoreTurn(choice.child, local.control, first, second, local.rotation?.turns);
        return { matched, seal_prefix: true, reason: matched ? 'observed_selected_core_turned_in_place' : 'selected_core_turn_not_confirmed' };
      }
      return { matched: null, seal_prefix: true, reason: 'compare_material_and_frame_return' };
    },
    record(before, after, _command, first, second, proposal, _index, frames = []) {
      const { local, strategy, choice, scene } = proposal;
      if (after.levels_completed > before.levels_completed) {
        const finalDelivery = strategy === 'deliver_produced_piece' && deliveryReceipt(choice, before, after);
        const deliveries = local.deliveries ?? [];
        if (finalDelivery && new Set(deliveries.map(delivery => delivery.core)).size >= 2) {
          const retained = local.control && local.rotation ? {
            projection: local.control.projection,
            contact: [local.control.point[0] - local.control.bbox[0], local.control.point[1] - local.control.bbox[1]] as NativePoint,
            ref: local.rotation.evidence.at(-1)!,
          } : null;
          completed = { nextEpoch: after.level_epoch, score: after.levels_completed, deliveries: [...deliveries, finalDelivery],
            ...(local.initialParts ? { parts: local.initialParts } : {}), calibrations: local.calibrations,
            ...(retained ? { turn: retained } : {}) };
        }
        const resolutionCompletion = finalDelivery ? observeDeliveredCore(choice, local.filled, first, frames) : undefined;
        if (resolutionCompletion) return { events: [], resolutionCompletion,
          reviewEvidence: 'The winning animation shows the piece’s internal marks move from the original position into the targeted frame.'
            + (local.filled.length ? ' The previously filled frames stayed the same.' : '') };
        return { events: [] };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const next: State = { ...local, steps: local.steps + 1, frameHash: after.frame_hash,
        evidence: [...local.evidence.slice(-4), after.observation_ref], stopped: true };
      const measurement = { ...config, observed_body_shapes: local.calibrations };
      let reviewEvidence: string | undefined;
      let resolutionAnimation: NativeReturnAnimation | undefined;
      let focus: NativeBoardFocus[] | undefined;
      let verdict: 'supported' | 'undecided' = 'supported';
      const created = strategy === 'activate_material_source' && spawnedCarriers(proposal, before, after, first, second);
      if (choice.source && created) {
        next.sources = local.sources?.filter(source => !same(source.bbox, choice.source!.bbox)) ?? [];
        next.stopped = false;
        reviewEvidence = 'Two marked pieces appeared near the clicked marker. The target frames stayed the same.';
        focus = [{ label: 'Clicked marker', box: choice.source.bbox }, ...created.map(piece => ({ label: 'New marked piece', box: piece.bbox }))];
      } else if (strategy === 'test_marked_material' && scene) {
        const piece = choice.piece as Piece;
        if (confirmsMark(piece, scene, first, second, after, local.calibrations)) {
          next.calibrations = calibrateMark(local.calibrations, piece, [before.observation_ref, after.observation_ref]);
          next.marked = piece;
          next.selectionWitness = { kind: 'material', pieceId: piece.id, box: piece.bbox,
            beforeRef: before.observation_ref, afterRef: after.observation_ref };
          next.stopped = false;
          reviewEvidence = 'A mark appeared around the clicked piece. Its internal marks and the other pieces stayed in place.';
          focus = selectionFocus(piece.bbox, first, second);
        }
      } else if (strategy === 'combine_compatible_material' && scene) {
        next.replacement = typedReplacementCandidate(scene, second, after, measurement) as Replacement | null;
        next.marked = null;
        delete next.selectionWitness;
        next.stopped = !next.replacement;
        if (next.replacement) {
          const { removed, selected } = next.replacement;
          reviewEvidence = `${removed.length} pieces disappeared. A new piece contained the marks from each of them.`;
          focus = [{ label: 'Combined piece', box: selected.bbox }, ...removed.map(piece => ({ label: 'Former position of an input piece', box: piece.bbox }))];
        }
      } else if (strategy === 'open_replacement_material' && local.replacement) {
        const descendants = typedMaterialDescendants(local.replacement, first, second, after) as Child[];
        next.children = resolveVisibleDescendants(descendants, typedMaterialRequests(second, after,
          local.filled.map(shape)) as Request[], second);
        next.replacement = null;
        next.stopped = !next.children.length;
        if (next.children.length) {
          reviewEvidence = `${next.children.length} smaller ${next.children.length === 1 ? 'piece was' : 'pieces were'} matched to marks from the combined piece.`;
          focus = [{ label: 'Combined piece before the click', box: local.replacement.selected.bbox },
            ...next.children.map(piece => ({ label: 'Smaller piece with matching marks', box: piece.bbox }))];
        }
      } else if (strategy === 'select_produced_piece' && choice.child && typedLocalChildMark(choice.child, first, second)) {
        next.selected = choice.child;
        next.selectionWitness = { kind: 'child', pieceId: choice.child.id, box: choice.child.bbox,
          beforeRef: before.observation_ref, afterRef: after.observation_ref };
        next.stopped = false;
        reviewEvidence = 'The change was confined to the area around the selected piece. Its internal marks stayed in place.';
        focus = selectionFocus(choice.child.bbox, first, second);
      } else if (strategy === 'orient_produced_core' && choice.child && local.control) {
        const result = observedCoreTurn(choice.child, local.control, first, second, local.rotation?.turns);
        if (result) {
          const { marks, turns } = result;
          const child = { ...choice.child, marks, core_signature: typedMaterialDigest(['observed_oriented_core', marks]) };
          next.children = local.children.map(piece => piece.id === child.id ? child : piece);
          next.selected = child;
          next.control = { ...local.control, projection: patch(second, local.control.bbox) };
          next.rotation = { turns, evidence: [...(local.rotation?.evidence.slice(-2) ?? []), before.observation_ref, after.observation_ref] };
          next.stopped = false;
          reviewEvidence = `The marks made ${observedTurnLabel(turns)} while the piece stayed in place.`;
          focus = [{ label: 'Rotated marks', box: child.bbox }, { label: 'Clicked control', box: local.control.bbox }];
        }
      } else if (strategy === 'deliver_produced_piece' && choice.child && choice.request
        && !typedChildPresent(choice.child, second) && !same(patch(first, choice.request.bbox), patch(second, choice.request.bbox))) {
        const { child, request } = choice;
        next.children = local.children.filter(piece => piece.id !== child.id);
        next.selected = null;
        delete next.selectionWitness;
        next.filled = [...local.filled, request.bbox];
        next.associations = { ...local.associations, [child.core_signature]: request.descriptor };
        const receipt = deliveryReceipt(choice, before, after);
        if (receipt) next.deliveries = [...(local.deliveries ?? []), receipt];
        next.stopped = false;
        const tracked = [{ label: 'Original position of the selected piece', box: child.bbox },
          { label: 'Candidate receiving frame', box: request.bbox }];
        const arrival = observeDeliveredCore(choice, local.filled, first, frames);
        resolutionAnimation = arrival ? { ...arrival, comparison: 'tracked_sites', focus: tracked }
          : observedTrackedRegions(frames, second, tracked);
        const observed = arrival
          ? 'The piece’s internal marks appear inside the targeted frame and disappear from their original position.'
            + (local.filled.length ? ' Previously filled frames stay the same.' : '')
          : 'The selected piece left its original position and the targeted frame changed. The returned images leave the arrival of its marks unverified.';
        if (!arrival) verdict = 'undecided';
        reviewEvidence = `${observed} SIC records this pairing for later pieces with the same marks.`;
      }
      if (learns && !next.stopped && !next.confirmed?.includes(strategy)) next.confirmed = [...(next.confirmed ?? []), strategy];
      state = next;
      resolutionAnimation ??= focus && observedTrackedRegions(frames, second, focus);
      return { events: [], ...(reviewEvidence ? { reviewEvidence, resolutionFinding: { verdict, observed: reviewEvidence } } : {}),
        ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ state, completed }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      completed = structuredClone((value.completed as CompletedAssembly | null | undefined) ?? null);
    },
  };
}

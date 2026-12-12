import { linePlacementRationale } from './choice-line-placement-rationale.ts';
import { cellPatchCenter, cellPatchChanges, measureCellPatchFields, projectCellPatch,
  type CellPatchGeometry } from '../logos-engine/v6-cell-patch-observation.ts';
import { lineWindows, NativeLineSearchDomainError, NativeLineSearchWorkBoundError, searchLines } from '../logos-engine/v6-supported-lines.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBoardFocus, NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { sicNeedId } from './need-identity.ts';
import type { AgendaEntry } from './strategy-agenda.ts';

export const observedLinePlacementId = 'sic_prepare_line_from_observed_responses';
export const observedLineStrategies = {
  prepare_line_against_response: 'Place a mark while accounting for the observed reply',
  verify_resized_marks: 'Check the learned mark roles on the new layout',
  contrast_equivalent_line_preparation: 'Test a different equally ranked placement after an observed return',
  complete_observed_line: 'Place the final mark of a line',
} as const;

type Field = { geometry: CellPatchGeometry; grid: string[][] };
type MarkRoles = { own: string; other: string; empty: string };
type Marks = MarkRoles & { refs: string[]; colors?: MarkRoles };
type Training = { epoch: number; fields: Field[]; model: Marks | null };
type Witness = { epoch: number; model: Marks; boundary: string; shape?: readonly number[] };
type FieldStart = { geometry: CellPatchGeometry; initial: string };
type Local = { epoch: number; geometry: CellPatchGeometry; initial: string; tried: Record<string, number>; stopped: boolean;
  model?: Marks; needsConfirmation?: boolean; earlierFields?: FieldStart[]; trialRefs?: Record<string, string[]>;
  returnedToStart?: { ref: string; restoredOrigin: readonly number[] } };
type Proposal = NativeProposal & { local: Local; model: Marks; field: Field; point: NativePoint; trial: string; needId: string; witnessReply: boolean };
const encode = (grid: readonly string[][]) => JSON.stringify(grid);
const samePoint = ([x, y]: readonly number[], [a, b]: readonly number[]) => x === a && y === b;
const sameShape = (geometry: CellPatchGeometry, shape?: readonly number[]) =>
  shape !== undefined && geometry.shape.every((size, axis) => size === shape[axis]);

function cellBounds(geometry: CellPatchGeometry, [column, row]: NativePoint): NativeBox {
  const left = geometry.origin[0]! + column * geometry.pitch[0]!, top = geometry.origin[1]! + row * geometry.pitch[1]!;
  return [left, top, left + geometry.size[0]! - 1, top + geometry.size[1]! - 1];
}

function fieldBounds(geometry: CellPatchGeometry): NativeBox {
  const [, , right, bottom] = cellBounds(geometry, [geometry.shape[0]! - 1, geometry.shape[1]! - 1]);
  return [geometry.origin[0]!, geometry.origin[1]!, right, bottom];
}

function cellColors(geometry: CellPatchGeometry, point: NativePoint, rows: NativeRows): string {
  const [left, top, right, bottom] = cellBounds(geometry, point);
  const values = new Set(rows.slice(top, bottom + 1).flatMap(row => row.slice(left, right + 1)));
  return [...values].sort((a, b) => a - b).join(',');
}

function sampleMark(field: Field, mark: string): NativeBox | null {
  const row = field.grid.findIndex(line => line.includes(mark));
  return row < 0 ? null : cellBounds(field.geometry, [field.grid[row]!.indexOf(mark), row]);
}

function pointInField(field: Field, x: number, y: number): NativePoint | null {
  for (const [j, row] of field.grid.entries()) for (const [i] of row.entries()) {
    const [left, top, right, bottom] = cellBounds(field.geometry, [i, j]);
    if (left <= x && x <= right && top <= y && y <= bottom) return [i, j];
  }
  return null;
}

function placedAndAnswered(before: Field, rows: NativeRows, addressed: NativePoint) {
  const projected = projectCellPatch(rows, before.geometry);
  const changes = projected && cellPatchChanges(before, projected);
  if (changes?.length !== 2) return null;
  const local = changes.find(([x, y]) => samePoint([Number(x), Number(y)], addressed)), remote = changes.find(entry => entry !== local);
  if (!local || !remote || local[2] !== remote[2] || local[3] === remote[3]
    || typeof local[2] !== 'string' || typeof local[3] !== 'string' || typeof remote[3] !== 'string') return null;
  return { own: local[3], other: remote[3], empty: local[2], reply: [Number(remote[0]), Number(remote[1])] as NativePoint };
}

function fieldCandidates(rows: NativeRows): Field[] {
  return measureCellPatchFields(rows).filter(field => field.geometry.shape[0] * field.geometry.shape[1] <= 16) as Field[];
}

function fitMarkRoles(field: Field, rows: NativeRows, model: Marks, allowPartial = false): Marks | null {
  if (field.grid.every(row => row.every(value => value === model.own || value === model.other || value === model.empty))) return model;
  const colors = model.colors;
  const signatures = new Set(colors && Object.values(colors));
  if (!colors || signatures.size !== 3) return null;
  const available = new Map<string, string>();
  for (const [y, row] of field.grid.entries()) for (const [x, token] of row.entries()) {
    const signature = cellColors(field.geometry, [x, y], rows);
    if (!signatures.has(signature)) return null;
    const existing = available.get(signature);
    if (existing !== undefined && existing !== token) return null;
    available.set(signature, token);
  }
  const own = available.get(colors.own), other = available.get(colors.other), empty = available.get(colors.empty);
  if (allowPartial && empty !== undefined && new Set(available.values()).size === available.size) {
    const fitted = { ...model, own: own ?? model.own, other: other ?? model.other, empty };
    if (new Set([fitted.own, fitted.other, fitted.empty]).size === 3) return fitted;
  }
  return available.size === 3 && own !== undefined && other !== undefined && empty !== undefined
    ? { ...model, own, other, empty } : null;
}

function lineThrough(field: Field, point: NativePoint, mark: string) {
  return lineWindows(field.grid, Math.min(...field.geometry.shape)).find(window => window.some(cell => samePoint(cell, point))
    && window.every(cell => samePoint(cell, point) || field.grid[cell[1]!]?.[cell[0]!] === mark));
}

const completesLine = (field: Field, point: NativePoint, mark: string) => !!lineThrough(field, point, mark);

function lineDirection(line: readonly NativePoint[]) {
  return line[0]![0] === line[1]![0] ? 'vertical' : line[0]![1] === line[1]![1] ? 'horizontal' : 'diagonal';
}

function cellLocation([x, y]: NativePoint) {
  return `row ${y + 1}, column ${x + 1}`;
}

function placedMarkAndReply(point: NativePoint, reply: NativePoint) {
  return `The controlled mark appeared at ${cellLocation(point)}. The reply appeared at ${cellLocation(reply)}.`;
}

function completedLineEvidence(field: Field, point: NativePoint, mark: string, frames: readonly NativeRows[]) {
  const line = lineThrough(field, point, mark);
  if (!line || line.length < 2) return undefined;
  const [first, ...others] = line.map(cell => cellBounds(field.geometry, cell));
  const witness = observedCompletionFrame(frames, encloseReturnRegions(first!, others), frame => {
    const visible = projectCellPatch(frame, field.geometry);
    return !!visible && line.every(([x, y]) => visible.grid[y]?.[x] === mark);
  });
  return witness ? { resolutionCompletion: witness,
    reviewEvidence: `The new mark completes a ${lineDirection(line)} line of ${line.length} matching marks in the animation.` } : undefined;
}

export function contrastLineCompletion(first: NativeRows, [x, y]: NativePoint, frames: readonly NativeRows[]) {
  const candidates = fieldCandidates(first).flatMap(field => {
    const cell = pointInField(field, x, y);
    if (!cell) return [];
    const patterns = new Set(field.grid.flat());
    patterns.delete(field.grid[cell[1]]![cell[0]]!);
    return [...patterns].flatMap(mark => {
      const effect = completedLineEvidence(field, cell, mark, frames);
      return effect ? [effect] : [];
    });
  });
  return candidates.length === 1 ? candidates[0] : undefined;
}

type RankedPlacement = { point: NativePoint; value: number; immediate_goal: boolean; geometric_windows: number;
  strongest_reply?: NativePoint; reply_forecast?: 'own_line' | 'other_line' | 'open' };

function replyForecast(placement: RankedPlacement) {
  if (!placement.strongest_reply) return '';
  const outcome = placement.reply_forecast === 'own_line' ? 'The controlled side can still force a line in the search.'
    : placement.reply_forecast === 'other_line' ? 'The reply can force an opposing line in the search.'
      : 'The search leaves line completion open for both sides.';
  return ` One strongest modeled reply is at ${cellLocation(placement.strongest_reply)}. ${outcome}`;
}

function placementReason(field: Field, model: Marks, selected: RankedPlacement, firstForecast: RankedPlacement,
  tied: readonly RankedPlacement[], state: Local, attempts: (point: NativePoint) => number, fillsGrid: boolean) {
  if (state.needsConfirmation) return 'The earlier board distinguished the clicked mark from the other side’s reply. This layout looks different. One click checks that the two roles still apply before SIC relies on them.';
  const point = selected.point, line = lineThrough(field, point, model.own);
  if (line && line.length > 1) return `This square joins the other ${line.length - 1} marks to complete a ${lineDirection(line)} line immediately.`;
  if (fillsGrid) return `Filling the last vacant square at ${cellLocation(point)} will leave a full grid.`;
  const selectedAttempts = attempts(point);
  if (selected !== firstForecast && selectedAttempts < attempts(firstForecast.point)) {
    return `The squares at ${cellLocation(point)} and ${cellLocation(firstForecast.point)} tie under the replies SIC considered. SIC picks the one it has tried fewer times on this arrangement.`;
  }
  if (completesLine(field, point, model.other)) return `This square blocks the other side from completing a line at ${cellLocation(point)} on its next click.${replyForecast(selected)}`;
  if (tied.length === 1) {
    const open = lineWindows(field.grid, Math.min(...field.geometry.shape)).filter(line => line.some(cell => samePoint(cell, point))
      && line.every(([x, y]) => field.grid[y]?.[x] !== model.other)).length;
    return 'This square leaves the best position against the replies SIC considered.'
      + (replyForecast(selected) || (open === 1 ? ' One line through this mark is open before the reply.' : open ? ` ${open} lines through this mark are open before the reply.` : ''));
  }
  const equallyTried = tied.filter(candidate => candidate !== selected && attempts(candidate.point) === selectedAttempts);
  if (!equallyTried.length) return 'Several squares have the same forecast. SIC chooses the square it has tried the fewest times on this arrangement.';
  const comparable = equallyTried[0]!;
  return `The squares at ${cellLocation(point)} and ${cellLocation(comparable.point)} tie on the forecast and trial count. ${selected.geometric_windows > comparable.geometric_windows
    ? `This square lies on ${selected.geometric_windows} possible lines, compared with ${comparable.geometric_windows} for the other square.`
    : 'The fixed board order puts this square first.'}`;
}

function comparePlacements(field: Field, selected: RankedPlacement, ranked: readonly RankedPlacement[],
  tied: readonly RankedPlacement[], attempts: (point: NativePoint) => number) {
  const tries = attempts(selected.point);
  const first = ranked[0]!;
  const otherTie = tied.find(candidate => candidate !== selected && attempts(candidate.point) === tries)
    ?? tied.find(candidate => candidate !== selected);
  const weaker = ranked.find(candidate => candidate.value < selected.value);
  const compared = [...new Set([first, otherTie, weaker])]
    .filter((candidate): candidate is RankedPlacement => !!candidate && candidate !== selected);
  const alternatives: AgendaEntry[] = [];
  const boardFocus = [{ box: cellBounds(field.geometry, selected.point), label: 'Chosen square' }];
  for (const candidate of compared) {
    const sameForecast = candidate.value === selected.value, otherTries = attempts(candidate.point);
    const reason = !sameForecast ? 'This square leaves a weaker position under the replies SIC considered.'
      : otherTries > tries ? `Same forecast, with ${otherTries} prior tries on this arrangement compared with ${tries} for the chosen square.`
      : candidate.geometric_windows < selected.geometric_windows
        ? `Same forecast and trial count. This square lies on ${candidate.geometric_windows} possible lines compared with ${selected.geometric_windows} for the chosen square.`
        : 'Same forecast, trial count and number of possible lines. This square comes later in the fixed board order.';
    alternatives.push({ id: `Square at ${cellLocation(candidate.point)}`, applicability: 'applicable', result: 'lower_priority', reason });
    boardFocus.push({ box: cellBounds(field.geometry, candidate.point),
      label: !sameForecast ? 'Weaker projected move' : otherTries > tries ? 'More tested square' : 'Other tied square' });
  }
  if (tied.length === 1 && selected.strongest_reply) {
    const box = cellBounds(field.geometry, selected.strongest_reply);
    const existing = boardFocus.find(site => site.box.every((coordinate, index) => coordinate === box[index]));
    if (existing) existing.label += ' / strongest modeled reply';
    else boardFocus.push({ box, label: 'Strongest modeled reply' });
  }
  return { alternatives, boardFocus };
}

function independentField(a: CellPatchGeometry, b: CellPatchGeometry): boolean {
  const [, , ar, ab] = fieldBounds(a);
  const [, , br, bb] = fieldBounds(b);
  return ar < b.origin[0]! || br < a.origin[0]! || ab < b.origin[1]! || bb < a.origin[1]!;
}

export function createSicObservedLinePlacement(): NativeFamily<Proposal> {
  let training: Training | null = null, witness: Witness | null = null, local: Local | null = null;
  const learnOutcome: NonNullable<NativeFamily<Proposal>['observePublicOutcome']> = (before, after, command, first, second) => {
    const { x, y } = command.data;
    if (command.action_ref !== 'ACTION6' || typeof x !== 'number' || typeof y !== 'number') return;
    learnPlacement(before, after, first, second, [x, y]);
  };
  function learnPlacement(before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows,
    [x, y]: NativePoint, selected?: Field) {
    if (training?.epoch !== before.level_epoch) training = { epoch: before.level_epoch, fields: selected ? [selected] : fieldCandidates(first), model: null };
    const fields = selected ? [selected] : training.fields;
    const addressed = fields.flatMap(field => {
      const current = projectCellPatch(first, field.geometry) as Field | null;
      const point = current && pointInField(current, x, y);
      return current && point ? [{ current, point }] : [];
    });
    if (addressed.length !== 1) return;
    const { current, point } = addressed[0]!, { model } = training;
    if (after.levels_completed > before.levels_completed) {
      if (!model || model.refs.length < 4 || current.grid[point[1]]?.[point[0]] !== model.empty) return;
      if (completesLine(current, point, model.own)) {
        witness = { epoch: after.level_epoch, model, boundary: after.observation_ref, shape: current.geometry.shape };
      }
      return;
    }
    if (before.level_epoch !== after.level_epoch) return;
    const measured = placedAndAnswered(current, second, point);
    if (!measured) return;
    const previous = model && measured.own === model.own && measured.other === model.other && measured.empty === model.empty ? model.refs : [];
    training.model = { own: measured.own, other: measured.other, empty: measured.empty,
      colors: { own: cellColors(current.geometry, point, second), other: cellColors(current.geometry, measured.reply, second),
        empty: cellColors(current.geometry, point, first) },
      refs: [...previous.slice(-4), before.observation_ref, after.observation_ref] };
  }
  const placementEffect = (proposal: Proposal, first: NativeRows, rows: NativeRows) => {
    const { local: state, model, field, point } = proposal;
    const current = projectCellPatch(rows, state.geometry);
    if (current && encode(current.grid) === state.initial) return { matched: null, next: null };
    if (current?.grid[point[1]]?.[point[0]] === model.own
      && (completesLine(field, point, model.own) || current.grid.every((row: string[]) => !row.includes(model.empty)))) {
      const alternatives = fieldCandidates(rows).flatMap(candidate => {
        if (!independentField(field.geometry, candidate.geometry)) return [];
        const roles = fitMarkRoles(candidate, rows, model, sameShape(candidate.geometry, field.geometry.shape));
        if (!roles || !candidate.grid.some(row => row.includes(roles.empty))) return [];
        return [{ field: candidate, roles }];
      });
      if (alternatives.length === 1) return { matched: true, next: alternatives[0]! };
    }
    const returned = placedAndAnswered(field, rows, point);
    if (returned && current) {
      const verified = fitMarkRoles(current as Field, rows, model);
      if (verified && returned.own === verified.own && returned.other === verified.other && returned.empty === verified.empty) {
        return { matched: true, next: null, verified, reply: returned.reply };
      }
    }
    for (const earlier of state.earlierFields ?? []) {
      const restored = projectCellPatch(rows, earlier.geometry) as Field | null;
      if (!restored || encode(restored.grid) !== earlier.initial) continue;
      const before = projectCellPatch(first, earlier.geometry) as Field | null;
      if (before && encode(before.grid) === earlier.initial) continue;
      const roles = fitMarkRoles(restored, rows, model);
      if (roles) return { matched: null, next: { field: restored, roles } };
    }
    return { matched: false, next: null };
  };
  return {
    id: observedLinePlacementId,
    observePublicOutcome: learnOutcome,
    async propose(observation, rows, _inputs, remaining, execution) {
      const memory = witness;
      if (remaining < 1 || memory?.epoch !== observation.level_epoch || !observation.available_action_refs.includes('ACTION6')) return null;
      const previous = local?.epoch === observation.level_epoch ? local : null;
      if (previous?.stopped) return null;
      const fields = previous ? [projectCellPatch(rows, previous.geometry) as Field | null].filter((field): field is Field => !!field) : fieldCandidates(rows);
      const inherited = previous?.model ?? memory.model;
      const choices = fields.flatMap(field => {
        const model = fitMarkRoles(field, rows, inherited, sameShape(field.geometry, previous?.geometry.shape ?? memory.shape));
        return model ? [{ field, model }] : [];
      });
      if (choices.length !== 1) return null;
      const { field, model } = choices[0]!, board = encode(field.grid), count = field.grid.flat().filter(value => value === model.empty).length;
      if (!count) return null;
      const state: Local = previous ?? { epoch: observation.level_epoch, geometry: field.geometry, initial: board, tried: {}, stopped: false,
        model, needsConfirmation: model !== inherited };
      const length = Math.min(...field.geometry.shape);
      const now = execution?.now ?? (() => performance.now());
      let search: ReturnType<typeof searchLines>;
      try {
        search = searchLines(field.grid, model.own, model.other, model.empty, length, null, 0, Math.min(count, 8),
          { maxNodes: 25000, deadlineMs: Math.min(execution?.deadlineMs ?? Infinity, now() + 100), now, includeReplyWitness: true });
      } catch (error) {
        if (error instanceof NativeLineSearchDomainError || error instanceof NativeLineSearchWorkBoundError) return null;
        throw error;
      }
      const trialKey = (point: NativePoint) => [field.geometry.origin, board, point].join('|');
      const attempts = (point: NativePoint) => state.tried[trialKey(point)] ?? state.tried[board + '|' + point.join(',')] ?? 0;
      const ranked = search[0] as RankedPlacement[];
      const tied = ranked.filter(candidate => candidate.value === ranked[0]?.value);
      const selected = tied.sort((a, b) => attempts(a.point) - attempts(b.point))[0];
      if (!selected) return null;
      const point = selected.point as NativePoint, trial = trialKey(point);
      const strategy = state.needsConfirmation ? 'verify_resized_marks' : selected.immediate_goal ? 'complete_observed_line'
        : selected !== ranked[0] ? 'contrast_equivalent_line_preparation' : 'prepare_line_against_response';
      const label = observedLineStrategies[strategy], ref = observation.observation_ref, parent = 'G_official_completion';
      const evidence: [string, ...string[]] = [ref, ...new Set([memory.boundary, ...model.refs].filter(item => item !== ref))];
      const [x, y] = cellPatchCenter(field.geometry, point) as [number, number];
      const action = { action_ref: 'ACTION6', data: { x, y } }, actions = [action];
      const binding = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence });
      if (!binding) return null;
      const objective = { kind: 'assemble_line_under_observed_responses', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['own_mark', 'opposing_mark', 'vacant_cell'], parentObjective: parent, satisfactionContract: 'observed_line_and_official_progress' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'line-placement:' + need.id;
      const comparison = comparePlacements(field, selected, ranked, tied, attempts);
      const fillsGrid = count === 1;
      const returned = state.returnedToStart;
      const revision = strategy === 'contrast_equivalent_line_preparation' && returned?.restoredOrigin
        && samePoint(returned.restoredOrigin, field.geometry.origin) ? {
          observationRef: returned.ref,
          explanation: 'The earlier return restored this grid’s starting arrangement. SIC has reached a position where it can compare another square.',
        } : undefined;
      return { status: 'proposed', kind: observedLinePlacementId, actions, local: state, model, field, point, trial, needId: need.id,
        witnessReply: !previous || strategy === 'verify_resized_marks' || strategy === 'contrast_equivalent_line_preparation'
          || !state.needsConfirmation && tied.length === 1 && !!selected.strongest_reply,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action, point_binding: binding, expected_after: null, resolutionExplanation: {
          choice: linePlacementRationale({ selected: { point, value: selected.value, attempts: attempts(point), windows: selected.geometric_windows },
            candidates: ranked.map(candidate => ({ point: candidate.point, value: candidate.value, attempts: attempts(candidate.point), windows: candidate.geometric_windows })),
            immediate: selected.immediate_goal, ownLineLength: lineThrough(field, point, model.own)?.length ?? 0,
            blocks: completesLine(field, point, model.other), vacant: count, lineLength: length, needsConfirmation: !!state.needsConfirmation,
            strongestReply: selected.strongest_reply, replyForecast: selected.reply_forecast, restoredRef: revision?.observationRef,
            grid: field.grid, markRoles: model, gridOrigin: field.geometry.origin, clickPoint: [x, y],
            lineCells: lineThrough(field, point, model.own) }, [...new Set([...evidence, ...ranked.flatMap(candidate => state.trialRefs?.[trialKey(candidate.point)] ?? []),
              ...(revision ? [revision.observationRef] : [])])]),
          why: placementReason(field, model, selected, ranked[0]!, tied, state, attempts, fillsGrid), evidence, ...comparison,
          expected: selected.immediate_goal ? 'Look for the clicked square completing the line and check whether the game advances.'
            : fillsGrid ? `Check the controlled mark at ${cellLocation(point)} and whether a new grid appears when this one fills.`
              : selected.strongest_reply ? `Check the controlled mark at ${cellLocation(point)} and compare the actual reply with the modeled square at ${cellLocation(selected.strongest_reply)}.`
                : `Look for the controlled mark at ${cellLocation(point)} and a different mark at the square chosen in reply.`,
          ...(revision ? { revision } : {}),
        } }],
        sicSituationCard: { strategy, need: 'Prepare a complete line while accounting for the other marks',
          situation: label, mode: state.needsConfirmation || strategy === 'contrast_equivalent_line_preparation' ? 'exploration' : 'solving', evidence,
          agenda: [], target: cellBounds(field.geometry, point), ownMark: sampleMark(field, model.own),
          otherMark: sampleMark(field, model.other), markRolesPending: state.needsConfirmation === true },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label, preconditions: {},
          preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_vacant_cell_bound' : 'placement_context_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) {
        return { matched: true, seal_prefix: true, reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      }
      const { matched, next, reply } = placementEffect(proposal, first, second);
      if (next && matched) {
        const [columns, rows] = next.field.geometry.shape;
        return { matched: true, seal_prefix: true, reason: 'field_completed_and_another_field_visible',
          resolutionObservation:{schema:'sic.mark-and-reply.v1',beforeRef:before.observation_ref,
            afterRef:after.observation_ref,placed:proposal.point,next:next.field.geometry.origin,shape:[columns,rows],vacant:true},
          observed: `The mark appeared at ${cellLocation(proposal.point)}. A separate ${rows} × ${columns} grid has free squares. SIC will check whether the same mark roles apply there.` };
      }
      return { matched, seal_prefix: true,
        ...(matched===true && reply ? {resolutionObservation:{schema:'sic.mark-and-reply.v1',beforeRef:before.observation_ref,
          afterRef:after.observation_ref,placed:proposal.point,reply}} : {}),
        reason: matched === null ? 'observed_return_to_initial_arrangement'
        : matched ? 'local_mark_and_opposing_reply_confirmed' : 'mark_or_reply_prediction_contradicted',
        observed: reply ? placedMarkAndReply(proposal.point, reply)
          : matched === null ? 'The return restored an earlier starting arrangement. SIC records the clicked square as tried.'
            : 'The return differs from the proposed mark and reply. SIC stopped this line plan to reassess.' };
    },
    record(before, after, _action, first, second, proposal, _index, frames) {
      const [x, y] = cellPatchCenter(proposal.field.geometry, proposal.point) as [number, number];
      learnPlacement(before, after, first, second, [x, y], proposal.field);
      const completion = after.levels_completed > before.levels_completed
        ? completedLineEvidence(proposal.field, proposal.point, proposal.model.own, frames) : undefined;
      if (completion && after.levels_completed > before.levels_completed && before.level_epoch !== after.level_epoch)
        return { events:[], ...completion, resolutionObservation:{schema:'sic.mark-and-reply.v1',
          beforeRef:before.observation_ref,afterRef:after.observation_ref,placed:proposal.point,
          frameIndex:completion.resolutionCompletion.frameIndex,line:lineThrough(proposal.field,proposal.point,proposal.model.own)} };
      if (before.level_epoch !== after.level_epoch) return { events: [], ...completion };
      const state = proposal.local, tried = state.tried;
      const { matched, next, verified, reply } = placementEffect(proposal, first, second);
      local = { ...state, stopped: matched === false, needsConfirmation: state.needsConfirmation === true && matched !== true,
        ...(matched === null ? { returnedToStart: {
          ref: after.observation_ref, restoredOrigin: (next?.field.geometry ?? proposal.field.geometry).origin,
        } } : {}),
        tried: { ...tried, [proposal.trial]: (tried[proposal.trial] ?? 0) + 1 },
        trialRefs: { ...state.trialRefs, [proposal.trial]: [...(state.trialRefs?.[proposal.trial] ?? []), after.observation_ref] } };
      if (next) {
        const earlierFields = (state.earlierFields ?? []).filter(item => independentField(item.geometry, next.field.geometry));
        local = { ...local, geometry: next.field.geometry, initial: encode(next.field.grid), model: next.roles,
          needsConfirmation: true, earlierFields: [...earlierFields, { geometry: state.geometry, initial: state.initial }] };
      } else if (matched === true) {
        local.model = { ...(verified ?? proposal.model), refs: [...proposal.model.refs.slice(-4), before.observation_ref, after.observation_ref] };
      }
      if (next && matched === true && !completion) {
        const proof = observedTrackedRegions(frames, second, [
          { box: fieldBounds(proposal.field.geometry), label: 'Grid containing the played square' },
          { box: cellBounds(proposal.field.geometry, proposal.point), label: 'Observed mark' },
          { box: fieldBounds(next.field.geometry), label: 'Separate grid with vacant squares' },
        ]);
        if (proof) return { events: [], resolutionAnimation: proof };
      }
      if (proposal.witnessReply && reply && !completion) {
        const field = proposal.field;
        const explanation = proposal.steps?.[0]?.resolutionExplanation as { boardFocus?: readonly NativeBoardFocus[] } | undefined;
        const subjects = explanation?.boardFocus ?? [];
        const replyBox = cellBounds(field.geometry, reply);
        const atReply = (subject: NativeBoardFocus) => subject.box.every((coordinate, i) => coordinate === replyBox[i]);
        const replyLabel = subjects.find(atReply)?.label;
        const focus = [...subjects.filter(subject => !atReply(subject)).slice(0, 3),
          { box: replyBox, label: replyLabel ? `${replyLabel} (reply)` : 'Reply square' }];
        const bounds = encloseReturnRegions(cellBounds(field.geometry, proposal.point), focus.map(subject => subject.box));
        const proof = observedCompletionFrame(frames, bounds, frame => {
          const change = placedAndAnswered(field, frame, proposal.point);
          return !!change && samePoint(change.reply, reply) && change.own === verified?.own && change.other === verified?.other;
        });
        if (proof?.frameIndex != null) return { events: [], reviewEvidence: placedMarkAndReply(proposal.point, reply), resolutionAnimation: {
          frameIndex: proof.frameIndex, bounds, focus, comparison: 'tracked_sites',
        } };
      }
      return { events: [], ...completion, ...(completion && after.levels_completed>before.levels_completed
        ? {resolutionObservation:{schema:'sic.mark-and-reply.v1',beforeRef:before.observation_ref,afterRef:after.observation_ref,
            placed:proposal.point,frameIndex:completion.resolutionCompletion.frameIndex,
            line:lineThrough(proposal.field,proposal.point,proposal.model.own)}}:{}) };
    },
    state: () => ({ training, witness, local }),
    restore(value: NativeRecord) {
      training = structuredClone((value.training as Training | undefined) ?? null);
      witness = structuredClone((value.witness as Witness | undefined) ?? null);
      local = structuredClone((value.local as Local | undefined) ?? null);
    },
  };
}


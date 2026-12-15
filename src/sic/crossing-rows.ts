import { askDelay, delayPlan, noteStep, settleDelay, type DelayedStep, type DelayQuestion, type DelayedTest } from './inner-voice-delayed-effect.ts';
import { crossedPrefixCell, crossedPrefixGeometry, crossedPrefixMeasureControls, crossedPrefixReferencePresent, crossedPrefixSlot,
  type CrossedPrefixController, type CrossedPrefixLayout } from '../logos-engine/v6-crossed-prefix-observation.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { firstSceneChange, observedCompletionFrame } from './completion-evidence.ts';
import { boardPixelLocation, observedCommandLabel } from './public-command-label.ts';
import type { AgendaEntry } from './strategy-agenda.ts';
import { readCrossingReturn, type CrossingReturn } from './crossing-return.ts';
import { crossingStepChoice } from './choice-crossing-step.ts';

export const crossingRowsId = 'sic_crossing_rows';
export const verifyCrossingRowsId = 'sic_verify_crossing_rows';
export const learnCrossingRowsId = 'sic_learn_crossing_rows';
export const continueCrossingRowsGroup = 'continue_observed_crossing_rows';
export const crossingRowsStrategies = {
  select_aligned_prefix: 'Select the row or column that can contribute to the pattern',
  test_prefix_advance: 'Test a command for advancing the selected row or column',
  extend_measured_prefix: 'Extend the selected row or column with a measured command',
} as const;
type State = { epoch: number; layout: CrossedPrefixLayout; progress: Record<string, number>; selected: string | null;
  commands: Record<string, string>; axisCommands: [string[], string[]]; crossed: boolean; tried: string[]; stopped: boolean; evidence: string[];
  trail?: DelayedStep[]; pairs?: CrossingPair[]; transferred?: boolean; pattern?: SwatchPattern };
type CrossingPair = { commands: [string, string]; owner: 0 | 1; proof: string; origins: string[] };
type Acquired = { axes: [string[], string[]]; pairs: CrossingPair[]; layout: CrossedPrefixLayout;
  boundary?: { scope: string; epoch: number; completed: number; evidence: [string, string] } };
type Swatch = { point: CrossedPrefixController['point']; color: number };
type SwatchPattern = { choices: Record<string, Swatch>; pairs: CrossingPair[][] };
type Choice = { controller: CrossedPrefixController; action: NativeCommand; cell: NativePoint; selecting: boolean; crossing: boolean;
  interaction?: { peer: CrossedPrefixController; input: string; expected: number } };
type CrossingExperiment = { readonly cell: NativePoint; readonly peer: CrossedPrefixController;
  readonly peerReady: boolean; readonly other?: NativePoint };
type Proposal = NativeProposal & { local: State; choice: Choice; needId: string;
  route?: Choice[]; cursor?: number; delays?: (DelayedTest | null)[]; route_refs: string[] };
const key = (value: unknown) => JSON.stringify(value);
const equal = (a: unknown, b: unknown) => key(a) === key(b);
const sourceScope = (observation: NativeObservation) => observation.observation_ref.split(':epoch:')[0]!;
const painted = (rows: NativeRows, layout: CrossedPrefixLayout, cell: NativePoint) => {
  const pixels = crossedPrefixSlot(rows, layout, cell);
  return pixels[Math.floor(pixels.length / 2)]?.[Math.floor((pixels[0]?.length ?? 0) / 2)];
};

function solveSwatches(layout: CrossedPrefixLayout, known: readonly CrossingPair[]): SwatchPattern | undefined {
  const { controllers, reference } = layout;
  const rows = controllers.filter(control => control.axis === 0), cols = controllers.filter(control => control.axis === 1);
  const cells = reference.values.flatMap((row, y) => row.map((target, x) => ({ target, keys: [rows[y]!.key, cols[x]!.key] })));
  if (cells.every(({ target, keys }) => controllers.some(control => keys.includes(control.key) && control.color === target))) return;
  const choices: Record<string, Swatch> = {};
  const pairFor = ({ target, keys }: typeof cells[number]) => known.find(pair => choices[keys[pair.owner]!]!.color === target);
  let best: SwatchPattern | undefined, lowestCost = Infinity, visits = 0;
  function visit(index: number, cost: number) {
    if (cost >= lowestCost || ++visits > 5000) return;
    if (index === controllers.length) {
      const pairs = reference.values.map((row, y) => row.map((_, x) => pairFor(cells[y * row.length + x]!)!));
      lowestCost = cost;
      best = { choices: { ...choices }, pairs };
      return;
    }
    const control = controllers[index]!;
    for (const { color, point } of [control, ...control.alternatives]) {
      choices[control.key] = { color, point };
      if (cells.every(cell => cell.keys.some(key => !choices[key]) || pairFor(cell))) visit(index + 1, cost + Number(color !== control.color));
    }
    delete choices[control.key];
  }
  visit(0, 0);
  return best;
}

function initial(epoch: number, rows: NativeRows, acquired: Acquired | null): State | null {
  const layout = crossedPrefixGeometry(rows);
  if (!layout || layout.controllers.length > 16 || layout.shape[0] * layout.shape[1] > 64) return null;
  const palette = new Set(layout.reference.palette);
  if (layout.reference.values.some((row, y) => row.some((_, x) => crossedPrefixSlot(rows, layout, [x, y])
    .some(line => line.some(color => palette.has(color)))))) return null;
  const analogous = acquired && equal(layout.reference.scale, acquired.layout.reference.scale)
    && equal(layout.size, acquired.layout.size) && equal(layout.pitch, acquired.layout.pitch)
    && layout.controllers.every(control => acquired.layout.controllers.some(previous => previous.axis === control.axis && previous.side === control.side));
  const pattern = analogous ? solveSwatches(layout, acquired.pairs) : undefined;
  return { epoch, layout, progress: Object.fromEntries(layout.controllers.map(control => [control.key, 0])), selected: null,
    commands: {}, axisCommands: analogous ? acquired.axes : [[], []], crossed: false, tried: [], stopped: false, evidence: [],
    ...(analogous ? { pairs: acquired.pairs, transferred: true } : {}), ...(pattern ? { pattern } : {}) };
}

const crossSite = (controller: CrossedPrefixController, cell: NativePoint) => key([controller.key, cell]);
const crossEvent = (cell: NativePoint) => key(['cross', cell]);
function crossQuestion(local: State, choice: Choice): DelayQuestion | undefined {
  const { interaction, controller, cell } = choice;
  if (!interaction || choice.selecting || !choice.crossing) return;
  const { peer, input } = interaction;
  const coordinate = cell[peer.axis];
  const prior = peer.side < 0 ? coordinate : peer.length - 1 - coordinate;
  if (
    controller.axis === peer.axis ||
    !equal(crossedPrefixCell(peer, prior), cell) ||
    local.commands[peer.key + ':' + prior] !== input ||
    local.layout.reference.values[cell[1]]?.[cell[0]] !== interaction.expected
  )
    return;
  return {
    event: crossEvent(cell),
    subject: key([controller.key, peer.key, cell]),
    needs: [{ site: crossSite(peer, cell), command: input, to: String(peer.color) }],
    alternatives: [
      { model: 'earlier', value: String(peer.color) },
      { model: 'incoming', value: String(controller.color) },
    ],
  };
}
function crossingChange(
  controller: CrossedPrefixController,
  cell: NativePoint,
  layout: CrossedPrefixLayout,
  first: NativeRows,
  second: NativeRows,
) {
  const prior = painted(first, layout, cell),
    visible = painted(second, layout, cell);
  return prior !== undefined && visible === controller.color && prior !== visible
    ? { site: crossSite(controller, cell), from: String(prior), to: String(visible), watch: crossEvent(cell) }
    : undefined;
}

function returnAssessment(local: State, choice: Choice, first: NativeRows, second: NativeRows) {
  const { layout } = local;
  if (!crossedPrefixReferencePresent(second, layout)) return 'refuted';
  if (choice.selecting) {
    const measured = !local.pattern || crossedPrefixMeasureControls(second, layout)
      ?.some(control => control.key === choice.controller.key && control.color === choice.controller.color);
    return measured ? 'selection' : 'refuted';
  }
  const before = crossedPrefixSlot(first, layout, choice.cell), after = crossedPrefixSlot(second, layout, choice.cell);
  if (equal(before, after)) return equal(first, second) ? 'unchanged' : 'refuted';
  const [x, y] = choice.cell, expected = choice.crossing ? layout.reference.values[y]![x] : choice.controller.color;
  if (local.transferred && painted(second, layout, choice.cell) === painted(first, layout, choice.cell)) {
    const nextIndex = (local.progress[choice.controller.key] ?? 0) + 1;
    const next = nextIndex < choice.controller.length ? crossedPrefixCell(choice.controller, nextIndex) : null;
    // The control can change a border while the cursor stays on the same cell.
    if ((!next || equal(crossedPrefixSlot(first, layout, next), crossedPrefixSlot(second, layout, next)))
      && !layout.reference.palette.includes(painted(second, layout, choice.cell)!)) return 'unchanged';
  }
  return painted(second, layout, choice.cell) === expected ? 'advanced' : 'refuted';
}

const laneName = ({ axis, lane }: CrossedPrefixController) => `${axis === 0 ? 'row' : 'column'} ${lane + 1}`;
const squareName = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;

function gridBox(layout: CrossedPrefixLayout, [x, y]: NativePoint = [0, 0], extent: NativePoint = [1, 1]): NativeBox {
  const [left, top] = layout.origin, [width, height] = layout.size, [dx, dy] = layout.pitch;
  return [left + x * dx, top + y * dy, left + (x + extent[0] - 1) * dx + width - 1, top + (y + extent[1] - 1) * dy + height - 1];
}

function referenceBox(layout: CrossedPrefixLayout, [x, y]: NativePoint = [0, 0], extent: NativePoint = [1, 1]): NativeBox {
  const [left, top] = layout.reference.origin, [dx, dy] = layout.reference.scale;
  return [left + x * dx, top + y * dy, left + (x + extent[0]) * dx - 1, top + (y + extent[1]) * dy - 1];
}

function matchingSquares(layout: CrossedPrefixLayout, rows: NativeRows) {
  const [left, top] = layout.origin, [dx, dy] = layout.pitch, [width, height] = layout.size;
  let matches = 0;
  for (const [y, line] of layout.reference.values.entries()) for (const [x, color] of line.entries()) {
    if (rows[top + y * dy + Math.floor(height / 2)]?.[left + x * dx + Math.floor(width / 2)] === color) matches++;
  }
  return matches;
}

function explainSwatch(local: State, controller: CrossedPrefixController) {
  const pattern = local.pattern;
  const original = local.layout.controllers.find(item => item.key === controller.key);
  if (!pattern || !original) return;
  const chosen = pattern.choices[controller.key]!;
  const supplied = Array.from({ length: controller.length }, (_, i) => crossedPrefixCell(controller, i)).filter(([x, y]) =>
    pattern.pairs[y]?.[x]?.owner === controller.axis);
  const first = supplied[0];
  const why = first
    ? `The prepared crossings keep this swatch’s color at ${squareName(first)}${supplied.length > 1 ? ` and ${supplied.length - 1} more ${supplied.length === 2 ? 'square' : 'squares'}` : ''}. That color matches the reference there.`
    : `The prepared crossings let the other lines supply the reference colors where they meet ${laneName(controller)}.`;
  const alternatives = [original, ...original.alternatives].filter(swatch => !equal(swatch.point, chosen.point)).map((swatch): AgendaEntry => {
    const changesReference = swatch.color !== chosen.color && !!first;
    return { id: `Select the swatch at ${boardPixelLocation(...swatch.point)}`, applicability: 'applicable',
      result: changesReference ? 'no_plan' : 'lower_priority',
      reason: changesReference
        ? `With the prepared command pair at ${squareName(first)}, this swatch would leave a different color from the reference.`
        : 'This swatch would preserve the reference colors with the prepared command pairs. The plan already uses the selected swatch.' };
  });
  return { why, alternatives };
}

function explainCrossingChoice(local: State, choice: Choice, measured: boolean, experiment: CrossingExperiment | undefined,
  evidence: string[], otherInputs: readonly AgendaEntry[] = [], chosenPair?: CrossingPair) {
  const { controller, interaction, cell } = choice, lane = laneName(controller), square = squareName(cell);
  const rows = controller.axis === 0 ? 'row' : 'column';
  if (choice.selecting) {
    const swatch = explainSwatch(local, controller);
    const subject = controller.axis === 0 ? `Row ${controller.lane + 1}` : `Column ${controller.lane + 1}`;
    const why = experiment ? `${subject} and ${laneName(experiment.peer)} would bring different colors to the crossing at ${squareName(experiment.cell)}. ${experiment.peerReady
      ? `The color from ${laneName(experiment.peer)} is already there. Select ${lane} to bring in its color and check which color stays.`
      : `SIC advances ${lane} first to put one color in place for the crossing.`}`
      : swatch?.why ?? `The next unfinished line is ${lane}. Select it because its next square at ${square} still needs a contribution.`;
    const alternatives: AgendaEntry[] = swatch && !experiment ? [...swatch.alternatives] : [];
    if (experiment && !experiment.peerReady) alternatives.push({ id: `Select ${laneName(experiment.peer)} first`,
      applicability: 'applicable', result: 'lower_priority', reason: 'Both lines can reach the test square. SIC starts with the row and then introduces the column color.' });
    if (experiment?.other) {
      const distance = ([x, y]: NativePoint) => x + y;
      alternatives.push({ id: `Test the crossing at ${squareName(experiment.other)}`, applicability: 'applicable', result: 'lower_priority',
        reason: distance(experiment.cell) === distance(experiment.other)
          ? 'Both crossings distinguish two colors and are equally far from the top-left square. SIC examines them by row and then by column.'
          : 'This crossing can distinguish the two colors too. The chosen crossing is fewer grid steps from the top-left square.' });
    }
    return { purpose: `Select ${lane}`, why,
      expected: local.pattern ? `Check that ${lane} takes the chosen swatch color before extending it.`
        : `Use the next direction to verify that ${lane} responds.`, evidence, ...(alternatives.length ? { alternatives } : {}) };
  }
  const alternatives = otherInputs.length ? { alternatives: otherInputs } : {};
  if (interaction && interaction.peer.color !== controller.color) {
    const expectedLane = interaction.expected === controller.color ? lane : laneName(interaction.peer);
    const known = local.pairs?.some(pair => pair.commands[controller.axis] === choice.action.action_ref
      && pair.commands[interaction.peer.axis] === interaction.input
      && (pair.owner === controller.axis ? controller.color : interaction.peer.color) === interaction.expected);
    const why = known ? `This command pair was measured at a crossing before. Using it here is projected to keep the color from ${expectedLane}, which matches the reference at ${square}.`
      : `The two lines contribute different colors at ${square}. ${measured ? 'This input has advanced the line before. ' : ''}The crossing can show whether it keeps the reference color from ${expectedLane}.`;
    return { purpose: known ? 'Preserve the reference color at the crossing' : 'Test which color stays at the crossing',
      why, expected: `Check that ${lane} reaches the crossing at ${square}. If it reaches the square, compare the color there with its reference.`,
      ...(chosenPair ? { primaryEvidence: chosenPair.proof } : {}), evidence, ...alternatives };
  }
  const expected = `Look for the color of ${lane} in the next square at ${square}.`;
  const why = measured ? `This command has advanced a ${rows} before. SIC uses it because the next square of ${lane} is ready to receive its color.`
    : `This input still needs a measured effect on ${lane}. The next square at ${square} provides a visible check of advancement.`;
  return { purpose: measured ? `Extend ${lane} by one square` : `Measure an advance of ${lane}`, why, expected,
    ...(chosenPair ? { primaryEvidence: chosenPair.proof } : {}), evidence, ...alternatives };
}

function compareCrossingCommands(pairs: readonly CrossingPair[], controller: CrossedPrefixController, peer: CrossedPrefixController,
  cell: NativePoint, desired: number, planned: CrossingPair, available: readonly string[]): AgendaEntry[] {
  const companion = planned.commands[peer.axis];
  return available.filter(ref => ref !== planned.commands[controller.axis]).map(ref => {
    const measured = pairs.filter(pair => pair.commands[controller.axis] === ref && pair.commands[peer.axis] === companion);
    const evidence = measured.map(pair => pair.proof);
    const matching = measured.filter(pair => (pair.owner === controller.axis ? controller.color : peer.color) === desired);
    const wrong = measured.length > 0 && !matching.length;
    const partner = `${laneName(peer)} uses ${observedCommandLabel(companion) ?? companion}`;
    const reason = wrong
      ? `When ${partner}, this pair has kept a color different from the reference at ${squareName(cell)}.`
      : !measured.length ? `SIC has yet to measure this pair when ${partner}. The prepared pattern uses a pair with a known color outcome.`
        : matching.length === measured.length ? `When ${partner}, this pair has also kept the reference color. The prepared pattern uses the selected pair.`
          : `When ${partner}, earlier tests of this pair kept different colors. The prepared pattern uses the selected pair.`;
    return { id: observedCommandLabel(ref) ?? ref, applicability: measured.length ? 'applicable' : 'undetermined',
      result: wrong ? 'no_plan' : 'lower_priority', reason, evidence };
  });
}

function describeCrossingReturn(local: State, choice: Choice, first: NativeRows, second: NativeRows,
  result: ReturnType<typeof returnAssessment>) {
  const { layout } = local, { controller, cell, interaction } = choice, square = squareName(cell);
  if (result === 'selection') {
    if (local.pattern) return `The returned control for ${laneName(controller)} shows the chosen swatch color.`;
    if (equal(crossedPrefixSlot(first, layout, cell), crossedPrefixSlot(second, layout, cell))) {
      return `The square at ${square} kept its appearance. The next directional test will show whether this selection took effect.`;
    }
    return `The appearance at ${square} changed after the click. The next direction will test whether the selected line advances.`;
  }
  if (result === 'unchanged') return interaction && interaction.peer.color !== controller.color
    ? `The line stayed short of the crossing at ${square}. Which color stays when the lines cross is still open.`
    : `The command did not advance the line at ${square}. SIC records this return before trying another input.`;
  if (result === 'refuted') return crossedPrefixReferencePresent(second, layout)
    ? `The return at ${square} differs from the projected advance. SIC stops this sequence and checks the returned board.`
    : 'The reference changed. SIC stops the sequence and checks the new board.';
  const [x, y] = cell, original = layout.reference.values[y]![x]!;
  const visible = painted(second, layout, cell);
  if (interaction && interaction.peer.color !== controller.color) {
    const kept = visible === controller.color ? laneName(controller) : laneName(interaction.peer);
    return `The crossing at ${square} kept the color of ${kept}. That color matches the reference in the same square.`;
  }
  return `The advance of ${laneName(controller)} reached ${square}.`
    + (visible === original ? ' Its visible color matches the reference.'
      : ' This line’s color is visible there. The crossing line can still contribute the required reference color.');
}

function observeCompletedPattern(layout: CrossedPrefixLayout, before: NativeRows, frames: readonly NativeRows[]) {
  const total = layout.shape[0] * layout.shape[1];
  if (matchingSquares(layout, before) === total) return undefined;
  const bounds = encloseReturnRegions(gridBox(layout, [0, 0], layout.shape), [referenceBox(layout, [0, 0], layout.shape)]);
  const boundary = firstSceneChange(before, frames);
  const proof = observedCompletionFrame(boundary < 0 ? frames : frames.slice(0, boundary), bounds,
    rows => crossedPrefixReferencePresent(rows, layout) && matchingSquares(layout, rows) === total);
  return proof ? { resolutionCompletion: proof,
    reviewEvidence: `The finished grid shows all ${total} square centers matching the corresponding reference colors in the same animation frame.` } : undefined;
}

function observeCrossingEffect(layout: CrossedPrefixLayout, choice: Choice, after: NativeRows, frames: readonly NativeRows[]) {
  if (!choice.interaction || choice.controller.color === choice.interaction.peer.color) return undefined;
  const bounds = encloseReturnRegions(gridBox(layout, choice.cell), [referenceBox(layout, choice.cell)]);
  const settled = crossedPrefixSlot(after, layout, choice.cell);
  const proof = observedCompletionFrame(frames, bounds, rows => crossedPrefixReferencePresent(rows, layout)
    && equal(crossedPrefixSlot(rows, layout, choice.cell), settled));
  return proof?.frameIndex == null ? undefined : { resolutionAnimation: { frameIndex: proof.frameIndex, bounds } };
}

export function createSicVerifyCrossingRows(family = verifyCrossingRowsId, transferObservedCrossing = false): NativeFamily<Proposal> {
  let state: State | null = null;
  let acquired: Acquired | null = null;
  let decide: NativeProgramHandle | undefined;
  const currentCrossing = (observation: NativeObservation, rows: NativeRows) => {
    const boundary = acquired?.boundary;
    if (!state?.transferred || state.stopped || state.epoch !== observation.level_epoch
      || state.evidence.at(-1) !== observation.observation_ref || !Object.values(state.progress).some(count => count > 0)
      || boundary?.scope !== sourceScope(observation) || boundary.epoch !== observation.level_epoch
      || boundary.completed !== observation.levels_completed || !state.pairs?.length
      || !crossedPrefixReferencePresent(rows, state.layout)) return false;
    const controls = crossedPrefixMeasureControls(rows, state.layout), selectedKey = state.selected;
    const selected = state.layout.controllers.find(control => control.key === selectedKey);
    const expected = selected && (state.pattern?.choices[selected.key] ?? selected);
    return !!controls && !!selected && !!expected && state.axisCommands[selected.axis].some(command => observation.available_action_refs.includes(command))
      && controls.some(control => control.key === selected.key
      // A swatch click can exchange its colour with the active control. Its
      // clicked position is then an alternative again; the measured active
      // role still occupies the original control slot.
      && control.color === expected.color && equal(control.point, selected.point));
  };
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInSubquestion(_group, entry, ...args) {
      if (entry === continueCrossingRowsGroup && !currentCrossing(args[0], args[1])) return null;
      return this.propose(...args);
    },
    controlledClickRegions(observation, rows) {
      if (!state || state.epoch !== observation.level_epoch || !Object.values(state.progress).some(count => count > 0)) return [];
      const { layout } = state;
      if (!crossedPrefixReferencePresent(rows, layout)) return [];
      const controls = crossedPrefixMeasureControls(rows, layout);
      if (!controls) return [];
      const swatches = controls.flatMap(control => [control, ...control.alternatives]);
      return geometricComponents(rows).filter(({ bbox: [l, t, r, b], color, area }) => area === (r - l + 1) * (b - t + 1)
        && swatches.some(({ point: [x, y], color: ink }) => ink === color && l <= x && x <= r && t <= y && y <= b))
        .map(part => part.bbox);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      let local = state?.epoch === observation.level_epoch ? state : null;
      if (!local && family === learnCrossingRowsId && !(transferObservedCrossing && acquired)) {
        const receipt = execution?.readPriorDirectionalScene?.((earlier, previous) => {
          const scene = initial(previous.level_epoch, earlier, null);
          return scene ? { scene, earlier, previous } : null;
        });
        if (!receipt || receipt.afterRef !== observation.observation_ref || receipt.beforeRef !== receipt.scene.previous.observation_ref) return null;
        const { scene, earlier, previous } = receipt.scene;
        const { layout } = scene;
        const changed = layout.reference.values.flatMap((row, y) => row.flatMap((_, x) =>
          layout.reference.palette.includes(painted(rows, layout, [x, y])!) ? [[x, y] as NativePoint] : []));
        const returned = crossedPrefixMeasureControls(rows, layout);
        if (changed.length !== 1 || !returned || !crossedPrefixReferencePresent(rows, layout)) return null;
        const candidates = returned.filter(control => equal(crossedPrefixCell(control, 0), changed[0])
          && control.color === painted(rows, layout, changed[0]!));
        if (candidates.length !== 1) return null;
        const control = candidates[0]!;
        const axisCommands: State['axisCommands'] = [[], []];
        axisCommands[control.axis] = [receipt.command];
        const prior = { action_ref: receipt.command, data: {} };
        const trail = noteStep([], previous, observation, prior, prior, 'preparation',
          crossingChange(control, changed[0]!, layout, earlier, rows));
        local = { ...scene, trail, progress: { ...scene.progress, [control.key]: 1 }, selected: control.key,
          commands: { [`${control.key}:0`]: receipt.command }, axisCommands, evidence: [receipt.beforeRef, receipt.afterRef] };
      }
      local ??= initial(observation.level_epoch, rows, acquired);
      if (!local || local.stopped || local.tried.length >= 80 || !crossedPrefixReferencePresent(rows, local.layout)) return null;
      const { layout, pattern } = local, observed = crossedPrefixMeasureControls(rows, layout);
      if (!observed) return null;
      const controls = pattern ? observed.map(control => ({ ...control, ...pattern.choices[control.key]! })) : observed;
      const horizontal = controls.filter(control => control.axis === 0), vertical = controls.filter(control => control.axis === 1);
      const byLane = (items: CrossedPrefixController[], lane: number) => items.find(item => item.lane === lane)!;
      if (layout.reference.values.some((row, y) => row.some((value, x) =>
        value !== byLane(horizontal, y)?.color && value !== byLane(vertical, x)?.color))) return null;
      const progress = (controller: CrossedPrefixController) => local.progress[controller.key] ?? 0;
      let controller: CrossedPrefixController | undefined;
      let anchorLimit: number | null = null;
      let crossingExperiment: CrossingExperiment | undefined;
      if (!local.crossed && !local.transferred) {
        const anchors = layout.reference.values.flatMap((row, y) => row.flatMap((_, x) => {
          const h = byLane(horizontal, y), v = byLane(vertical, x);
          return h.color !== v.color ? [{ x, y, h, v }] : [];
        })).sort((a, b) => a.x + a.y - b.x - b.y);
        const anchor = anchors[0];
        if (anchor) {
          const { x, y, h, v } = anchor;
          const steps = (control: CrossedPrefixController, coordinate: number) => control.side < 0 ? coordinate + 1 : control.length - coordinate;
          controller = progress(h) < steps(h, x) ? h : progress(v) < steps(v, y) ? v : undefined;
          if (controller) {
            anchorLimit = steps(controller, controller.axis === 0 ? x : y);
            const partner = controller.axis === 0 ? v : h, nextAnchor = anchors[1];
            crossingExperiment = { cell: [x, y], peer: partner, peerReady: progress(partner) >= steps(partner, controller.axis === 0 ? y : x),
              ...(nextAnchor ? { other: [nextAnchor.x, nextAnchor.y] } : {}) };
          }
        }
      }
      controller ??= controls.find(control => progress(control) < control.length);
      if (!controller) return null;
      const index = progress(controller), cell = crossedPrefixCell(controller, index);
      const [x, y] = cell, peer = controller.axis === 0 ? byLane(vertical, x) : byLane(horizontal, y);
      const coordinate = controller.axis === 0 ? y : x;
      const peerIndex = peer.side < 0 ? coordinate : peer.length - 1 - coordinate;
      const priorCommand = local.commands[`${peer.key}:${peerIndex}`], crossing = priorCommand !== undefined;
      const selecting = local.selected !== controller.key;
      const tested = (action: NativeCommand) => local.tried.includes(key([controller.key, index, priorCommand ?? null, action]));
      const learned = local.axisCommands[controller.axis], opposite = local.axisCommands[1 - controller.axis]!;
      const available = observation.available_action_refs.filter(action => /^ACTION[1-5]$/.test(action));
      const expected = layout.reference.values[y]![x]!;
      const composed = pattern?.pairs[y]?.[x];
      const pairMatches = (pair: CrossingPair) => priorCommand === undefined || pair.commands[1 - controller.axis] === priorCommand;
      const matchingOwner = (pair: CrossingPair) => (pair.owner === controller.axis ? controller.color : peer.color) === expected;
      const applicable = local.transferred ? (local.pairs ?? []).filter(pairMatches) : [];
      const preferred = applicable.filter(matchingOwner).map(pair => pair.commands[controller.axis]);
      const contrary = new Set(applicable.filter(pair => !matchingOwner(pair)).map(pair => pair.commands[controller.axis]));
      const newCommands = available.filter(action => !opposite.includes(action)
        && (!local.transferred || !learned.includes(action)));
      const ordered = [...new Set(local.transferred
        ? [...preferred, ...newCommands, ...learned.filter(action => !contrary.has(action)), ...available.filter(action => !contrary.has(action))]
        : [...learned, ...newCommands, ...available])];
      const candidates = (composed ? [composed.commands[controller.axis]] : ordered).filter(action => available.includes(action))
        .map(action_ref => ({ action_ref, data: {} }));
      const plain = candidates.find(action => !tested(action));
      const point = controller.point;
      const action = selecting ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } } : plain;
      if (!action || tested(action)) return null;
      const measured = !selecting && learned.includes(action.action_ref)
        && (!!composed || (local.transferred ? preferred.includes(action.action_ref) : !crossing || local.crossed));
      const otherInputs = selecting ? [] : composed ? compareCrossingCommands(local.pairs ?? [], controller, peer, cell, expected, composed, available)
        : candidates.filter(input => input !== plain).map((input): AgendaEntry => {
        const tried = tested(input);
        return { id: observedCommandLabel(input.action_ref) ?? input.action_ref,
          applicability: tried ? 'inapplicable' : 'applicable', result: tried ? 'skipped' : 'lower_priority',
          reason: tried ? `This input already left ${laneName(controller)} short of ${squareName(cell)} in this test.`
            : measured ? 'SIC starts with the command supported by its previous returns for this line.'
              : 'This input remains available. SIC tries the selected command first in the current test order.' };
      });
      const selectedPair = composed ?? applicable.find(pair => matchingOwner(pair) && pair.commands[controller.axis] === action.action_ref);
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref,
        ...new Set([...local.evidence, ...(local.transferred ? acquired?.boundary?.evidence ?? [] : []),
          ...(local.transferred ? local.pairs?.flatMap(pair => [pair.proof, ...(pair.origins ?? [])]) ?? [] : []),
          ...(selectedPair ? [selectedPair.proof, ...(selectedPair.origins ?? [])] : [])].filter(value => value !== ref))];
      const mode = execution?.reasoningMode ?? (measured ? 'solving' : 'exploration');
      const facts = { routeSupported: measured, eligibleProbe: !measured, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = measured ? 'P07' : 'P05';
      if (decision?.result !== strategy) return null;
      const phase = selecting ? 'select_aligned_prefix' : measured ? 'extend_measured_prefix' : 'test_prefix_advance';
      const label = crossingRowsStrategies[phase], parent = 'G_official_completion';
      const objective = { kind: 'copy_pattern_with_crossing_lines', scope: layout.ref, subjects: ['row_contributions', 'column_contributions'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_advancing_the_reference_contributions' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `crossing-rows:${need.id}`;
      const choice: Choice = { controller, action, cell, selecting, crossing,
        ...(priorCommand === undefined ? {} : { interaction: { peer, input: priorCommand, expected } }) };
      // The cursor can cover a matching center as soon as we click. Take the
      // measurement now, only on the last recorded return of this open level.
      // record() does not advance the local evidence across an official boundary.
      const pending = selecting && !crossingExperiment && observation.state === 'NOT_FINISHED'
        && local.evidence.at(-1) === ref && index < controller.length
        && matchingSquares(layout, rows) === layout.shape[0] * layout.shape[1]
        ? { proof: ref, state: observation.state, completed: observation.levels_completed,
          centers: layout.reference.values.map((row, y) => row.map((_, x) => painted(rows, layout, [x, y]) ?? null)) }
        : undefined;
      const cursor = painted(rows, layout, cell);
      const prefix = [choice];
      if (measured && cursor !== undefined && !layout.reference.palette.includes(cursor) && cursor !== layout.empty_appearance
        && !local.transferred && (local.crossed || !crossing) && /^ACTION[1-4]$/.test(action.action_ref)) {
        const limit = Math.min(controller.length, anchorLimit ?? controller.length, index + remaining,
          index + maximumCommittedActions, index + 80 - local.tried.length);
        for (let next = index + 1; next < limit; next++) {
          const site = crossedPrefixCell(controller, next), [px, py] = site;
          const other = controller.axis === 0 ? byLane(vertical, px) : byLane(horizontal, py);
          const at = controller.axis === 0 ? py : px;
          const otherIndex = other.side < 0 ? at : other.length - 1 - at;
          const input = local.commands[`${other.key}:${otherIndex}`];
          const expected = layout.reference.values[py]![px]!;
          const supported = input === undefined || controller.color === other.color || local.pairs?.some(pair =>
            pair.commands[controller.axis] === action.action_ref && pair.commands[other.axis] === input
            && (pair.owner === controller.axis ? controller.color : other.color) === expected);
          if (!supported || local.tried.includes(key([controller.key, next, input ?? null, action]))) break;
          prefix.push({ controller, action, cell: site, selecting: false, crossing: input !== undefined,
            ...(input === undefined ? {} : { interaction: { peer: other, input, expected } }) });
          if (input !== undefined && !local.crossed) break;
        }
      }
      const route = prefix.length > 1 ? prefix : undefined;
      const actions = route?.map(step => step.action) ?? [action];
      const delays = prefix.map((step, i) => askDelay(observation, i, step.action, local.trail, crossQuestion(local, step)));
      const phasePlan = delayPlan(family, actions, delays);
      if (phasePlan) for (const origin of phasePlan.proof) if (!evidence.includes(origin)) evidence.push(origin);
      const binding = selecting && await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
      const left = layout.origin[0] + x * layout.pitch[0], top = layout.origin[1] + y * layout.pitch[1];
      const target: NativeBox = [left, top, left + layout.size[0] - 1, top + layout.size[1] - 1];
      const { origin: [rx, ry], scale: [sx, sy] } = layout.reference;
      const reference: NativeBox = [rx, ry, rx + sx * layout.shape[0] - 1, ry + sy * layout.shape[1] - 1];
      return { status: 'proposed', kind: family, actions, local, choice, ...(route ? { route, cursor } : {}),
        ...(phasePlan ? { phasePlan, delays: delays.map(t => t ?? null) } : {}),
        needId: need.id,
        steps: actions.map((action, index) => ({ action, expected_after: route ? route[index]!.cell : null,
          ...(binding ? { point_binding: binding } : {}),
          resolutionExplanation: { ...explainCrossingChoice(local, prefix[index]!, measured, crossingExperiment, evidence,
            index === 0 ? otherInputs : [], index === 0 ? selectedPair : undefined),
            choice: (() => { const selected=prefix[index]!, interaction=selected.interaction;
              const knownPair=interaction&&(local.pairs??[]).find(pair=>pair.commands[controller.axis]===selected.action.action_ref
                &&pair.commands[interaction.peer.axis]===interaction.input
                &&(pair.owner===controller.axis?controller.color:interaction.peer.color)===interaction.expected);
              const swatch=pattern?.choices[controller.key],original=layout.controllers.find(item=>item.key===controller.key);
              const supplied=pattern?Array.from({length:controller.length},(_,i)=>crossedPrefixCell(controller,i)).filter(([x,y])=>pattern.pairs[y]?.[x]?.owner===controller.axis):[];
              return crossingStepChoice({command:selected.action.action_ref,axis:controller.axis,lane:controller.lane,
                cell:selected.cell,color:controller.color,desired:layout.reference.values[selected.cell[1]]![selected.cell[0]]!,
                selecting:selected.selecting,measured,progress:progress(controller)+index,length:controller.length,
                ...(crossingExperiment?{experiment:{...crossingExperiment,peerColor:crossingExperiment.peer.color}}:{}),
                ...(swatch&&original?{swatch:{supplied,original:original.color,selected:swatch.color,
                  changes:layout.controllers.filter(item=>pattern!.choices[item.key]?.color!==item.color).length}}:{}),
                ...(interaction?{interaction:{peerColor:interaction.peer.color,command:interaction.input,expected:interaction.expected,
                  known:!!knownPair,...(knownPair?{owner:knownPair.owner}:{})}}:{}),
                order:ordered,tried:candidates.filter(tested).map(item=>item.action_ref),preferred,contrary:[...contrary],
                ...(knownPair??selectedPair?{pair:knownPair??selectedPair}:{}),
              },knownPair && !evidence.includes(knownPair.proof) ? [...evidence, knownPair.proof] : evidence,
              { side: controller.side, point, ink: rows[point[1]]?.[point[0]] ?? null,
                peerColor: (controller.axis === 0 ? byLane(vertical, selected.cell[0]) : byLane(horizontal, selected.cell[1])).color,
                reference: layout.reference.values, ...(pending ? { pending } : {}),
                ...(!route && !selecting && index + progress(controller) + 1 === controller.length
                  ? { otherMatches: matchingSquares(layout, rows) - Number(cursor === expected) } : {}) }); })() } })),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Reproduce the reference through contributions from both axes', mode,
          situation: pattern && selecting ? 'Choose the visible swatch needed by this line and its crossings.'
            : crossing ? 'The other axis has already reached this cell. Compare the crossing color with the reference.' : label,
          agenda: [], evidence, triggerCard: decision.receipt.workflow, target, reference, controller: [...point, ...point] },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const step = proposal.route?.[index], { layout } = proposal.local;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!step && proposal.binding?.level_epoch === observation.level_epoch
          && crossedPrefixReferencePresent(packet.frame_rows, layout)
          && painted(packet.frame_rows, layout, step.cell) === proposal.cursor
          && !!crossedPrefixMeasureControls(packet.frame_rows, layout)?.some(control =>
            control.key === step.controller.key && control.color === step.controller.color);
      return { admitted, reason: admitted ? 'crossing_inputs_bound' : 'crossing_inputs_changed' };
    },
    after(proposal, index, before, after, first, second, frames = []) {
      const choice = proposal.route?.[index] ?? proposal.choice;
      const { layout, pattern } = proposal.local;
      const { controller, cell, interaction } = choice;
      const complete = after.levels_completed > before.levels_completed;
      // On a boundary the settled board can already belong to the next level.
      // Use only the same pre-transition witness as the native completion check.
      const frameIndex = complete ? observeCompletedPattern(layout, first, frames)?.resolutionCompletion.frameIndex : null;
      const rows = complete ? frameIndex == null ? undefined : frames[frameIndex] : second;
      const result = rows ? returnAssessment(proposal.local, choice, first, rows) : 'refuted';
      let resolutionObservation: CrossingReturn | undefined;
      if (rows && result !== 'refuted' && (complete ? result === 'advanced'
        : before.state === after.state && before.level_epoch === after.level_epoch && after.state === 'NOT_FINISHED')) {
        const prior = painted(first, layout, cell), visible = painted(rows, layout, cell);
        const control = result === 'selection' && pattern ? crossedPrefixMeasureControls(rows, layout)
          ?.find(item => item.key === controller.key && item.color === controller.color)?.point : undefined;
        if (prior !== undefined && visible !== undefined) {
          const facts: CrossingReturn = {
            schema: 'sic.crossing-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
            kind: result, axis: controller.axis, cell, ink: controller.color, target: layout.reference.values[cell[1]]![cell[0]]!,
            ...(interaction ? { peerInk: interaction.peer.color } : {}), ...(control ? { control } : {}),
            prior, visible, changed: !equal(crossedPrefixSlot(first, layout, cell), crossedPrefixSlot(rows, layout, cell)),
            matches: matchingSquares(layout, rows), total: layout.shape[0] * layout.shape[1],
            ...(frameIndex != null ? { completion: { frameIndex, level: before.level_epoch } } : {}),
          };
          resolutionObservation = readCrossingReturn(facts, facts.beforeRef, facts.afterRef);
        }
      }
      const measured = resolutionObservation ? { resolutionObservation } : {};
      if (complete) return { matched: true, seal_prefix: true, reason: 'official_boundary', ...measured,
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      return { matched: result === 'selection' ? null : result === 'advanced', ...measured,
        seal_prefix: result !== 'advanced' || index + 1 === proposal.actions.length, reason: `prefix_${result}`,
        observed: describeCrossingReturn(proposal.local, choice, first, second, result) };
    },
    record(before, after, issued, first, second, proposal, index, frames) {
      const local = index > 0 ? state ?? proposal.local : proposal.local;
      const choice = proposal.route?.[index] ?? proposal.choice, { controller } = choice;
      if (after.levels_completed > before.levels_completed) {
        if (local.pairs?.length) acquired = { axes: local.axisCommands, pairs: local.pairs, layout: local.layout,
          boundary: { scope: sourceScope(after), epoch: after.level_epoch, completed: after.levels_completed,
            evidence: [before.observation_ref, after.observation_ref] } };
        return { events: [], ...observeCompletedPattern(local.layout, first, frames ?? []) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const result = returnAssessment(local, choice, first, second), progress = { ...local.progress }, commands = { ...local.commands };
      const axisCommands: [string[], string[]] = [[...local.axisCommands[0]], [...local.axisCommands[1]]];
      let pairs = local.pairs ?? [];
      if (result === 'advanced') {
        const slot = progress[controller.key]!;
        progress[controller.key] = slot + 1;
        commands[`${controller.key}:${slot}`] = issued.action_ref;
        if (!axisCommands[controller.axis].includes(issued.action_ref)) axisCommands[controller.axis].push(issued.action_ref);
        const interaction = choice.interaction;
        const conclusion = settleDelay(proposal.delays?.[index] ?? undefined, local.trail, crossQuestion(local, choice),
          proposal.route_refs, before, after, index, issued, String(painted(second, local.layout, choice.cell)));
        if (interaction && conclusion?.unique) {
          const pair: CrossingPair = { commands: controller.axis === 0 ? [issued.action_ref, interaction.input] : [interaction.input, issued.action_ref],
            owner: conclusion.unique === 'incoming' ? controller.axis : interaction.peer.axis,
            proof: after.observation_ref, origins: [...new Set([...conclusion.supports, before.observation_ref])] };
          if (!pairs.some(known => known.owner === pair.owner && equal(known.commands, pair.commands))) pairs = [...pairs, pair];
        }
      }
      const trail = noteStep(local.trail, before, after, choice.action, issued,
        choice.selecting ? 'selection' : choice.crossing ? 'intervention' : 'preparation',
        result === 'advanced' && !choice.crossing ? crossingChange(controller, choice.cell, local.layout, first, second) : undefined);
      state = { ...local, trail, commands, axisCommands, progress, selected: controller.key, stopped: result === 'refuted',
        crossed: local.crossed || result === 'advanced' && choice.crossing,
        tried: [...local.tried, key([controller.key, local.progress[controller.key], choice.interaction?.input ?? null, issued])],
        evidence: [...local.evidence.slice(-4), after.observation_ref], pairs };
      return { events: [], ...(result === 'advanced' ? observeCrossingEffect(local.layout, choice, second, frames ?? []) : undefined) };
    },
    state: () => ({ state, acquired }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      acquired = structuredClone((value.acquired as Acquired | undefined) ?? null);
    },
  };
}

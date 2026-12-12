import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { observedCommandLabel } from './public-command-label.ts';
import { sicNeedId } from './need-identity.ts';
import { periodicProfileExplanation, capturePeriodicProfileReturn, samePeriodicProfileLayout } from './periodic-profile-explanation.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';

export const periodicProfileAlignmentId = 'sic_verify_periodic_profile_alignment';
export const periodicProfileStrategies = {
  measure_collective_shift: 'Measure how the collective control shifts the visible profiles',
  select_profile_for_residual: 'Select the profile that can supply the remaining contribution',
  align_profile_sums: 'Apply a verified shift to match the target sums',
} as const;

type Gauge = { x: number; base: number; height: number; box: NativeBox };
type Layout = { selectors: NativeBox[]; buttons: [NativeBox, NativeBox]; colors: number[]; gauges: Gauge[]; top: number; bottom: number };
type Sample = { profiles: number[][]; selected: number; totals: number[] };
type Directions = Record<string, number>;
type Witness = { epoch: number; gauges: number; directions: Directions; refs: string[]; directionRefs?: Record<string, string> };
type Local = { epoch: number; layout: Layout; gain: number[] | null; refs: string[]; stopped: boolean; gainRef?: string; leftReverseRef?: string };
type Step = { action: NativeCommand; shifts: number[] | null; selected: number; box: NativeBox;
  strategy: keyof typeof periodicProfileStrategies; routeLength?: number;
  followUp?: { command: string; totals: number[]; usesLeftControl: boolean; action: NativeCommand; shifts: number[]; selected: number }[] };
type Proposal = NativeProposal & { local: Local; current: Sample; step: Step; needId: string };

const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const size = ([l, t, r, b]: NativeBox) => [r - l + 1, b - t + 1] as const;
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const inside = ([x, y]: NativePoint, [l, t, r, b]: NativeBox) => l <= x && x <= r && t <= y && y <= b;
const at = (rows: NativeRows, [x, y]: NativePoint) => rows[y]?.[x];
const mod = (n: number, p: number) => ((n % p) + p) % p;
const click = ([x, y]: NativePoint): NativeCommand => ({ action_ref: 'ACTION6', data: { x, y } });
const directions = /^ACTION[34]$/;
const satisfied = (layout: Layout, totals: number[]) => layout.gauges.every((gauge, i) => totals[i] === gauge.height);

function gaugeTargets(rows: NativeRows, top: number, background: number): Gauge[] {
  return geometricComponents(rows.slice(top)).flatMap(part => {
    const [l, y, r, end] = part.bbox, width = r - l + 1;
    if (y !== end || !part.rectangular || width < 5 || width > 9 || width % 2 === 0 || l < 2 || r + 2 >= rows[0]!.length) return [];
    const base = y + top, x = (l + r) / 2;
    const levels = rows.slice(top, base + 1).flatMap((row, i) => {
      const ink = row[l - 2]!;
      return ink !== background && [l - 1, r + 1, r + 2].every(col => row[col] === ink) ? [i + top] : [];
    });
    if (levels.length !== 1 || levels[0] === top) return [];
    const target = levels[0]!;
    return [{ x, base, height: base - target, box: [l - 2, target, r + 2, base] as NativeBox }];
  });
}

function periodicProfile(values: (number | null)[]): number[] | null {
  for (let period = 2; period <= Math.floor(values.length / 3); period++) {
    const entries = Array<number | null>(period).fill(null);
    if (values.every((value, i) => {
      if (value === null) return true;
      const position = i % period;
      if (entries[position] !== null && value !== entries[position]) return false;
      entries[position] = value;
      return true;
    }) && entries.every(value => value !== null) && new Set(entries).size > 1) return entries as number[];
  }
  return null;
}

function readSample(rows: NativeRows, layout: Layout): Sample | null {
  const { selectors, colors, gauges, top, bottom } = layout;
  if (!selectors.every((box, i) => at(rows, center(box)) === colors[i])) return null;
  const background = rows[0]![0];
  const selected = selectors.flatMap(([l, t, r, b], i) => {
    const ink = rows[t - 1]?.[l - 1];
    return ink !== background && [rows[t - 1]?.[r + 1], rows[b + 1]?.[l - 1], rows[b + 1]?.[r + 1]].every(value => value === ink) ? [i] : [];
  });
  if (selected.length !== 1) return null;
  const band = rows.slice(top, bottom), summary = new Set(colors);
  const profiles = colors.map(color => periodicProfile(rows[0]!.map((_, x) =>
    gauges.some(gauge => gauge.x === x) ? null : band.filter(row => row[x] === color).length)));
  if (profiles.some(profile => !profile)) return null;
  const totals = gauges.map(({ x, base }) => rows.slice(bottom + 1, base).filter(row => summary.has(row[x]!)).length);
  if (!gauges.every(({ x }, i) => profiles.reduce((sum, profile) => sum + profile![x % profile!.length]!, 0) === totals[i])) return null;
  return { profiles: profiles as number[][], selected: selected[0]!, totals };
}

function measure(rows: NativeRows): { layout: Layout; sample: Sample } | null {
  const head = geometricComponents(rows.slice(0, Math.floor(rows.length / 8)));
  const units = head.filter(part => {
    const [w, h] = size(part.bbox);
    return part.rectangular && h >= 2 && w === h + 1 && part.bbox[1] > 0;
  });
  if (units.length < 2 || units.length > 4 || new Set(units.map(part => part.color)).size !== units.length
    || !units.every(part => part.bbox[1] === units[0]!.bbox[1] && equal(size(part.bbox), size(units[0]!.bbox)))) return null;
  units.sort((a, b) => a.bbox[0] - b.bbox[0]);
  const [w, h] = size(units[0]!.bbox);
  const buttons = head.filter(part => {
    const [width, height] = size(part.bbox);
    return part.bbox[0] > units.at(-1)!.bbox[2] && width >= w * 2 && width <= w * 3
      && height === h + 3 && part.bbox[1] === units[0]!.bbox[1] - 1;
  }).sort((a, b) => a.bbox[0] - b.bbox[0]);
  if (buttons.length !== 2 || buttons[0]!.color !== buttons[1]!.color) return null;
  const top = buttons[0]!.bbox[3] + 2;
  const bottom = rows.findIndex((row, y) => y > rows.length / 2 && y < rows.length * 0.8
    && row[0] !== rows[0]![0] && row.every(value => value === row[0]));
  if (bottom < 0) return null;
  const gauges = gaugeTargets(rows, bottom + 1, rows[bottom + 1]![0]!);
  if (!gauges.length || gauges.length > 4 || !gauges.every(gauge => gauge.base === gauges[0]!.base)) return null;
  const layout: Layout = { selectors: units.map(part => part.bbox), buttons: [buttons[0]!.bbox, buttons[1]!.bbox],
    colors: units.map(part => part.color), gauges, top, bottom };
  const sample = readSample(rows, layout);
  return sample ? { layout, sample } : null;
}

/** An empty gauge has a narrower foot than a filled gauge. Re-discovering the
 * full layout can therefore omit a previously measured gauge. Verify its
 * retained target marks and foot on the returned raster, then read all sums. */
function sampleOnRetainedLayout(rows: NativeRows, layout: Layout): Sample | null {
  const found = measure(rows);
  if (found && samePeriodicProfileLayout(found.layout, layout)) return found.sample;
  const head = geometricComponents(rows.slice(0, Math.floor(rows.length / 8)));
  if (!layout.selectors.every((box, i) => head.some(part => part.rectangular && part.color === layout.colors[i] && equal(part.bbox, box)))) return null;
  const controls = layout.buttons.map(box => head.find(part => equal(part.bbox, box)));
  if (!controls[0] || !controls[1] || controls[0].color !== controls[1].color || layout.top !== layout.buttons[0][3] + 2) return null;
  const background = rows[0]![0];
  const divider = rows.findIndex((row, y) => y > rows.length / 2 && y < rows.length * 0.8
    && row[0] !== background && row.every(value => value === row[0]));
  if (divider !== layout.bottom) return null;
  const gaugeBackground = rows[layout.bottom + 1]?.[0];
  if (gaugeBackground === undefined) return null;
  for (const gauge of layout.gauges) {
    const [left, top, right, base] = gauge.box;
    if (base !== gauge.base || gauge.x !== (left + right) / 2 || base - top !== gauge.height) return null;
    const levels = rows.slice(layout.bottom + 1, base + 1).flatMap((row, i) => {
      const ink = row[left];
      return ink !== undefined && ink !== gaugeBackground && [left + 1, right - 1, right].every(x => row[x] === ink)
        ? [i + layout.bottom + 1] : [];
    });
    const foot = rows[base]?.[gauge.x];
    if (levels.length !== 1 || levels[0] !== top || foot === undefined || foot === gaugeBackground
      || [gauge.x - 1, gauge.x + 1].some(x => rows[base]?.[x] !== foot)) return null;
  }
  return readSample(rows, layout);
}

function measuredShifts(before: Sample, after: Sample): number[] | null {
  const shifts = before.profiles.map((old, i) => {
    const next = after.profiles[i];
    if (!next || old.length !== next.length) return null;
    const delta = next.findIndex((_, j) => next.every((value, x) => value === old[mod(x - j, old.length)]));
    if (delta < 0) return null;
    return delta > old.length / 2 ? delta - old.length : delta;
  });
  return shifts.every(shift => shift !== null) ? shifts as number[] : null;
}

function measuredSelectedShift(layout: Layout, sample: Sample, nextRows: NativeRows) {
  const next = readSample(nextRows, layout);
  if (!next || next.selected !== sample.selected) return null;
  const shifts = measuredShifts(sample, next);
  const delta = shifts?.[sample.selected];
  if (!shifts || (delta !== -1 && delta !== 1)
    || shifts.some((shift, i) => i !== sample.selected && shift !== 0)) return null;
  return { next, delta };
}

function hasProfileControls(observation: NativeObservation): boolean {
  const commands = observation.available_action_refs;
  return commands.includes('ACTION3') && commands.includes('ACTION4')
    && commands.includes('ACTION6') && !commands.includes('ACTION1');
}

/** Describe a public measurement already used to learn the selected direction. */
export function observeMeasuredProfileDirection(before: NativeObservation, command: NativeCommand,
  rows: NativeRows, returned: NativeRows, frames: readonly NativeRows[], after?: NativeObservation) {
  if (!directions.test(command.action_ref) || !hasProfileControls(before)
    || rows.length !== returned.length || rows[0]?.length !== returned[0]?.length) return undefined;
  const measured = measure(rows);
  if (!measured) return undefined;
  const { layout, sample } = measured;
  const shift = measuredSelectedShift(layout, sample, returned);
  if (!shift || !equal(gaugeTargets(returned, layout.bottom + 1, returned[layout.bottom + 1]![0]!), layout.gauges)) return undefined;
  const pattern = sample.selected + 1;
  const motion = sample.profiles[sample.selected]!.length === 2
    ? `Pattern ${pattern} matches a one-column shift. Either direction gives the same visible pattern at this repeat length.`
    : `Pattern ${pattern} matches a one-column shift ${shift.delta > 0 ? 'right' : 'left'}.`;
  const from = gaugeReadings(layout, sample.totals), to = gaugeReadings(layout, shift.next.totals);
  const gauges = layout.gauges.length === 1 ? 'The gauge' : 'From left to right, the gauges';
  const readings = from === to ? `${gauges} stayed at ${from} pixels.`
    : `${gauges} changed from ${from} to ${to} pixels.`;
  const resolutionAnimation = observedTrackedRegions(frames, returned, [
    { label: 'Band of repeating patterns', box: [0, layout.top, returned[0]!.length - 1, layout.bottom - 1] },
    ...layout.gauges.map(({ box: [left, , right, bottom] }) =>
      ({ label: 'Gauge and marked target', box: [left, layout.bottom + 1, right, bottom] as NativeBox })),
  ]);
  const measuredShift = after && before.level_epoch === after.level_epoch && before.state === after.state
    && before.levels_completed === after.levels_completed ? { resolutionObservation: {
      schema: 'sic.profile-direction-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
      command: command.action_ref, profile: capturePeriodicProfileReturn({ before, after, layout, previous: sample,
        returned: shift.next, expectedShifts: null, expectedSelected: sample.selected, frameIndex: null,
        reverseWasKnown: false, reverseTestedHere: false, routeNeedsReverse: false }),
    } } : {};
  return { ...measuredShift, reviewEvidence: `${motion} It stayed selected. The other measured patterns stayed the same. ${readings}`,
    ...(resolutionAnimation ? { resolutionAnimation } : {}) };
}

function totalsAfter(layout: Layout, sample: Sample, shifts: number[]): number[] {
  return layout.gauges.map(({ x }) => sample.profiles.reduce((sum, profile, i) => sum + profile[mod(x - shifts[i]!, profile.length)]!, 0));
}

function gaugeReadings(layout: Layout, totals: number[]): string {
  return layout.gauges.map((gauge, i) => ({ x: gauge.x, reading: totals[i]! > gauge.height
    ? `${totals[i]} (target ${gauge.height})` : `${totals[i]} of ${gauge.height}` }))
    .sort((first, second) => first.x - second.x).map(({ reading }) => reading).join(', ');
}

function profileCommand(layout: Layout, step: Step) {
  if (step.strategy === 'select_profile_for_residual') return `select pattern ${step.selected + 1} from the left`;
  if (step.action.action_ref === 'ACTION6') return `click the ${equal(step.box, layout.buttons[0]) ? 'left' : 'right'} shared button`;
  return `press ${observedCommandLabel(step.action.action_ref) ?? 'the measured control'}`;
}

function gaugeFocus(layout: Layout, step: Step) {
  const control = step.strategy === 'select_profile_for_residual' || step.action.action_ref !== 'ACTION6' ? 'Pattern selector' : 'Shared control';
  const gauges = [...layout.gauges].sort((left, right) => left.x - right.x);
  return [{ label: control, box: step.box }, ...gauges.map((gauge, index) => ({
    label: `Gauge ${index + 1}`,
    box: [gauge.box[0], layout.bottom + 1, gauge.box[2], gauge.base] as NativeBox,
  }))];
}

function shiftDescription(delta: number) {
  return delta === 0 ? 'stayed in place'
    : `shifted ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'column' : 'columns'} ${delta > 0 ? 'right' : 'left'}`;
}

const shiftList = new Intl.ListFormat('en', { type: 'conjunction' });

function sharedShiftDescription(shifts: readonly number[]) {
  const first = shifts[0]!;
  if (shifts.every(delta => delta === first)) return `Each pattern ${shiftDescription(first)}.`;
  const direction = Math.sign(first);
  if (direction && shifts.every(delta => Math.sign(delta) === direction)) {
    const distances = shiftList.format(shifts.map(delta => String(Math.abs(delta))));
    return `The patterns shifted ${distances} columns ${direction > 0 ? 'right' : 'left'}, in the order of their selectors.`;
  }
  return shifts.map((delta, index) => `Pattern ${index + 1} ${shiftDescription(delta)}.`).join(' ');
}

const usesLeftControl = (layout: Layout, step: Step) => step.strategy === 'align_profile_sums'
  && step.action.action_ref === 'ACTION6' && equal(step.box, layout.buttons[0]);

function explainStep(state: Local, current: Sample, step: Step, inputs: Directions, evidence: readonly string[]) {
  const { layout, gain } = state;
  const readings = `The gauges read ${gaugeReadings(layout, current.totals)} pixels from left to right.`;
  const alternatives = gain && step.routeLength ? compareFirstMoves(layout, current, step, gain, inputs, step.routeLength) : [];
  const difference = (values: number[]) => layout.gauges.reduce((sum, gauge, i) => sum + Math.abs(values[i]! - gauge.height), 0);
  const forecastTotals = step.shifts ? totalsAfter(layout, current, step.shifts) : null;
  const choice = periodicProfileExplanation({ strategy: step.strategy, input: step.action.action_ref, selected: step.selected,
    layout, control: step.action,
    previousSelected: current.selected, shifts: step.shifts, gain, profiles: current.profiles, totals: current.totals,
    targets: layout.gauges.map(gauge => gauge.height), predicted: forecastTotals, beforeGap: difference(current.totals),
    afterGap: forecastTotals ? difference(forecastTotals) : null, routeLength: step.routeLength, left: usesLeftControl(layout, step),
    reverseConfirmed: !!state.leftReverseRef, conditionalReverse: !state.leftReverseRef && !!(usesLeftControl(layout, step) || step.followUp?.some(move => move.usesLeftControl)),
    directions: inputs, followUp: step.followUp ?? [], alternatives: alternatives.map(({ option, predicted, routeLength, exhausted, equalLength }) =>
      ({ action: option.action, predicted, routeLength, exhausted, equalLength })) }, evidence);
  if (!step.shifts) return {
    choice,
    why: `${readings} Directional controls already move the selected pattern. The two matching buttons could move several patterns together. SIC tests the right one first to measure its effect.`,
    expected: 'Measure the shift of each pattern and check that the same pattern stays selected.',
  };
  const usesUnverifiedReverse = usesLeftControl(layout, step) && !state.leftReverseRef;
  const routeDependsOnReverse = !state.leftReverseRef && (usesUnverifiedReverse || step.followUp?.some(move => move.usesLeftControl));
  const route = routeDependsOnReverse ? (step.routeLength === 1
    ? 'If the left control reverses the measured shifts, this move would bring every gauge to its target.'
    : `The shortest route the model found takes ${step.routeLength} commands if the left control reverses the measured shifts.`)
    : step.routeLength === 1 ? 'This measured move reaches every target.'
      : `The shortest route found with the measured controls takes ${step.routeLength} commands.`;
  const reason = step.strategy === 'select_profile_for_residual'
    ? `Select pattern ${step.selected + 1} from the left so the following moves can shift it.`
    : step.action.action_ref === 'ACTION6' ? equal(step.box, layout.buttons[0])
      ? state.leftReverseRef ? `Reuse the observed response to the left button. ${sharedShiftDescription(step.shifts)}`
        : `An observed click on the right control shifted the patterns. ${sharedShiftDescription(gain ?? step.shifts.map(delta => -delta))} SIC tests whether the matching control on the left reverses those shifts.`
      : `Reuse the observed response to the right button. ${sharedShiftDescription(step.shifts)}`
      : `Reuse ${observedCommandLabel(step.action.action_ref) ?? 'the measured direction'} to shift pattern ${step.selected + 1} from the left.`;
  const predicted = totalsAfter(layout, current, step.shifts);
  const forecast = gaugeReadings(layout, predicted);
  const beforeGap = difference(current.totals), afterGap = difference(predicted);
  const temporaryDetour = afterGap > beforeGap
    ? ` The total gap to the marks grows from ${beforeGap} to ${afterGap} pixels on this step.` : '';
  const followUp = step.followUp ?? [];
  const next = followUp[0];
  const commands = followUp.map(item => item.command);
  const remaining = commands.length > 1 && commands.every(command => command === next?.command)
    ? `${next!.command} ${commands.length === 2 ? 'twice' : `${commands.length} times`}` : commands.join(' → ');
  const routeDetail = next && (temporaryDetour || step.strategy === 'select_profile_for_residual')
    ? followUp.length <= 4
      ? ` Then ${remaining}. The gauges should reach ${gaugeReadings(layout, followUp.at(-1)!.totals)} pixels.`
      : ` The next command is to ${next.command}, which is projected to bring the gauges to ${gaugeReadings(layout, next.totals)} pixels.`
    : '';
  const tieReason = alternatives.some(move => move.equalLength)
    ? ' Search order breaks the tie with another shortest route.' : '';
  return { choice, why: `${readings} ${reason} ${route}${tieReason}${temporaryDetour}${routeDetail}`,
    expected: step.strategy === 'select_profile_for_residual' ? 'The selection should change while all gauge readings stay the same.'
      : usesUnverifiedReverse ? `If the shifts reverse, the gauges should read ${forecast} pixels, from left to right.`
        : `After this move the gauges should read ${forecast} pixels, from left to right.`,
    alternatives: alternatives.map(({ option, reason }) =>
      ({ id: profileCommand(layout, option), applicability: 'applicable', result: 'lower_priority', reason })) };
}

function profileMoves(layout: Layout, gain: number[], inputs: Directions, selected: number) {
  const box = layout.selectors[selected]!;
  const steps: (Step & { shifts: number[] })[] = Object.entries(inputs).map(([action_ref, delta]) => ({
    action: { action_ref, data: {} }, shifts: gain.map((_, i) => i === selected ? delta : 0),
    selected, box, strategy: 'align_profile_sums',
  }));
  for (const [i, selector] of layout.selectors.entries()) if (i !== selected) {
    steps.push({ action: click(center(selector)), shifts: gain.map(() => 0), selected: i, box: selector, strategy: 'select_profile_for_residual' });
  }
  for (const [i, button] of layout.buttons.entries()) {
    steps.push({ action: click(center(button)), shifts: gain.map(value => i === 0 ? -value : value), selected, box: button, strategy: 'align_profile_sums' });
  }
  return steps;
}

function findRoute(layout: Layout, sample: Sample, gain: number[], inputs: Directions, remaining: number,
  limit: number, firstMove?: ReturnType<typeof profileMoves>[number]) {
  const queue: { offsets: number[]; selected: number; depth: number; first: Step | null;
    previous: number; incoming?: Step }[] = [
    { offsets: gain.map(() => 0), selected: sample.selected, depth: 0, first: null, previous: -1 },
  ];
  const seen = new Set<string>();
  for (let head = 0; head < queue.length; head++) {
    if (head === limit) return { step: null, exhausted: false };
    const current = queue[head]!;
    if (current.first && satisfied(layout, totalsAfter(layout, sample, current.offsets))) {
      const followUp: NonNullable<Step['followUp']> = [];
      if (!firstMove) for (let parent = head; queue[parent]!.depth > 1; parent = queue[parent]!.previous) {
        const { incoming, offsets } = queue[parent]!;
        followUp.push({ command: profileCommand(layout, incoming!), action: incoming!.action, shifts: incoming!.shifts!, selected: incoming!.selected,
          totals: totalsAfter(layout, sample, offsets),
          usesLeftControl: usesLeftControl(layout, incoming!) });
      }
      const step = { ...current.first, routeLength: current.depth, ...(followUp.length ? { followUp: followUp.reverse() } : {}) };
      return { step, exhausted: false };
    }
    if (current.depth >= remaining) continue;
    const steps = firstMove && current.depth === 0 ? [firstMove] : profileMoves(layout, gain, inputs, current.selected);
    for (const step of steps) {
      const offsets = current.offsets.map((value, i) => mod(value + step.shifts[i]!, sample.profiles[i]!.length));
      const key = JSON.stringify([offsets, step.selected]);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ offsets, selected: step.selected, depth: current.depth + 1, first: current.first ?? step, previous: head, incoming: step });
    }
  }
  return { step: null, exhausted: true };
}

function chooseStep(layout: Layout, sample: Sample, gain: number[] | null, inputs: Directions, remaining: number): Step | null {
  if (!gain) return { action: click(center(layout.buttons[1])), shifts: null, selected: sample.selected, box: layout.buttons[1], strategy: 'measure_collective_shift' };
  return findRoute(layout, sample, gain, inputs, remaining, 4096).step;
}

function compareFirstMoves(layout: Layout, sample: Sample, chosen: Step, gain: number[], inputs: Directions, depth: number) {
  return profileMoves(layout, gain, inputs, sample.selected).filter(option => !equal(option.action, chosen.action)).map(option => {
    const search = findRoute(layout, sample, gain, inputs, depth, 512, option);
    const immediate = gaugeReadings(layout, totalsAfter(layout, sample, option.shifts));
    const count = (moves: number) => `${moves} ${moves === 1 ? 'command' : 'commands'}`;
    const equalLength = search.step?.routeLength === depth;
    const reason = search.step ? `This first move also leads to a route that meets all targets in ${count(search.step.routeLength)}.`
      : search.exhausted ? `This first move cannot meet all targets within ${count(depth)} under the measured shifts.`
        : `The search reached its limit before establishing whether this first move can meet all targets within ${count(depth)}.`;
    return { option, equalLength, predicted: totalsAfter(layout, sample, option.shifts), routeLength: search.step?.routeLength,
      exhausted: search.exhausted, reason: `The first readings would be ${immediate} pixels, from left to right. ${reason}` };
  });
}

function shiftReturn(proposal: Proposal, next: Sample | null): number[] | null {
  const { current, step } = proposal;
  if (!next || next.selected !== step.selected) return null;
  const shifts = measuredShifts(current, next);
  const supported = step.shifts ? equal(shifts, step.shifts.map((delta, i) => {
    const period = current.profiles[i]!.length, phase = mod(delta, period);
    return phase > period / 2 ? phase - period : phase;
  })) : shifts?.some(shift => shift !== 0);
  return supported ? shifts : null;
}

export function createSicPeriodicProfileAlignment(): NativeFamily<Proposal> {
  let known: Directions = {}, witness: Witness | null = null, local: Local | null = null;
  let refs: string[] = [];
  let directionRefs: Record<string, string> = {};
  return {
    id: periodicProfileAlignmentId,
    observePublicOutcome(before, after, action, first, second, frames = []) {
      if (!hasProfileControls(before)
        || (!directions.test(action.action_ref) && (action.action_ref !== 'ACTION6' || (action.data.y ?? Infinity) > 6))) return;
      const measured = measure(first);
      if (!measured) return;
      const { layout, sample } = measured, won = after.levels_completed > before.levels_completed;
      if (won && action.action_ref === 'ACTION6' && layout.buttons.some(box => inside([action.data.x!, action.data.y!], box))) {
        for (const frame of frames) {
          const closing = readSample(frame, layout);
          if (!closing || !satisfied(layout, closing.totals) || !measuredShifts(sample, closing)?.some(shift => shift !== 0)) continue;
          witness = { epoch: after.level_epoch, gauges: layout.gauges.length,
            directions: { ...known }, refs: [...refs, before.observation_ref, after.observation_ref], directionRefs: { ...directionRefs } };
          break;
        }
        return;
      }
      if (before.level_epoch !== after.level_epoch || !directions.test(action.action_ref)) return;
      const shift = measuredSelectedShift(layout, sample, second);
      if (shift) {
        known = { ...known, [action.action_ref]: shift.delta };
        refs = [...refs.slice(-3), after.observation_ref];
        directionRefs = { ...directionRefs, [action.action_ref]: after.observation_ref };
      }
    },
    async propose(observation, rows, _inputs, remaining) {
      if (remaining < 1 || witness?.epoch !== observation.level_epoch || witness.gauges < 2
        || !observation.available_action_refs.includes('ACTION6')) return null;
      const inputs = Object.fromEntries(Object.entries(witness.directions).filter(([action]) => observation.available_action_refs.includes(action)));
      if (new Set(Object.values(inputs)).size < 2) return null;
      const prior = local?.epoch === observation.level_epoch ? local : null;
      if (prior?.stopped) return null;
      const measured = prior ? null : measure(rows), layout = prior?.layout ?? measured?.layout;
      if (!layout) return null;
      const current = measured?.sample ?? readSample(rows, layout);
      if (!current) return null;
      const state: Local = prior ?? { epoch: observation.level_epoch, layout, gain: null, refs: witness.refs, stopped: false };
      const step = chooseStep(layout, current, state.gain, inputs, remaining);
      if (!step) return null;
      const label = usesLeftControl(layout, step) && !state.leftReverseRef ? 'Test whether the left control reverses the measured shift'
        : periodicProfileStrategies[step.strategy];
      const ref = observation.observation_ref, parent = 'G_official_completion';
      const evidence: [string, ...string[]] = [ref, ...state.refs.filter(value => value !== ref)];
      const point = center(step.box);
      const binding = step.action.action_ref === 'ACTION6' ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : null;
      if (step.action.action_ref === 'ACTION6' && !binding) return null;
      const goal = { kind: 'align_periodic_profile_sums', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['profiles', 'shared_shift', 'target_gauges'], parentObjective: parent,
        satisfactionContract: 'compare_each_sum_with_its_target_and_verify_official_progress' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = periodicProfileAlignmentId + ':' + need.id;
      const actions = [step.action];
      const source = !step.shifts ? witness.directionRefs?.[Object.keys(inputs)[0]!]
        : step.action.action_ref === 'ACTION6' ? (equal(step.box, layout.buttons[0]) ? state.leftReverseRef : undefined) ?? state.gainRef
        : witness.directionRefs?.[step.action.action_ref];
      const explanation = explainStep(state, current, step, inputs, [...new Set([...(source ? [source] : []), ...evidence])]);
      return { status: 'proposed', kind: periodicProfileAlignmentId, local: state, step, current, needId: need.id, actions,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action: step.action, expected_after: null,
          resolutionExplanation: source ? { ...explanation, primaryEvidence: source, evidence: [...new Set([source, ...evidence])] } : explanation,
          ...(binding ? { point_binding: binding } : {}) }],
        sicSituationCard: { strategy: step.strategy, mode: state.gain ? 'solving' : 'exploration',
          need: 'Make all measured sums meet their targets', situation: label, evidence, agenda: [], control: step.box,
          gauges: layout.gauges.map(gauge => gauge.box), profiles: layout.selectors },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy: step.strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'profile_controls_bound' : 'profile_context_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { layout } = proposal.local;
      const sample = readSample(second, layout), shifts = shiftReturn(proposal, sample), matched = !!shifts;
      let observed: string | undefined;
      if (sample && shifts) {
        const readings = `Gauge heights are now ${gaugeReadings(layout, sample.totals)} pixels, from left to right.`;
        if (proposal.step.strategy === 'select_profile_for_residual') {
          observed = `Pattern ${sample.selected + 1} is selected. The gauge readings stayed the same.`;
        } else if (proposal.step.action.action_ref === 'ACTION6') {
          observed = shifts.map((delta, index) => `Pattern ${index + 1} ${shiftDescription(delta)}.`).join(' ') + ' ' + readings;
        } else observed = `Pattern ${sample.selected + 1} ${shiftDescription(shifts[sample.selected]!)}. ${readings}`;
      }
      return { matched, seal_prefix: true, ...(observed ? { observed } : {}),
        reason: matched ? 'relative_profile_shift_verified' : 'profile_prediction_contradicted' };
    },
    record(before, after, _action, _first, second, proposal, _index, frames = []) {
      const state = proposal.local;
      const compatibleSample = (rows: NativeRows) => {
        if (!rows.length || !Array.isArray(rows[0]) || !rows[0].length
          || rows.some(row => !Array.isArray(row) || row.length !== rows[0]!.length || row.some(value => !Number.isSafeInteger(value)))) return null;
        try {
          return sampleOnRetainedLayout(rows, state.layout);
        } catch { return null; }
      };
      const returnedExplanation = (returned: Sample | null, frameIndex: number | null) => capturePeriodicProfileReturn({ before, after,
        layout: state.layout, previous: proposal.current, returned, expectedShifts: proposal.step.shifts,
        expectedSelected: proposal.step.selected, frameIndex, reverseWasKnown: !!state.leftReverseRef,
        reverseTestedHere: usesLeftControl(state.layout, proposal.step),
        routeNeedsReverse: !!(usesLeftControl(state.layout, proposal.step) || proposal.step.followUp?.some(step => step.usesLeftControl)) });
      if (after.levels_completed > before.levels_completed) {
        const { layout } = state;
        const publicFrames = new Set(publicCompletionFrames(before, after, second, frames));
        const measuredClosing = frames.map((frame, frameIndex) => ({ frameIndex, sample: publicFrames.has(frame) ? compatibleSample(frame) : null }))
          .find(({ sample }) => sample && satisfied(layout, sample.totals) && shiftReturn(proposal, sample));
        const resolutionObservation = returnedExplanation(measuredClosing?.sample ?? null, measuredClosing?.frameIndex ?? null);
        const closing = frames.findIndex(frame => {
          const sample = readSample(frame, state.layout);
          return sample !== null && satisfied(state.layout, sample.totals) && shiftReturn(proposal, sample) !== null;
        });
        if (closing >= 0 && witness?.epoch === before.level_epoch) {
          witness = { ...witness, epoch: after.level_epoch, gauges: state.layout.gauges.length,
            refs: [...state.refs.slice(-4), before.observation_ref, after.observation_ref] };
        }
        if (closing >= 0) {
          const focus = gaugeFocus(layout, proposal.step);
          const bounds = encloseReturnRegions(focus[0]!.box, focus.slice(1).map(region => region.box));
          const image = observedCompletionFrame(frames, bounds, frame => frame === frames[closing]);
          if (image) {
            const shifts = shiftReturn(proposal, readSample(frames[closing]!, layout));
            const motion = shifts && proposal.step.action.action_ref === 'ACTION6' ? `${sharedShiftDescription(shifts)} ` : '';
            return { events: [], resolutionCompletion: { ...image, focus }, resolutionObservation,
              reviewEvidence: `${motion}The winning animation shows every gauge reaching its marked height. From left to right, the readings are ${gaugeReadings(layout, layout.gauges.map(gauge => gauge.height))} pixels.` };
          }
        }
        return { events: [], resolutionObservation };
      }
      if (before.level_epoch !== after.level_epoch) return { events: [] };
      const shifts = shiftReturn(proposal, readSample(second, state.layout));
      const confirmedLeft = shifts && proposal.step.strategy === 'align_profile_sums'
        && proposal.step.action.action_ref === 'ACTION6' && equal(proposal.step.box, state.layout.buttons[0]);
      local = { ...state, gain: state.gain ?? shifts, stopped: !shifts, refs: [...state.refs.slice(-4), after.observation_ref],
        ...(!state.gain && shifts ? { gainRef: after.observation_ref } : {}),
        ...(confirmedLeft ? { leftReverseRef: after.observation_ref } : {}) };
      const resolutionAnimation = shifts && observedTrackedRegions(frames, second, gaugeFocus(state.layout, proposal.step));
      return { events: [], resolutionObservation: returnedExplanation(compatibleSample(second), null),
        ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ known, refs, witness, local, directionRefs }),
    restore(value: NativeRecord) {
      known = structuredClone((value.known as Directions | undefined) ?? {});
      refs = structuredClone((value.refs as string[] | undefined) ?? []);
      directionRefs = structuredClone((value.directionRefs as Record<string, string> | undefined) ?? {});
      witness = structuredClone((value.witness as Witness | undefined) ?? null);
      local = structuredClone((value.local as Local | undefined) ?? null);
    },
  };
}

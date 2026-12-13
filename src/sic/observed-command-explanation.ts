import { colorName } from './contact-discoveries.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import { addressedCommandLabel, boardPixelLocation } from './public-command-label.ts';
import { describeDisplacement, measureComponentTranslations } from './observed-translation.ts';
import { observedTrackedRegions } from './completion-evidence.ts';

type CommandChoiceTarget = {
  marker: boolean;
  repeated: boolean;
  markerDistanceToCenter?: number;
  shape?: { color: number; area: number };
};

function questionForInput(key: string, label: string, target?: CommandChoiceTarget, palette: readonly string[] = []) {
  const click = /^ACTION6:(\d+),(\d+)$/.exec(key);
  if (click) {
    const location = boardPixelLocation(Number(click[1]), Number(click[2]));
    const subject = target?.shape ? `the ${colorName(target.shape.color, palette)} ${target.marker ? 'mark' : 'shape'} at ${location}`
      : `the position at ${location}`;
    return {
      goal: `A click on ${subject} tests whether that spot responds on its own or affects another part of the board.`,
      question: `What responds when SIC clicks ${subject}?`,
      expected: 'Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.',
    };
  }
  if (/^ACTION[1-4]$/.test(key)) return {
    goal: `SIC is checking which visible shape, if any, ${label} can move in this arrangement.`,
    question: `Does ${label} move a visible shape in this arrangement?`,
    expected: 'Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands.',
  };
  return {
    goal: `The effect of ${label} is still open on this board. SIC checks for a response to this input.`,
    question: `How does the board respond to ${label} in this arrangement?`,
    expected: 'Watch for a visible response, including one that appears briefly and disappears. Also check whether the available commands change.',
  };
}

export function explainInputChoice(choice: ObservedCommandChoice, depth: number,
  change: { readonly action: string; readonly evidence: string } | null | undefined,
  candidates: ReadonlyMap<string, CommandChoiceTarget> | undefined, palette: readonly string[],
  test?: ReturnType<typeof questionForInput>) {
  const probe = addressedCommandLabel(choice.probe);
  const alternate = choice.alternative && addressedCommandLabel(choice.alternative);
  if (!probe || (choice.alternative && !alternate)) return undefined;
  const distance = depth === 1 ? 'one known step' : `${depth} known steps`;
  const target = depth === 0 ? candidates?.get(choice.probe) : undefined;
  const peer = depth === 0 && choice.alternative ? candidates?.get(choice.alternative) : undefined;
  const purpose = test ?? questionForInput(choice.probe, probe, target, palette);
  const location = depth ? `The closest known board with a pending test of ${probe} is ${distance} away.`
    : purpose.goal;
  const tied = choice.witnessedReturns === 0 ? `This comparison has no recorded tests of ${probe} or ${alternate}.`
    : `This comparison has counted the same number of tests for ${probe} and ${alternate} (${choice.witnessedReturns} each).`;
  const markerFirst = (candidate?: CommandChoiceTarget) => target?.markerDistanceToCenter !== undefined
    && candidate?.markerDistanceToCenter !== undefined && target.markerDistanceToCenter < candidate.markerDistanceToCenter;
  const visibleOrder = markerFirst(peer) ? 'The test order tries the mark closer to the center of the visible board first.'
    : target?.shape && peer?.shape && !target.repeated && !peer.repeated
    && !target.marker && !peer.marker && target.shape.area > peer.shape.area
    ? `The test order puts the larger visible shape first (${target.shape.area} versus ${peer.shape.area} pixels).`
    : `The test order breaks the tie by putting ${probe} first.`;
  const prior = change && addressedCommandLabel(change.action);
  const testBoundary = choice.discrimination && 'boundary' in choice.discrimination;
  const comparison = testBoundary ? `${probe} tests whether the mark between two separate regions can connect them.`
    : choice.criterion === 'only' ? `${probe} is the only remaining input in this comparison at that distance.`
    : choice.criterion === 'deferred' && prior ? `${prior} changed the board. ${alternate} might undo that change, so SIC tests ${probe} first.`
    : choice.criterion === 'fewer_returns' ? `This comparison has counted fewer tests of ${probe} than ${alternate} (${choice.witnessedReturns} vs ${choice.alternativeReturns}).`
    : `${tied} ${visibleOrder}`;
  const alternatives = choice.nearestAlternatives.flatMap(candidate => {
    const name = addressedCommandLabel(candidate.action);
    if (!name) return [];
    const reason = candidate.deferred ? (prior ? `This direction could undo the change observed after ${prior}.`
      : 'SIC deferred this command in the current arrangement.')
      : candidate.returns > choice.witnessedReturns ? `${candidate.returns} recorded ${candidate.returns === 1 ? 'test' : 'tests'} in this comparison. SIC tests ${probe} first because it has ${choice.witnessedReturns}.`
        : depth === 0 && markerFirst(candidates?.get(candidate.action)) ? 'This mark has the same number of tests and is farther from the center of the board.'
        : `This comparison has counted the same number of tests for this input and ${probe}. This input comes later in the test order.`;
    return [{ id: name, applicability: 'applicable', result: 'lower_priority', reason }];
  });
  const further = choice.otherInputs > alternatives.length
    ? depth ? ` There are ${choice.otherInputs} other inputs to test after the same number of known steps.`
      : ` There are ${choice.otherInputs} other inputs to test on this board.`
    : '';
  return {
    purpose: depth ? `Return to a known board to test ${probe}` : `Test ${probe} on this board`,
    why: `${location} ${comparison}${further}`,
    expected: depth ? `Check that this command leads back toward the observed arrangement where SIC can test ${probe}.` : purpose.expected,
    ...(depth ? { plannedTest: { question: purpose.question, setupCommands: depth - 1, testPending: true as const } } : { mode: 'measurement' }),
    ...(choice.criterion === 'deferred' && change ? { evidence: [change.evidence] } : {}),
    ...(alternatives.length ? { alternatives } : {}),
  };
}

/** Report distinguishable movements of matched shapes and keep shared shifts descriptive. */
export function observeInputMovement(before: NativeRows, after: NativeRows, frames: readonly NativeRows[], palette: readonly string[]) {
  const width = before[0]?.length;
  if (!width || before.length !== after.length || width !== after[0]?.length) return;
  const area = before.length * width;
  const matches = measureComponentTranslations(before, after, part => part.area >= 4 && part.area * 4 < area);
  if (!matches.length) return;
  const shifts = new Map<string, typeof matches>();
  for (const match of matches) {
    const key = match.displacement.join(',');
    const group = shifts.get(key) ?? [];
    group.push(match);
    shifts.set(key, group);
  }
  if (matches.length > 1 && shifts.size === 1) {
    const focus = matches.slice(0, 2).flatMap(({ from, to }, index) => [
      { label: `Matched shape ${index + 1} before the command`, box: from.bbox },
      { label: `Matched shape ${index + 1} in the return`, box: to.bbox },
    ]);
    const animation = observedTrackedRegions(frames, after, focus);
    return {
      reviewEvidence: `SIC matched ${matches.length} shapes that all shifted ${describeDisplacement(matches[0]!.displacement)}. Which shape responds directly to the command remains open in this return.`,
      ...(animation ? { resolutionAnimation: animation } : {}),
    };
  }
  const common = [...shifts.values()].find(group => group.length >= 2 && group.length === matches.length - 1);
  if (matches.length > 1 && !common) {
    const examples = [...shifts.values()].slice(0, 2).map(group => group[0]!);
    const descriptions = examples.map(({ from, displacement }) =>
      `The ${colorName(from.color, palette)} shape at ${boardPixelLocation(from.bbox[0], from.bbox[1])} has a match ${describeDisplacement(displacement)} from that position.`);
    const focus = examples.flatMap(({ from, to }, index) => [
      { label: `Matched shape ${index + 1} before the command`, box: from.bbox },
      { label: `Matched shape ${index + 1} in the return`, box: to.bbox },
    ]);
    const animation = observedTrackedRegions(frames, after, focus);
    return {
      reviewEvidence: `SIC matched ${matches.length} shapes with ${shifts.size} different shifts. ${descriptions.join(' ')} Which shape responds directly to the command remains open.`,
      ...(animation ? { resolutionAnimation: animation } : {}),
    };
  }
  const movement = common ? matches.find(match => !common.includes(match))! : matches[0]!;
  const color = colorName(movement.from.color, palette);
  const focus = [
    { label: 'Shape before the command', box: movement.from.bbox },
    { label: 'Matching shape in the return', box: movement.to.bbox },
  ];
  if (common) focus.push(
    { label: 'Reference shape before the command', box: common[0]!.from.bbox },
    { label: 'Reference shape in the return', box: common[0]!.to.bbox },
  );
  const animation = observedTrackedRegions(frames, after, focus);
  const change = `A matching ${color} shape appears ${describeDisplacement(movement.displacement)} from its previous position.`;
  const shift = common ? ` ${common.length} other matched shapes share a shift of ${describeDisplacement(common[0]!.displacement)}.` : '';
  const inference = common ? ' Which shape responds directly to the command remains open.'
    : ' Whether this command directly controls the shape remains open.';
  return { reviewEvidence: change + shift + inference, ...(animation ? { resolutionAnimation: animation } : {}) };
}

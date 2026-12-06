import { colorName } from './contact-discoveries.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import { addressedCommandLabel } from './public-command-label.ts';

type CommandChoiceTarget = {
  marker: boolean;
  repeated: boolean;
  shape?: { color: number; area: number };
};

export function explainInputChoice(choice: ObservedCommandChoice, depth: number,
  change: { readonly action: string; readonly evidence: string } | null | undefined,
  candidates: ReadonlyMap<string, CommandChoiceTarget> | undefined, palette: readonly string[]) {
  const probe = addressedCommandLabel(choice.probe);
  const alternate = choice.alternative && addressedCommandLabel(choice.alternative);
  if (!probe || (choice.alternative && !alternate)) return undefined;
  const distance = depth === 1 ? 'one known step' : `${depth} known steps`;
  const target = depth === 0 ? candidates?.get(choice.probe) : undefined;
  const peer = depth === 0 && choice.alternative ? candidates?.get(choice.alternative) : undefined;
  const location = depth ? `The closest board with an untried input is ${distance} away.`
    : target?.shape ? `SIC has yet to record a click on this ${colorName(target.shape.color, palette)} ${target.marker ? 'mark' : 'shape'} on the current board.`
      : `SIC has yet to record a test of ${probe} on this board.`;
  const tied = choice.witnessedReturns === 0 ? `SIC has recorded no tests of ${probe} or ${alternate} in the boards it checked.`
    : `SIC has recorded the same number of tests for ${probe} and ${alternate} (${choice.witnessedReturns} each).`;
  const visibleOrder = target?.shape && peer?.shape && !target.repeated && !peer.repeated
    && !target.marker && !peer.marker && target.shape.area > peer.shape.area
    ? `The test order puts the larger visible shape first (${target.shape.area} versus ${peer.shape.area} pixels).`
    : `The test order breaks the tie by putting ${probe} first.`;
  const prior = change && addressedCommandLabel(change.action);
  const comparison = choice.criterion === 'only' ? `${probe} is the only untried command at that distance.`
    : choice.criterion === 'deferred' && prior ? `${prior} changed the board. ${alternate} would reverse that direction, so SIC tests ${probe} first.`
    : choice.criterion === 'fewer_returns' ? `SIC has recorded fewer tests of ${probe} than ${alternate} across explored boards (${choice.witnessedReturns} vs ${choice.alternativeReturns}).`
    : `${tied} ${visibleOrder}`;
  const alternatives = choice.nearestAlternatives.flatMap(candidate => {
    const name = addressedCommandLabel(candidate.action);
    if (!name) return [];
    const reason = candidate.deferred ? (prior ? `This direction could undo the change observed after ${prior}.`
      : 'SIC deferred this command in the current arrangement.')
      : candidate.returns > choice.witnessedReturns ? `${candidate.returns} recorded ${candidate.returns === 1 ? 'test' : 'tests'} across explored boards. SIC tests ${probe} first because it has ${choice.witnessedReturns}.`
        : `SIC has recorded the same number of tests for this input and ${probe}. This input comes later in the test order.`;
    return [{ id: name, applicability: 'applicable', result: 'lower_priority', reason }];
  });
  const further = choice.otherInputs > alternatives.length
    ? depth ? ` There are ${choice.otherInputs} other inputs to test after the same number of known steps.`
      : ` There are ${choice.otherInputs} other inputs to test on this board.`
    : '';
  return {
    purpose: depth ? `Return to a known board to test ${probe}` : `Test ${probe} on this board`,
    why: `${location} ${comparison}${further}`,
    expected: depth ? 'Check that this command reaches the previously observed arrangement before continuing to the test.'
      : target?.shape ? 'Look for a change at the clicked shape or elsewhere in the returned images, or a change in the available commands.'
        : 'Look for a change in the returned images or in the available commands.',
    ...(depth ? {} : { mode: 'measurement' }),
    ...(choice.criterion === 'deferred' && change ? { evidence: [change.evidence] } : {}),
    ...(alternatives.length ? { alternatives } : {}),
  };
}

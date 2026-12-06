import { colorName } from './contact-discoveries.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import { addressedCommandLabel, boardPixelLocation } from './public-command-label.ts';

type CommandChoiceTarget = {
  marker: boolean;
  repeated: boolean;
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
  candidates: ReadonlyMap<string, CommandChoiceTarget> | undefined, palette: readonly string[]) {
  const probe = addressedCommandLabel(choice.probe);
  const alternate = choice.alternative && addressedCommandLabel(choice.alternative);
  if (!probe || (choice.alternative && !alternate)) return undefined;
  const distance = depth === 1 ? 'one known step' : `${depth} known steps`;
  const target = depth === 0 ? candidates?.get(choice.probe) : undefined;
  const peer = depth === 0 && choice.alternative ? candidates?.get(choice.alternative) : undefined;
  const purpose = questionForInput(choice.probe, probe, target, palette);
  const location = depth ? `The closest previously observed arrangement where ${probe} remains untested is ${distance} away.`
    : purpose.goal;
  const tied = choice.witnessedReturns === 0 ? `SIC has recorded no tests of ${probe} or ${alternate} in the boards it checked.`
    : `SIC has recorded the same number of tests for ${probe} and ${alternate} (${choice.witnessedReturns} each).`;
  const visibleOrder = target?.shape && peer?.shape && !target.repeated && !peer.repeated
    && !target.marker && !peer.marker && target.shape.area > peer.shape.area
    ? `The test order puts the larger visible shape first (${target.shape.area} versus ${peer.shape.area} pixels).`
    : `The test order breaks the tie by putting ${probe} first.`;
  const prior = change && addressedCommandLabel(change.action);
  const comparison = choice.criterion === 'only' ? `${probe} is the only untried command at that distance.`
    : choice.criterion === 'deferred' && prior ? `${prior} changed the board. ${alternate} might undo that change, so SIC tests ${probe} first.`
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
    expected: depth ? `Check that this command leads back toward the observed arrangement where SIC can test ${probe}.` : purpose.expected,
    ...(depth ? { plannedTest: { question: purpose.question, setupCommands: depth - 1, testPending: true as const } } : { mode: 'measurement' }),
    ...(choice.criterion === 'deferred' && change ? { evidence: [change.evidence] } : {}),
    ...(alternatives.length ? { alternatives } : {}),
  };
}

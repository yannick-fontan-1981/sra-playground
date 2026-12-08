import type { NativeBoardFocus, NativeObservation, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { describeMeasuredPatch, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { groupsOf, resolveRole } from './exchange-roles.ts';
import { cellMatches } from './calibrate-spatial-controls.ts';
import { poseRole } from './occupancy-programs.ts';
import { observedTrackedRegions } from './completion-evidence.ts';
import type { Experiment, Outcome } from './preparation-experiments.ts';
import { addressedCommandLabel } from './public-command-label.ts';

const position = ([x, y]: readonly [number, number]) => `row ${y / 2 + 1}, column ${x / 2 + 1}`;

export function explainPreparedControl(experiment: Pick<Experiment, 'b' | 'retained' | 'transport'>, observation: NativeObservation) {
  const command = addressedCommandLabel(experiment.b) ?? 'this input';
  const retained = experiment.retained;
  if (retained) {
    const { entry, index } = retained;
    const comparison = addressedCommandLabel(entry.b.cmd) ?? 'the comparison input';
    const preparation = addressedCommandLabel(entry.a.cmd) ?? 'the preparation input';
    if (index === 0) return {
      purpose: 'Test how a previously inactive input responds after preparation',
      why: `The starting board stayed the same after ${command}. ${preparation} changed the arrangement. SIC repeats the input to test whether the preparation affects its response.`,
      expected: 'Compare the return with the unchanged baseline. Look for a change that could be tested again after restoring the starting arrangement.',
      mode: 'measurement',
    };
    if (index <= entry.undo.length) return {
      purpose: 'Restore the starting arrangement and check whether the new change survives',
      why: `${command} is step ${index} of ${entry.undo.length} on the measured return route. SIC uses it to restore the earlier arrangement after ${comparison} changed the prepared board.`,
      expected: index === entry.undo.length ? 'Check whether the starting arrangement returns with the added change still in place.'
        : 'Check the next board on the return route. The added change will be checked at the end of the route.',
      mode: 'measurement',
    };
    return {
      purpose: 'Test what the retained change lets SIC do',
      why: `The added change survived the return to the starting arrangement. ${command} previously left the starting board unchanged. Repeating it here tests whether the retained change affects the response.`,
      expected: 'Compare the visible response with the earlier unchanged board.',
      mode: 'measurement',
    };
  }

  const transport = experiment.transport;
  if (!transport) return undefined;
  const { plan, index } = transport;
  const comparison = addressedCommandLabel(plan.b) ?? 'the comparison input';
  const groups = groupsOf(observation);
  const focus: NativeBoardFocus[] = [];
  const source = resolveRole(groups, plan.roles[0]);
  const receiver = resolveRole(groups, plan.roles[1]);
  if (source) focus.push({ label: 'Piece moved by the earlier command', box: source.bbox });
  if (receiver) focus.push({ label: 'Other piece being tested', box: receiver.bbox });
  const visual = focus.length ? { boardFocus: focus, retainDecisionBoard: true } : {};
  const hint = plan.reason === 'calibrated_recipient' ? 'An earlier return route preserved a change on this kind of piece.'
    : plan.reason === 'driver_at_recipient' ? 'The measured preparation brought the first piece close to the other piece.'
      : 'The other piece lies in the area changed by the preparation.';
  const last = 2 + plan.inverse.length;
  if (index === 0) return {
    purpose: 'Set up a comparison of which piece responds to the command',
    why: `${hint} SIC chooses ${command} to reproduce that preparation before comparing the effect of ${comparison}.`,
    expected: 'Check whether the pieces return to the arrangement measured after the earlier preparation.',
    ...visual,
  };
  if (index === 1) return {
    purpose: 'Test which piece responds in the prepared arrangement',
    why: (transport.observedAt === observation.observation_ref ? 'The last return matches the measured preparation. ' : '')
      + `On the starting board, ${comparison} moved the piece at ${position(plan.initial[0])} to ${position(plan.bare[0])}. ${hint} SIC uses the same input here to see whether the preparation changes which piece responds.`,
    expected: 'Compare the two tracked pieces with their earlier positions before restoring the starting arrangement.',
    mode: 'measurement', ...visual,
  };
  if (index < last) return {
    purpose: 'Check whether the change survives the return route',
    why: `${command} is step ${index - 1} of ${plan.inverse.length} on the measured route back. The test checks whether the first piece returns while the other keeps its new position.`,
    expected: index === last - 1
      ? `Check whether the first piece is back at ${position(plan.placed[0])} and the other piece remains at ${position(plan.placed[1])}.`
      : 'Check the pieces on the return route. The last return step will test the full arrangement.',
    mode: 'measurement', ...visual,
  };
  return {
    purpose: 'Check which piece responds after the return',
    why: `The two positions matched the prediction after the return. ${command} has an earlier measured effect on the first piece and gives SIC a way to test control in this arrangement.`,
    expected: `Check whether the first piece reaches ${position(plan.afterUse[0])} while the other stays at ${position(plan.afterUse[1])}.`,
    mode: 'measurement', ...visual,
  };
}

const retainedReturns: Readonly<Record<string, NonNullable<NativeRecordResult['resolutionFinding']>>> = {
  retained_forecast_created: { verdict: 'undecided', observed: 'SIC could project how the new change would look on the starting board. The return route will test whether the change survives.' },
  retained_no_separable_edit: { verdict: 'undecided', observed: 'The return leaves open which change can be separated from the preparation. SIC has no retained effect to test by restoring the board.' },
  retained_returning: { verdict: 'undecided', observed: 'The return route has another step before SIC can check whether the added change survived.' },
  retained_landing_verified: { verdict: 'supported', observed: 'The restored board matches the prediction with the added change still in place. SIC can now test what the change does.' },
  retained_landing_refuted: { verdict: 'refuted', observed: 'The board at the end of the return route differs from the predicted arrangement with the added change.' },
  retained_use_dormant: { verdict: 'refuted', observed: 'The board stayed unchanged after the follow-up input.' },
  retained_use_exact: { verdict: 'supported', observed: 'The follow-up input produced the projected visible change.' },
  retained_use_changed: { verdict: 'undecided', observed: 'The follow-up input changed the board. The role of the retained change remains open.' },
};

function measuredChange(before: NativeRows, after: NativeRows) {
  if (!before[0]?.length || before.length !== after.length || !before.every((row, y) => row.length === after[y]?.length)) return '';
  const change = measureChangedRegions(before, after);
  return describeMeasuredPatch(previewChangedRegions(before, after, change)) ?? 'The settled board stayed the same.';
}

export function reviewPreparedControl(outcome: Pick<Outcome, 'result' | 'retained' | 'transport'>,
  boards?: { before: NativeRows; after: NativeRows }): NativeRecordResult['resolutionFinding'] {
  const withChange = (observed: string) => [boards && measuredChange(boards.before, boards.after), observed].filter(Boolean).join(' ');
  if (outcome.retained) {
    const result = retainedReturns[outcome.result];
    return result && { ...result, observed: withChange(result.observed) };
  }
  const transport = outcome.transport;
  if (!transport || transport.won) return undefined;
  const { observed, matched, imageMatched, stage, plan } = transport;
  const positions = observed ? `The first piece is at ${position(observed[0])}, and the other is at ${position(observed[1])}.`
    : 'The return leaves the positions of both tracked pieces unconfirmed.';
  const verdict = matched === true ? 'supported' : matched === false && observed ? 'refuted' : 'undecided';
  let check: string;
  if (matched === true) {
    check = imageMatched === false
      ? 'The positions match the prediction. The surrounding picture differs from the projected board.'
      : 'The positions match the prediction.';
  } else if (verdict === 'refuted') {
    const expected = stage === 'use' ? plan.afterUse : plan.placed;
    const projection = `SIC expected the first piece at ${position(expected[0])} and the other at ${position(expected[1])}.`;
    const conclusion = stage === 'use' ? 'This return rules out the predicted response in this arrangement.'
      : 'This return rules out the planned way back. Which piece would respond after restoring the starting arrangement remains open.';
    check = `${projection} ${conclusion}`;
  } else if (outcome.result.endsWith('_refuted')) {
    check = 'The arrangement needed for the comparison remains unconfirmed, so SIC stops this trial. Which piece would respond remains open.';
  } else {
    check = stage === 'setup' ? 'The board reached the earlier preparation. The comparison input is still pending.'
      : 'The final comparison still depends on restoring the starting arrangement.';
  }
  return { verdict, observed: withChange(`${positions} ${check}`) };
}

export function showPreparedControlReturn(transport: Outcome['transport'], observation: NativeObservation,
  settled: NativeRows, frames: readonly NativeRows[] | undefined): NativeRecordResult['resolutionAnimation'] {
  if (!frames?.length || !transport?.observed || transport.won) return undefined;
  const groups = groupsOf(observation);
  const { plan, observed, matched, stage } = transport;
  const expected = stage === 'use' ? plan.afterUse : plan.placed;
  const focus: NativeBoardFocus[] = [];
  for (const [index, role] of plan.roles.entries()) {
    const piece = resolveRole(groups, role), [x, y] = observed[index]!;
    if (!piece || piece.position[0] !== x || piece.position[1] !== y) return undefined;
    const label = index === 0 ? 'First piece' : 'Other piece';
    focus.push({ label: `${label} in the return`, box: piece.bbox });
    const [u, v] = expected[index]!;
    if (matched === false && (x !== u || y !== v)) {
      focus.push({ label: `${label}’s expected center`, box: [Math.floor(u / 2), Math.floor(v / 2),
        Math.ceil(u / 2), Math.ceil(v / 2)] });
    }
  }
  return observedTrackedRegions(frames, settled, focus);
}

export function showMechanismComparison(mechanism: Outcome['mechanism'], observation: NativeObservation,
  settled: NativeRows, frames: readonly NativeRows[] | undefined): NativeRecordResult['resolutionAnimation'] {
  if (!mechanism?.premise || mechanism.won || !frames?.length) return undefined;
  const { actual, stage, trial: { plan, index } } = mechanism;
  const step = plan.steps[index]!;
  const checks = [
    { name: 'Controlled piece', role: plan.p, actual: actual.actor, expected: step.to },
    ...((stage === 'write' || stage === 'move')
      ? [{ name: 'Mechanism part', role: plan.c, actual: actual.site, expected: step.placed }] : []),
  ];
  const differs = (check: typeof checks[number]) => check.actual?.some((value, index) => value !== check.expected[index]);
  if (mechanism.matched && !checks.some(differs)) return undefined;
  const focus: NativeBoardFocus[] = [];
  for (const check of checks) {
    if (!check.actual) return undefined;
    const [x, y] = check.actual;
    const pieces = observation.entities.filter(entity => {
      const [left, top, right, bottom] = entity.bbox;
      return left + right === x && top + bottom === y && poseRole(entity) === check.role;
    });
    if (pieces.length !== 1) return undefined;
    focus.push({ label: `${check.name} in the return`, box: pieces[0]!.bbox });
    if (mechanism.matched ? differs(check) : !cellMatches(check.actual, check.expected, plan.pitch)) {
      const [u, v] = check.expected;
      focus.push({ label: `${mechanism.matched ? 'Projected center' : 'Projected position'} of the ${check.name.toLowerCase()}`,
        box: [Math.floor(u / 2), Math.floor(v / 2), Math.ceil(u / 2), Math.ceil(v / 2)] });
    }
  }
  return observedTrackedRegions(frames, settled, focus);
}

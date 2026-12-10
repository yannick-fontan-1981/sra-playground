import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { pairedPassageChoice, pairedPassageReturnClause, type PairedPassageChoiceFacts, type PassageReturnFacts } from '../src/sic/choice-paired-passage-rationale.ts';
import { gaugeChoice, gaugeChoiceRationale, type GaugeChoiceFacts } from '../src/sic/choice-gauge-rationale.ts';
import { cuePreparationChoice, type CueChoiceFacts } from '../src/sic/choice-cue-rationale.ts';

const now = 'series5:epoch:6:revision:124:frame:00000124';
const earlier = 'series5:epoch:6:revision:123:frame:00000123';
const evidence = [now, earlier];
const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
function text(choice: ChoiceRationale | undefined) {
  assert.ok(choice);
  const captured = captureChoiceRationale(choice, { observationRef: now, sequence: 123, level: 6, stepIndex: 0 });
  assert.ok(captured, 'Why and Check must both use the existing typed grammar and captured source refs');
  assert.deepEqual(captured.evidence, evidence);
  assert.ok(choice.expected, 'the dedicated producer must supply its own Check');
  return { why: renderSentence(choice.clause, palette), check: renderSentence(choice.expected, palette), facts: choice.facts };
}
const passage = (): PairedPassageChoiceFacts => ({ kind: 'exit', confirmedPair: false, neutral: true,
  completeCoverage: true, switching: false, remainingVisits: 0, routeLength: 3, switchDistances: [], rejected: [],
  route: [{ point: [43, 47] }, { point: [47, 47] }, { point: [51, 47] }], pairs: [], markings: { traversed: ['a', 'b'] },
  actor: { point: [43, 43], color: 0, side: 2 }, goal: { box: [50, 46, 53, 49], point: [51, 47], color: 11, area: 12 } });

test('PORT: zero remaining visits selects the exit, independent of coverage search mode', () => {
  for (const completeCoverage of [true, false]) {
    const actual = text(pairedPassageChoice({ ...passage(), completeCoverage }, evidence));
    assert.match(actual.why, /confirmed.*required visits.*shortest route.*3 moves.*exit/i);
    assert.doesNotMatch(actual.why, /remaining (?:visit|passage)|unverified visit/);
    assert.match(actual.check, /moving square at pixel \(44, 44\).*pixel \(44, 48\)/);
  }
});

test('PORT: the next crossing and the complete coverage route keep separate distances and identities', () => {
  const from = { box: [22, 14, 25, 17] as const, point: [23, 15] as const, color: 14, area: 12 };
  const to = { box: [38, 14, 41, 17] as const, point: [39, 15] as const, color: 14, area: 12 };
  const crossing = { from, to, pair: { key: '23,15/39,15', frames: [from, to] } };
  const facts = { ...passage(), kind: 'approach' as const, remainingVisits: 2, routeLength: 18,
    route: [{ point: [19, 15] as const }, { point: [43, 15] as const, crossing }] };
  const actual = text(pairedPassageChoice(facts, evidence));
  assert.match(actual.why, /next crossing at pixel \(24, 16\).*2 moves/);
  assert.match(actual.why, /opening at pixel \(24, 16\).*opening at pixel \(40, 16\).*internal pattern/);
  assert.match(actual.why, /complete plan.*18 moves.*remaining visits.*exit/);
  assert.match(actual.why, /matching appearance suggests a connection between.*opening/);
  assert.match(actual.why, /pattern.*appears on.*passage indicators|pattern.*appears on.*indicators of the passage/);
  assert.doesNotMatch(actual.why, /to Cover|visits\. Reach/);
  const crossed = text(pairedPassageChoice({ ...facts, kind: 'cross', route: [{ point: [43, 15], crossing }], confirmedPair: true }, evidence));
  assert.match(crossed.check, /beyond the opening at pixel \(40, 16\)/);
  assert.match(crossed.check, /indicators.*remain unchanged/);
  assert.doesNotMatch(crossed.why, /tests? that transfer/);
});

test('PORT: terminal Check separates animated occupancy from official advancement', () => {
  const facts = { ...passage(), route: [{ point: [51,47] as const }], routeLength: 1 };
  const actual = text(pairedPassageChoice(facts, evidence));
  assert.match(actual.check, /occupies.*marked exit at pixel \(52, 48\) during the animation/);
  assert.match(actual.check, /Check whether the game advances the level/);
  assert.doesNotMatch(actual.check, /final position|Distinguish|reached/);
});

test('PORT: a winning animation is not a settled physical arrival', () => {
  const facts: PassageReturnFacts = { schema: 'sic.paired-passage-return.v1', beforeRef: now, afterRef: earlier,
    start: [47,47], landing: [51,47], actorInk: 0, exit: [51,47], crossing: null, stableBoard: false,
    landed: null, indicatorsConfirmed: null, indicatorsChanged: null, pairingChanged: null, newPair: null,
    completedLevel: 6, animationArrivalFrame: null };
  const unverified = renderSentence(pairedPassageReturnClause(facts), palette);
  assert.match(unverified, /Completed level 6.*did not confirm.*final position/);
  assert.doesNotMatch(unverified, /reached|occupies/);
  const animation = renderSentence(pairedPassageReturnClause({ ...facts, animationArrivalFrame: 2 }), palette);
  assert.match(animation, /Frame 3 showed.*occupies.*exit.*Completed level 6.*final position/);
  assert.ok(isReasoningClause(pairedPassageReturnClause(facts)));
});

test('S5I5: the positive increment is bounded by the target on the last press', () => {
  const facts = { axis: 0 as const, color: 14, goal: [52,10] as const, button: [45,21] as const, origin: [28,9,32,11] as const,
    beforeLength: 23, targetLength: 24, expectedLength: 24, old: { delta: 3, evidence: earlier }, untested: 1, alternatives: [{ delta: 3, evidence: earlier }] };
  const actual = text(gaugeChoice(facts, evidence));
  assert.match(actual.why, /control at pixel \(46, 22\).*gauge at pixel \(29, 10\).*3 pixels.*needs 1 pixel.*mark at pixel \(53, 11\)/);
  assert.match(actual.check, /from 23 pixels to 24 pixels/);
  assert.doesNotMatch(actual.check, /26 pixels/);
  const moved = text(gaugeChoice({ ...facts, button: [24,44], axis: 1, color: 11, old: undefined, untested: 2, expectedLength: null }, evidence));
  assert.match(moved.why, /control at pixel \(25, 45\).*lowest control/);
  assert.match(moved.why, /2 untested controls/);
});

const coupled = (): GaugeChoiceFacts => ({ kind: 'clearance', before: { boxes: [[22,24,35,26],[10,18,14,20]], markers: [[34,25],[13,19]] },
  expected: { boxes: [[22,24,32,26],[10,18,14,20]], markers: [[31,25],[13,19]] },
  move: { body: 0, delta: -1 }, route: [], remaining: 22, retained: true, blocked: [], selectedBody: 0,
  selectedControl: [51,57], colors: [14,11], markerInk: 0, target: { at: [37,25], body: 0 },
  markerDependency: { before: [13,19], after: [13,19], target: [22,37], without: [13,19],
    requiredShift: [9,18], suppliedShift: [0,0], omission: 'overlap', blockedAfter: 1, conditional: false } });

test('S5I5: clearing a different marker route does not confuse it with the marker being retracted', () => {
  const actual = text(gaugeChoiceRationale(coupled(), evidence));
  assert.match(actual.why, /control at pixel \(52, 58\).*shorten.*bar at pixel \(23, 25\)/);
  assert.match(actual.why, /mark at pixel \(14, 20\).*pixel \(23, 38\)/);
  assert.match(actual.why, /overlap.*block.*after 1 press if SIC does not issue/);
  assert.match(actual.check, /mark at pixel \(35, 26\).*pixel \(32, 26\)/);
  assert.match(actual.check, /mark at pixel \(14, 20\).*stays in place/);
  assert.doesNotMatch(actual.why, /obstruction of the obstacle|horizontal.*-\d/);
});

test('S5I5: release and restoration keep different causal purposes', () => {
  const release = text(gaugeChoiceRationale({ ...coupled(), reopensTarget: true, markerDependency: undefined }, evidence));
  const restore = text(gaugeChoiceRationale({ ...coupled(), restoresTarget: true, markerDependency: undefined, move: { body: 0, delta: 1 } }, evidence));
  assert.match(release.why, /release.*alignment.*temporarily.*clearance.*other assembly/);
  assert.match(restore.why, /restore.*alignment.*after.*clearance/);
  assert.notEqual(release.why, restore.why);
});

test('S5I5: a shared control lengthens all actual receivers and an unmeasured turn has two predictions', () => {
  const shared = text(gaugeChoiceRationale({ ...coupled(), receivers: [0,1], move: { body: 0, delta: 1 }, markerDependency: undefined }, evidence));
  assert.match(shared.why, /extend.*bar at pixel \(23, 25\).*bar at pixel \(11, 19\)/);
  assert.doesNotMatch(shared.why, /affects/);
  const turn: GaugeChoiceFacts = { ...coupled(), kind: 'turning', operation: 'turn', directionKnown: false,
    before: { parts: [{ box: [40,9,47,11], pivot: [40,10] }], markers: [[49,13]] },
    expected: { parts: [{ box: [39,3,41,10], pivot: [40,10] }], markers: [[43,1]] },
    opposite: { parts: [{ box: [39,10,41,17], pivot: [40,10] }], markers: [[37,19]] } };
  const actual = text(gaugeChoiceRationale(turn, evidence));
  assert.match(actual.why, /rotation.*bar at pixel \(41, 10\).*pixel \(41, 11\).*clockwise.*counterclockwise/);
  assert.match(actual.why, /direction of the rotation is unknown/);
  assert.match(actual.check, /pixel \(44, 2\).*or.*pixel \(38, 20\)/);
  assert.equal((actual.check.match(/Check whether/g) ?? []).length, 1, 'the alternative must be scoped by one question');
  assert.doesNotMatch(actual.check, /or Check|unchanged or/);
});

test('S5I5: an unknown turn with a fixed marker compares one bar under both hypotheses', () => {
  const facts: GaugeChoiceFacts = { ...coupled(), kind: 'turning', operation: 'turn', directionKnown: false,
    before: { parts: [{ box: [48,32,50,34], pivot: [49,33] }, { box: [52,32,53,34], pivot: [52,33] }], markers: [[19,7]] },
    expected: { parts: [{ box: [48,32,50,34], pivot: [49,33] }, { box: [48,29,50,30], pivot: [49,30] }], markers: [[19,7]] },
    opposite: { parts: [{ box: [48,32,50,34], pivot: [49,33] }, { box: [48,36,50,37], pivot: [49,36] }], markers: [[19,7]] } };
  const actual = text(gaugeChoiceRationale(facts, evidence));
  assert.match(actual.check, /bar at pixel \(53, 33\).*width of 3 pixels.*height of 2 pixels.*pixel \(49, 30\).*or.*bar at pixel \(53, 33\).*pixel \(49, 37\)/);
  assert.equal((actual.check.match(/Check whether/g) ?? []).length, 1);
  assert.doesNotMatch(actual.check, /mark.*moves|or Check/);
});

test('S5I5: compared alternatives and a reached target keep their distinct roles', () => {
  const facts: GaugeChoiceFacts = { ...coupled(), markerDependency: undefined,
    alternatives: [{ point: [1,1], kind: 'fits' }, { point: [2,1], kind: 'overlap' }, { point: [3,1], kind: 'outside_model' }],
    target: { at: [31,25] } };
  const actual = text(gaugeChoiceRationale(facts, evidence));
  assert.match(actual.why, /1 of 3 other controls.*clear move/);
  assert.match(actual.why, /1 other control.*overlap/);
  assert.match(actual.why, /1 other control.*outside.*measured limits/);
  assert.match(actual.check, /mark.*moves to the marked target at pixel \(32, 26\)/);
  const changed = text(gaugeChoiceRationale({ ...facts, target: [40,40], alternatives: [{ point: [1,1], kind: 'overlap' }] }, evidence));
  assert.doesNotMatch(changed.why, /clear move|measured limits/);
  assert.doesNotMatch(changed.check, /marked target/);
});

const cue = (): CueChoiceFacts => ({ variant: 'linked', kind: 'copy', work: 'launch', visible: true,
  remainingMarks: 2, requiredMarks: 3, learnedMotion: false, reaches: false, beforeDistance: null, afterDistance: null,
  pathLength: null, alternateLength: null, opened: 0, openingRefs: [], oldSize: 2, nextSize: null, size: 'small',
  selectedSample: [4,26,5,27], panelCell: [29,54,31,56], pattern: [1,4,7], route: {}, source: {}, nextUse: 'transfer',
  landmarks: { panel: [23,47,37,63], cell: [30,55], sample: [4,26], example: [0,22,9,31],
    piece: [17,39,18,40], projected: null, goal: [33,9,36,12], heading: 'ACTION1',
    inset: [17,33,20,36], barrier: [42,37,44,40], insetCore: [18,34,19,35], coreInk: 14, barrierInk: 14 } });

test('SC25: copying points from the small sample to the matching large panel square', () => {
  const actual = text(cuePreparationChoice(cue(), evidence));
  assert.match(actual.why, /uses the mark.*small example.*pixel \(5, 27\).*select.*square.*pixel \(31, 56\)/);
  assert.match(actual.why, /first among 2 unchanged squares/);
  assert.match(actual.why, /test.*opening.*passage.*pixel \(44, 39\)/);
  assert.match(actual.check, /appearance.*pixel \(31, 56\).*earlier selections remain unchanged/);
  assert.doesNotMatch(actual.why, /because check|barrier cleared|effect reached/);
  assert.doesNotMatch(actual.why, /position.*matches.*position/);
});

test('SC25: the last copied square launches a test whose animated flight and settled opening are checked separately', () => {
  const actual = text(cuePreparationChoice({ ...cue(), kind: 'apply', remainingMarks: 1,
    landmarks: { ...cue().landmarks, cell: [30,60], sample: [4,29] } }, evidence));
  assert.match(actual.why, /last square.*initial color.*click.*completes.*3 marks/);
  assert.match(actual.check, /effect reaches.*inset.*during the animation.*passage.*opens after the animation/);
  assert.doesNotMatch(actual.check, /earlier selections|stays in place|disappeared/);
});

test('SC25: resizing serves this route, without inventing a universal size restriction on transfer', () => {
  const small = text(cuePreparationChoice({ ...cue(), kind: 'select', work: 'resize', oldSize: 4, nextSize: 2 }, evidence));
  const large = text(cuePreparationChoice({ ...cue(), kind: 'select', work: 'resize', oldSize: 2, nextSize: 4 }, evidence));
  assert.match(small.why, /prepare the smaller footprint for the next route/);
  assert.match(large.why, /prepare the wider footprint for the next route/);
  assert.doesNotMatch(small.why, /transfer requires/);
  const transfer = text(cuePreparationChoice({ ...cue(), kind: 'apply', work: 'transfer', remainingMarks: 1, oldSize: 4, size: 'large' }, evidence));
  assert.match(transfer.check, /Identify.*new position.*receiving region/);
  assert.doesNotMatch(transfer.check, /smaller|reached|pixel \(19, 35\)/);
});

test('SC25: the alignment target, immediate landing and final exit are distinct landmarks', () => {
  const actual = text(cuePreparationChoice({ ...cue(), kind: 'aim', work: null, remainingMarks: 0, pathLength: 3,
    landmarks: { ...cue().landmarks, projected: [13,39,14,40], nextHeading: 'ACTION3',
      alignment: { box: [17,39,18,40], heading: 'ACTION1', moves: 3 }, candidateCount: 1 } }, evidence));
  assert.match(actual.why, /alignment.*pixel \(18, 40\).*3 moves/);
  assert.match(actual.why, /upward direction/);
  assert.match(actual.why, /unique target.*within the available moves/);
  assert.match(actual.check, /center.*pixel \(14, 40\).*leftward direction/);
  assert.doesNotMatch(actual.check, /game advances/);
});

test('SC25: an approach reserves the gauge increase for future contact', () => {
  const facts: CueChoiceFacts = { ...cue(), kind: 'recover', work: null, remainingMarks: 0, learnedMotion: true,
    landmarks: { ...cue().landmarks, projected: [17,37,18,38], nextHeading: 'ACTION1', recovery: [17,33,18,34], gauge: [62,0,63,63] } };
  const actual = text(cuePreparationChoice(facts, evidence));
  assert.match(actual.check, /center.*pixel \(18, 38\)/);
  assert.match(actual.check, /gauge at pixel \(63, 32\) increases after the contact with the piece at pixel \(18, 34\)/);
  assert.doesNotMatch(actual.check, /gauge.*increases\./);
});

test('SC25: a new movement is measured, and resizing checks the predicted heading', () => {
  const measurement = text(cuePreparationChoice({ ...cue(), variant: 'plain', kind: 'measure', work: null,
    landmarks: { ...cue().landmarks, projected: null } }, evidence));
  assert.match(measurement.check, /Measure the displacement.*Compare.*new position.*matching region/);
  const resize = text(cuePreparationChoice({ ...cue(), kind: 'apply', work: 'resize', remainingMarks: 1, nextSize: 2,
    landmarks: { ...cue().landmarks, nextHeading: 'ACTION1' } }, evidence));
  assert.match(resize.check, /width of 2 pixels.*height of 2 pixels.*upward direction/);
  assert.doesNotMatch(resize.check, /Compare the heading/);
});

test('all three certificates retain their pre-action facts despite later source mutation', () => {
  const p = passage(), g = coupled(), c = cue();
  const pc = pairedPassageChoice(p, evidence)!, gc = gaugeChoiceRationale(g, evidence)!, cc = cuePreparationChoice(c, evidence);
  p.remainingVisits = 99; g.selectedBody = 99; c.remainingMarks = 99;
  assert.equal(pc.facts.remainingVisits, 0); assert.equal(gc.facts.selectedBody, 0); assert.equal(cc.facts.remainingMarks, 2);
});

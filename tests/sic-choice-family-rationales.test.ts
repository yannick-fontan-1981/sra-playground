import assert from 'node:assert/strict';
import test from 'node:test';
import { columnChoiceRationale, controlComparisonRationale, feedbackChoiceRationale, labeledChoiceRationale,
  patternChoiceRationale, radialChoiceRationale, slotChoiceRationale, symbolChoiceRationale } from '../src/sic/choice-family-rationales.ts';
import { chooseLineDrop } from '../src/sic/column-alignment-plan.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const earlier = 'choice-test:epoch:1:revision:2:frame:abcdef01';
const current = 'choice-test:epoch:1:revision:4:frame:abcdef02';
const evidence = [current, earlier];
const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00'];
const captured = (choice: ChoiceRationale) => captureChoiceRationale(choice,
  { observationRef: current, sequence: 3, level: 1, stepIndex: 0 });
const sentence = (choice: ChoiceRationale | undefined) => {
  assert.ok(choice);
  const certificate = captured(choice);
  assert.ok(certificate);
  const actual = resolutionSentence(choice.clause, palette, certificate);
  assert.equal(actual, renderSentence(choice.clause, palette), 'The final Resolution Summary admits the captured source clause.');
  assert.ok(actual);
  return actual;
};

test('a change in who occupies the same line changes completion into prevention', () => {
  const board = Array.from({ length: 6 }, () => Array(7).fill(0));
  for (const row of [3, 4, 5]) board[row]![1] = 1;
  const win = chooseLineDrop(board, 4)!;
  for (const row of [3, 4, 5]) board[row]![1] = -1;
  const prevent = chooseLineDrop(board, 4)!;
  assert.deepEqual(win.cell, prevent.cell, 'The coordinate is unchanged; the owner of the threat is the discriminating fact');
  const a = columnChoiceRationale(win, 4, evidence), b = columnChoiceRationale(prevent, 4, evidence);
  assert.match(sentence(a), /needs 1 piece/);
  assert.match(sentence(b), /opponent can complete/);
  assert.notEqual(a.criterion, b.criterion);
  assert.deepEqual(captured(b)?.facts.line, prevent.line);
});

test('a modeled forced completion, a heuristic estimate and a limited search remain distinct', () => {
  const prepare = (score: number) => columnChoiceRationale({ cell: [2, 2], line: [], reason: 'prepare',
    preparation: { depth: 3, score, alternatives: [{ cell: [2, 3], score: score - 10, bound: 'at_most' }] } }, 4, evidence);
  assert.match(sentence(prepare(100_000)), /modeled replies support/);
  assert.match(sentence(prepare(18)), /open lines.*supported cells/);
  assert.match(sentence(prepare(-100_000)), /opponent may complete/);
  const limited = columnChoiceRationale({ cell: [2, 2], line: [], reason: 'prepare' }, 4, evidence);
  assert.match(sentence(limited), /search reached the limit/);
  assert.doesNotMatch(sentence(limited), /strongest|shortest|support.*completion/);
  assert.equal((prepare(18).facts.preparation as any).alternatives[0].bound, 'at_most');
});

test('the same control is explained as unmeasured or as a contrast to a witnessed motion', () => {
  const facts = { command: 'ACTION2', available: ['ACTION1', 'ACTION2'] };
  const initial = controlComparisonRationale(facts, [current]);
  const contrast = controlComparisonRationale({ ...facts,
    prior: { command: 'ACTION1', color: 2, from: [4, 8, 5, 9], to: [7, 5, 8, 6], displacement: [3, -3] } }, evidence);
  assert.match(sentence(initial), /first among 2 unmeasured controls/);
  assert.match(sentence(contrast), /Up moved the green matching outline/);
  assert.match(sentence(contrast), /Down can distinguish/);
  assert.deepEqual(captured(contrast)?.evidence, evidence);
  assert.equal(initial.facts.prior, undefined);
});

test('submission retains the distinction between a sole possible control and observed feedback', () => {
  const facts = { command: 'ACTION5', value: null, slots: 4, prefix: [1, 2, 3, 1], candidates: null,
    active: true, knownSubmission: false };
  const trial = feedbackChoiceRationale({ ...facts, submissionControls: ['ACTION6', 'ACTION5'] }, [current]);
  const unknown = feedbackChoiceRationale(facts, [current]);
  const reused = feedbackChoiceRationale({ ...facts, knownSubmission: true,
    submissionEvidence: { command: 'ACTION5', beforeRef: earlier, afterRef: current, values: facts.prefix, outcome: 'feedback' } }, evidence);
  assert.match(sentence(trial), /eligible commands are Click and Space\. Click selects tiles, so Space can test the submission/);
  assert.doesNotMatch(sentence(unknown), /eligible commands|produced the positional feedback/);
  assert.doesNotMatch(sentence(trial), /produced/);
  assert.match(sentence(reused), /produced the positional feedback/);
  assert.notEqual(trial.criterion, reused.criterion);
});

test('feedback entry distinguishes an outline cue, consensus, a compared trial and its retained prefix', () => {
  const facts = { command: 'ACTION6', value: 2, slots: 4, prefix: [], candidates: null,
    active: false, knownSubmission: false };
  const cue = feedbackChoiceRationale(facts, [current]);
  const unique = feedbackChoiceRationale({ ...facts, active: true, candidates: 1 }, evidence);
  const compared = feedbackChoiceRationale({ ...facts, active: true, candidates: 12, worstResidual: 4, evaluatedTrials: 21 }, evidence);
  const continued = feedbackChoiceRationale({ ...facts, active: true, candidates: 12, prefix: [2], worstResidual: 4, continuedPlan: true }, evidence);
  assert.match(sentence(cue), /outline.*differs/);
  assert.match(sentence(unique), /1 answer fits/);
  assert.match(sentence(compared), /at most 4 remaining answers if the positional feedback contradicts the complete trial after the submission/);
  assert.match(sentence(compared), /among 21 compared trials/);
  assert.doesNotMatch(sentence(compared), /tested trials/);
  assert.match(sentence(continued), /prefix of 1 tile matches/);
  assert.doesNotMatch(sentence(continued), /21 tested trials/);
  assert.equal(continued.criterion, 'feedback.preserve_trial');
  assert.equal(feedbackChoiceRationale({ ...facts, active: true, candidates: null }, evidence), undefined,
    'Missing candidate counts remain a rationale gap; they are never converted to zero');
});

test('consensus wording depends on the actual compatible models and unchanged examples', () => {
  const fresh = labeledChoiceRationale({ models: 1, examples: 4, label: 1, reused: false }, [current]);
  const reused = labeledChoiceRationale({ models: 3, examples: 6, label: 2, reused: true }, evidence);
  assert.match(sentence(fresh), /1 compatible rule fits all 4 examples/);
  assert.doesNotMatch(sentence(fresh), /unchanged/);
  assert.match(sentence(reused), /examples stay unchanged.*3 compatible rules.*green label/);
  assert.deepEqual(captured(reused)?.facts, reused.facts);
});

test('the same missing-card selection explains different measured shape laws', () => {
  const facts = { options: 4, missing: 2 };
  const cycle = patternChoiceRationale({ ...facts, laws: { geometry_laws: [{ model: 'mask_cycle', period: 2 }] } }, [current]);
  const rotated = patternChoiceRationale({ ...facts, laws: { geometry_laws: [{ model: 'rigid_card_rotation', quarter_turn_step: 1 }] } }, [current]);
  const largerCycle = patternChoiceRationale({ ...facts, laws: { geometry_laws: [{ model: 'mask_cycle', period: 3 }] } }, [current]);
  assert.match(sentence(cycle), /shape repeats every 2 cards/);
  assert.match(sentence(rotated), /shape rotates 1 quarter turn/);
  assert.match(sentence(largerCycle), /shape repeats every 3 cards/);
  for (const value of [cycle, rotated, largerCycle]) assert.match(sentence(value), /1 of 4 cards fits/);
});

test('independent visual layers and a changing orbit preserve their own measured arguments', () => {
  const layers = patternChoiceRationale({ options: 5, missing: 1, laws: { layers: [
    { palette_value: 1, laws: [{ model: 'mask_cycle', period: 2 }] },
    { palette_value: 2, laws: [{ model: 'mask_cycle', period: 3 }] },
  ] } }, [current]);
  const orbit = patternChoiceRationale({ options: 5, missing: 1, orbit: { ink: 3, period: 8, difference: 2 } }, [current]);
  assert.match(sentence(layers), /red shape repeats every 2 cards.*green shape repeats every 3 cards/);
  assert.match(sentence(orbit), /step of the blue mark changes by 2 positions over 8 positions/);
});

test('symbol selection distinguishes a recipe prerequisite from a direct request', () => {
  const facts = { instruction: 'select_indicated_symbol' as const, transferred: true, value: 2, target: [4, 5] as const };
  const recipe = symbolChoiceRationale({ ...facts, recipeInput: true }, evidence);
  const request = symbolChoiceRationale({ ...facts, recipeInput: false }, evidence);
  const guided = symbolChoiceRationale({ ...facts, transferred: false }, [current]);
  assert.match(sentence(recipe), /recipe needs the green symbol from the stock/);
  assert.match(sentence(request), /request needs the green symbol from the stock/);
  assert.match(sentence(guided), /guide marks.*requires the selection before the test/);
});

test('symbol loading, direct delivery and intermediate production cite different prerequisites', () => {
  const facts = { transferred: true, value: 2, target: [4, 5] as const };
  const load = symbolChoiceRationale({ ...facts, instruction: 'load_indicated_operand' }, evidence);
  const deliver = symbolChoiceRationale({ ...facts, instruction: 'deliver_matching_symbol' }, evidence);
  const transform = symbolChoiceRationale({ ...facts, instruction: 'apply_indicated_transformation' }, evidence);
  const intermediate = symbolChoiceRationale({ ...facts, instruction: 'apply_indicated_transformation', intermediate: true }, evidence);
  assert.match(sentence(load), /next input.*slot.*empty/);
  assert.match(sentence(deliver), /matches.*open request.*without.*other operation/);
  assert.doesNotMatch(sentence(transform), /later recipe/);
  assert.match(sentence(intermediate), /later recipe needs the intermediate symbol/);
});

test('slot probes expose novel alignment versus the retained stable input order', () => {
  const facts = { phase: 'measure' as const, control: [4, 5] as const, alternatives: 0,
    target: [8, 9] as const, targetInk: 2, selection: { novelAlignment: true, axis: 0,
      unmeasured: 3, order: 'left_then_top' as const, covered: [1], alternatives: [] } };
  const novel = slotChoiceRationale(facts, evidence);
  const ordered = slotChoiceRationale({ ...facts, selection: { ...facts.selection, novelAlignment: false } }, evidence);
  assert.match(sentence(novel), /aligns with the untested column/);
  assert.match(sentence(ordered), /first among 3 untested controls.*leftmost.*uppermost/);
  const missing = slotChoiceRationale({ ...facts, selection: undefined }, evidence);
  assert.doesNotMatch(sentence(missing), /first among/, 'Missing selection metadata cannot invent a tie-break');
});

test('an ambiguous slot effect cites the separating predictions, while a route cites its prerequisite', () => {
  const distinguish = slotChoiceRationale({ phase: 'distinguish', control: [4, 5], alternatives: 3,
    distinguishing: { position: [8, 9], colors: [1, 2] } }, evidence);
  assert.match(sentence(distinguish), /3 arrangements fit.*predict 2 different colors/);
  const facts = { phase: 'route' as const, control: [4, 5] as const, alternatives: 1, targetCount: 2,
    routeLength: 3, matchesBefore: 1, matchesAfter: 0 };
  const route = slotChoiceRationale(facts, evidence);
  const necessary = slotChoiceRationale({ ...facts, necessary: { target: [8, 9], wanted: 2, without: 1 } }, evidence);
  assert.doesNotMatch(sentence(route), /because/);
  assert.match(sentence(necessary), /because.*remaining sequence.*red color.*without Click/);
  assert.match(sentence(necessary), /matches from 1 mark to 0 marks/);
});

test('slot route comparison distinguishes tied openings from bounded rejected openings', () => {
  const facts = { phase: 'route' as const, control: [4, 5] as const, alternatives: 1, targetCount: 2, routeLength: 3 };
  const tied = slotChoiceRationale({ ...facts, compared: [{ key: [2, 3], matching: 1, clicks: 3 }] }, evidence);
  const rejected = slotChoiceRationale({ ...facts, compared: [{ key: [2, 3], matching: 1, clicks: null }] }, evidence);
  assert.match(sentence(tied), /first among 2 shortest openings/);
  assert.match(sentence(rejected), /did not find the route within 3 clicks/);
  assert.doesNotMatch(sentence(rejected), /4 clicks/, 'A failed bounded search is not an invented route length');
});

test('tile rotation remains an experiment until a quarter-turn has an earlier witness', () => {
  const facts = { point: [4, 5] as const, before: [0, 2], target: [1, 3], turn: null,
    completesLayout: false, tileCount: 4 };
  const probe = radialChoiceRationale(facts, [current]);
  const measured = radialChoiceRationale({ ...facts, turn: 1, predicted: [1, 3], completesLayout: true }, evidence);
  const otherDirection = radialChoiceRationale({ ...facts, turn: 3, predicted: [1, 3], projected: true }, evidence);
  assert.match(sentence(probe), /can test the unmeasured rotation/);
  assert.doesNotMatch(sentence(probe), /connects all/);
  assert.match(sentence(measured), /clockwise turn.*connects all 4 tiles/);
  assert.match(sentence(otherDirection), /projected tile.*counterclockwise turn/);
  assert.deepEqual(captured(measured)?.evidence, evidence);
});

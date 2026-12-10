import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseProtectedGravityStep } from '../src/sic/protect-gravity-route.ts';
import { gravityChoiceSites, gravityClarityRationale, descentClarityRationale,
  type GravityClarityFacts, type DescentClarityFacts } from '../src/sic/choice-gravity-clarity.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'native:gravity-clarity:epoch:3:revision:64:frame:abcd';
const earlier = 'native:gravity-clarity:epoch:2:revision:40:frame:bcde';
const evidence = [ref, earlier];
function text(choice: ChoiceRationale | undefined) {
  assert.ok(choice);
  const captured = captureChoiceRationale(choice, { observationRef: ref, sequence: 64, level: 3, stepIndex: 0 });
  assert.ok(captured);
  assert.ok(captured.expected);
  return { why: renderSentence(captured.clause), check: renderSentence(captured.expected), captured };
}
type Scene = Parameters<typeof chooseProtectedGravityStep>[0];
function outletScene(): Scene {
  const columns = 7, tiles: Scene['tiles'] = Array(63).fill('wall');
  for (let row = 1; row <= 7; row++) tiles[row * columns + 3] = 'air';
  tiles[6 * columns + 3] = 'removable';
  tiles[columns + 4] = 'air';
  return { columns, tiles, at: 7 * columns + 3, exit: null, actor: [20, 40, 21, 43],
    layout: { pitch: 6, phase: [3, 3], actor: 8, air: 0, toggle: 2, removable: 3 } };
}
function certify(scene: Scene, step: NonNullable<ReturnType<typeof chooseProtectedGravityStep>>) {
  const facts: GravityClarityFacts = {
    edit: step.edit, frontier: !!step.frontier, unknownEdit: true, direction: -1,
    at: scene.at, landing: step.landing, exit: scene.exit, scene, denied: [], routeBasis: step.choiceBasis,
    sites: gravityChoiceSites({ width: scene.columns, tiles: scene.tiles, target: step.at, landing: step.landing,
      edit: step.edit, direction: -1, frontier: !!step.frontier, visibleExit: scene.exit,
      higherOpening: step.choiceBasis?.kind === 'higher_outlet' ? step.choiceBasis.target : undefined,
      previousDirection: -1, knownExit: scene.exit !== null }),
  };
  return gravityClarityRationale(facts, evidence);
}

test('an actual higher-outlet choice retains its selected node and never becomes progress toward an unidentified exit', () => {
  const scene = outletScene(), choice = chooseProtectedGravityStep(scene, [], 10);
  assert.ok(choice);
  assert.equal(choice.choiceBasis?.kind, 'higher_outlet');
  assert.equal(choice.choiceBasis?.target, scene.columns + 3);
  const before = structuredClone(choice);
  const rendered = text(certify(scene, choice));
  assert.match(rendered.why, /higher opening at row 2, column 4/);
  assert.match(rendered.why, /position of the exit is unknown/);
  assert.doesNotMatch(rendered.why, /distance|upward fall|scores/);
  assert.match(rendered.check, /tile at row 7, column 4 opens/);
  assert.match(rendered.check, /piece reaches row 2, column 4/);
  assert.match(rendered.why, /support at row 1, column 4/);
  assert.deepEqual(choice, before);
  const blocked = outletScene();
  blocked.tiles[6 * blocked.columns + 3] = 'wall';
  assert.equal(chooseProtectedGravityStep(blocked, [], 10), null,
    'The selected opening is lost when the removable premise becomes a wall');
});

test('a genuinely visible exit is distinct from the higher-opening case', () => {
  const scene = outletScene();
  scene.exit = scene.columns + 3;
  scene.tiles[scene.exit] = 'exit';
  const choice = chooseProtectedGravityStep(scene, [], 10);
  assert.ok(choice);
  assert.equal(choice.choiceBasis?.kind, 'exit');
  const { why } = text(certify(scene, choice));
  assert.match(why, /visible exit at row 2, column 4/);
  assert.doesNotMatch(why, /position of the exit is unknown|higher opening/);
});

test('propagation names the cleared center, all newly projected supports and the immediate stop separately', () => {
  const tiles = Array<string>(100).fill('air');
  tiles[26] = 'propagating'; tiles[73] = 'wall';
  const changes = [[26, 'air'], [16, 'propagating'], [25, 'propagating'], [27, 'propagating'], [36, 'propagating']] as const;
  const sites = gravityChoiceSites({ width: 10, tiles, target: 26, landing: 63, direction: 1,
    edit: 'spread', changes, frontier: false, visibleExit: null, previousDirection: 1, knownExit: false });
  assert.equal(sites.newSupports.length, 4);
  const { why, check } = text(gravityClarityRationale({
    edit: 'spread', frontier: false, unknownEdit: false, direction: 1, at: 63, landing: 63,
    exit: null, scene: { width: 10, tiles }, spreading: true, sites,
  }, evidence));
  assert.match(why, /tile at row 3, column 7/);
  assert.match(check, /row 2, column 7/);
  assert.match(check, /row 3, column 6/);
  assert.match(check, /row 3, column 8/);
  assert.match(check, /row 4, column 7/);
  assert.match(check, /piece reaches row 7, column 4/);
  assert.match(check, /support at row 8, column 4 remains visible/);
});

function descent(): DescentClarityFacts {
  return { input: 'ACTION4', origin: [21, 39], target: [27, 39], endpoint: [45, 39],
    endpointTile: 'air', drop: false, removalKnown: false, movementKnown: true, index: 0,
    score: 12, commands: 3, scoreBasis: { kind: 'opening', depth: 3, marker: false },
    weights: { marker: 240, lowerMarker: 120, opening: 4, block: 1 },
    candidates: [
      { score: 12, commands: 3, rejected: false, basis: { kind: 'opening', depth: 3, marker: false }, endpoint: [45, 39] },
      { score: 4, commands: 2, rejected: false, basis: { kind: 'opening', depth: 1, marker: false }, endpoint: [9, 39] },
    ], tiles: {}, rejected: [] };
}
test('a corridor comparison is expressed in terrain and commands instead of score points', () => {
  const { why, check } = text(descentClarityRationale(descent(), evidence));
  assert.match(why, /opening at pixel \(46, 40\)/);
  assert.match(why, /3 clear cells exceed 1 clear cell/);
  assert.doesNotMatch(why, /scores/);
  assert.match(check, /piece reaches pixel \(28, 40\)/);
});
test('a removal with an unknown camera return does not invent an exact stop', () => {
  const facts = { ...descent(), input: 'ACTION6', origin: [45, 39] as const, target: [45, 33] as const, drop: true };
  const { why, check } = text(descentClarityRationale(facts, evidence));
  assert.match(why, /tile at pixel \(46, 34\) blocks/);
  assert.match(check, /tile at pixel \(46, 34\) opens/);
  assert.match(check, /Identify the stop of the piece in the returned view/);
  assert.doesNotMatch(check, /piece reaches pixel/);
});

test('equal or lower depth never becomes an exceeds claim when ranking facts differ', () => {
  const equal = descent();
  equal.candidates = [equal.candidates[0]!, { ...equal.candidates[1]!, basis: { kind: 'opening', depth: 3, marker: false } }];
  const equalText = text(descentClarityRationale(equal, evidence)).why;
  assert.match(equalText, /3 clear cells equal 3 clear cells/);
  assert.doesNotMatch(equalText, /exceed/);
  const lower = descent();
  lower.candidates = [lower.candidates[0]!, { ...lower.candidates[1]!, basis: { kind: 'opening', depth: 4, marker: false } }];
  assert.doesNotMatch(text(descentClarityRationale(lower, evidence)).why, /exceed/);
  const tie = descent();
  tie.candidates = [tie.candidates[0]!, { ...tie.candidates[1]!, score: 12, commands: 5,
    basis: { kind: 'opening', depth: 3, marker: false } }];
  const tiedText = text(descentClarityRationale(tie, evidence)).why;
  assert.match(tiedText, /3 commands (?:is|are) less than 5 commands/);
  assert.doesNotMatch(tiedText, /exceed/);
});

test('predicted propagation does not invent an earlier-return proof', () => {
  const tiles = Array<string>(100).fill('air');
  tiles[26] = 'propagating'; tiles[73] = 'wall';
  const sites = gravityChoiceSites({ width: 10, tiles, target: 26, landing: 63, direction: 1,
    edit: 'spread', frontier: false, visibleExit: null, previousDirection: 1, knownExit: false });
  const { why } = text(gravityClarityRationale({ edit: 'spread', frontier: false,
    unknownEdit: true, direction: 1, at: 63, landing: 63, exit: null, scene: { width: 10, tiles },
    spreading: false, sites }, [ref]));
  assert.match(why, /projected change may extend/);
  assert.doesNotMatch(why, /earlier return|showed/);
});

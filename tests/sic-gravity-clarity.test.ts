import assert from 'node:assert/strict';
import test from 'node:test';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { chooseProtectedGravityStep, createSicProtectGravityRoute } from '../src/sic/protect-gravity-route.ts';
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
    edit: 'spread', changes: [[16, 'propagating']], frontier: false, visibleExit: null, previousDirection: 1, knownExit: false });
  const { why } = text(gravityClarityRationale({ edit: 'spread', frontier: false,
    unknownEdit: true, direction: 1, at: 63, landing: 63, exit: null, scene: { width: 10, tiles },
    spreading: false, sites }, [ref]));
  assert.match(why, /projected change may extend/);
  assert.doesNotMatch(why, /earlier return|showed/);
});

test('an unlearned movement is a hypothesis and an equal-score comparison names both actual options', () => {
  const unknown = descent();
  unknown.movementKnown = false;
  assert.match(text(descentClarityRationale(unknown, evidence)).why, /Right may approach/);
  assert.match(text(descentClarityRationale(descent(), evidence)).why, /Right can approach/);
  const tie = descent();
  tie.candidates = [tie.candidates[0]!, { ...tie.candidates[1]!, score: 12, commands: 5 }];
  const selected = text(descentClarityRationale(tie, evidence)).why;
  assert.match(selected, /selected option at pixel \(46, 40\).*other option at pixel \(10, 40\)/);
  assert.match(selected, /because 3 commands (?:is|are) less than 5 commands/i);
  tie.candidates = [tie.candidates[0]!, { ...tie.candidates[1]!, commands: 3 }];
  const equal = text(descentClarityRationale(tie, evidence)).why;
  assert.match(equal, /selected option at pixel \(46, 40\).*other option at pixel \(10, 40\).*require 3 commands/);
  assert.match(equal, /tied routes follow the order of the search/i);
  assert.doesNotMatch(equal, /less than/);
});

test('a drop still checks entry into the chosen column before identifying an unknown returned stop', () => {
  const facts = { ...descent(), drop: true };
  const { check } = text(descentClarityRationale(facts, evidence));
  assert.match(check, /piece enters the projected column at pixel \(28, 40\)/);
  assert.match(check, /Identify the stop of the piece in the returned view/);
  assert.doesNotMatch(check, /piece reaches pixel/);
});

function gravityFixture(overrides: Partial<GravityClarityFacts> = {}): GravityClarityFacts {
  const tiles = Array<string>(100).fill('air');
  tiles[26] = 'propagating'; tiles[73] = 'wall';
  return { edit: 'spread', frontier: false, unknownEdit: false, direction: 1, at: 63, landing: 63,
    exit: null, scene: { width: 10, tiles }, spreading: true,
    sites: gravityChoiceSites({ width: 10, tiles, target: 26, landing: 63, direction: 1,
      edit: 'spread', changes: [[26, 'air'], [16, 'propagating']], frontier: false,
      visibleExit: null, previousDirection: 1, knownExit: false }),
    ...overrides };
}

test('a new immediate support appears whereas an observed support remains visible', () => {
  const facts = gravityFixture();
  const tiles = Array<string>(100).fill('air'); tiles[26] = 'propagating';
  facts.sites = gravityChoiceSites({ width: 10, tiles, target: 26, landing: 63, direction: 1,
    edit: 'spread', changes: [[26, 'air'], [73, 'propagating']], frontier: false,
    visibleExit: null, previousDirection: 1, knownExit: false });
  assert.equal(facts.sites.supportPresentBefore, false);
  const created = text(gravityClarityRationale(facts, evidence)).check;
  assert.match(created, /support at row 8, column 4 appears/);
  assert.doesNotMatch(created, /support at row 8, column 4 remains/);
  tiles[73] = 'wall';
  facts.sites = gravityChoiceSites({ width: 10, tiles, target: 26, landing: 63, direction: 1,
    edit: 'spread', changes: [[26, 'air']], frontier: false,
    visibleExit: null, previousDirection: 1, knownExit: false });
  assert.equal(facts.sites.supportPresentBefore, true);
  assert.match(text(gravityClarityRationale(facts, evidence)).check, /support at row 8, column 4 remains visible/);
});

test('the visible exit behind one control and the planned later approach are not confused with the immediate stop', () => {
  const facts = gravityFixture({ edit: 'invert', direction: -1, routeBasis: { kind: 'openExitCorridor' } });
  facts.sites = { ...facts.sites, visibleExit: [2, 4], knownExit: true };
  const corridor = text(gravityClarityRationale(facts, evidence));
  assert.match(corridor.why, /tile at row 3, column 7 blocks the route to the visible exit at row 5, column 3/);
  assert.match(corridor.check, /tile at row 3, column 7 opens/);
  const approach = gravityFixture({ edit: undefined, routeBasis: { kind: 'approach', moves: 7, rows: 7 } });
  approach.sites = { ...approach.sites, knownExit: true };
  const planned = text(gravityClarityRationale(approach, evidence)).why;
  assert.match(planned, /projected route requires 7 commands to approach the remembered exit by 7 rows/);
  assert.doesNotMatch(planned, /next stop over 7|distance/);
});

test('terrain outside the current view need not be unknown and the Check retains the direction to inspect', () => {
  const facts = gravityFixture({ edit: undefined, frontier: true, landing: 118, direction: 1,
    routeBasis: { kind: 'approach', moves: 1, rows: 7 } });
  facts.sites = { ...facts.sites, landing: null, support: null, knownExit: true };
  const { why, check } = text(gravityClarityRationale(facts, evidence));
  assert.match(why, /terrain beyond the current view/);
  assert.doesNotMatch(why, /unknown terrain|terrain that is unknown/);
  assert.match(check, /piece moves toward the lower rows/);
  assert.match(check, /Identify the observed stop/);
});

test('a learned effect cites its retained prior return and cannot borrow the current or future observation', () => {
  const spread = gravityFixture({ spreadingEvidence: [earlier] });
  const accepted = text(gravityClarityRationale(spread, evidence));
  assert.match(accepted.why, /earlier return showed.*matching tile extends into the adjacent cells/);
  assert.ok(JSON.stringify(accepted.captured.clause).includes('"evidenceActionRef":"' + earlier + '"'));
  assert.doesNotMatch(text(gravityClarityRationale({ ...spread, spreadingEvidence: [ref] }, evidence)).why, /earlier return/);
  assert.doesNotMatch(text(gravityClarityRationale({ ...spread, spreadingEvidence: undefined }, evidence)).why, /earlier return/);
  const future = 'native:gravity-clarity:epoch:4:revision:65:frame:cdef';
  const invalid = gravityClarityRationale({ ...spread, spreadingEvidence: [future] }, [ref, future]);
  assert.equal(captureChoiceRationale(invalid, { observationRef: ref, sequence: 64, level: 3, stepIndex: 0 }), undefined);
  const invert = gravityFixture({ edit: 'invert', inversionEvidence: [earlier] });
  assert.match(text(gravityClarityRationale(invert, evidence)).why, /earlier return showed.*a tile reverses the direction/);
  invert.unknownEdit = true;
  const unlearned = text(gravityClarityRationale(invert, evidence)).why;
  assert.match(unlearned, /tile at row 3, column 7 may reverse/);
  assert.doesNotMatch(unlearned, /earlier return/);
});

test('clearing a propagated center with no new supports opens the named passage without inventing new stops', () => {
  const facts = gravityFixture();
  facts.sites = { ...facts.sites, newSupports: [] };
  const { why, check } = text(gravityClarityRationale(facts, evidence));
  assert.match(why, /Clear the tile at row 3, column 7 to open the passage at row 3, column 7/);
  assert.doesNotMatch(why, /prepare the projected supports|projected change may extend/);
  assert.doesNotMatch(check, /supports.*appear/);
});

test('restoring a level boundary keeps the witnessed effect and observation together only from the immediately preceding level', () => {
  const family = createSicProtectGravityRoute();
  assert.ok(family.restore); assert.ok(family.state);
  const saved = { state: null,
    reversal: { epoch: 2, spreadingInk: 11, spreadingRef: earlier, inversionRef: earlier, refs: [ref] },
    reversalWitness: { epoch: 3, refs: [ref] } };
  family.restore(saved);
  const restored = family.state() as { reversalWitness: { spreadingInk?: number; spreadingRef?: string; inversionRef?: string; refs: string[] } };
  assert.equal(restored.reversalWitness.spreadingInk, 11);
  assert.equal(restored.reversalWitness.spreadingRef, earlier);
  assert.equal(restored.reversalWitness.inversionRef, earlier);
  assert.deepEqual(restored.reversalWitness.refs, [ref], 'Navigation refs remain unchanged');
  family.restore({ ...saved, reversalWitness: { epoch: 4, refs: [ref] } });
  const unrelated = family.state() as typeof restored;
  assert.equal(unrelated.reversalWitness.spreadingRef, undefined);
  assert.equal(unrelated.reversalWitness.inversionRef, undefined);
});

test('a level boundary without a propagation witness remains explicit JSON through native retention', () => {
  const family = createSicProtectGravityRoute();
  assert.ok(family.restore); assert.ok(family.state);
  for (const prior of [{}, { inversionRef: earlier }, { spreadingRef: earlier }]) {
    family.restore({ state: null,
      reversal: { epoch: 4, refs: [ref], ...prior },
      reversalWitness: { epoch: 5, refs: [ref] } });
    const saved = family.state() as { reversalWitness: { inversionRef?: string; spreadingRef?: string } };
    // JSON.stringify would silently discard undefined; native retention must see
    // only fields backed by an acquired witness even when just one was learned.
    assert.doesNotThrow(() => retainNativeJson(saved));
    for (const key of ['inversionRef', 'spreadingRef'] as const) {
      assert.equal(Object.hasOwn(saved.reversalWitness, key), Object.hasOwn(prior, key));
      if (Object.hasOwn(prior, key)) assert.equal(saved.reversalWitness[key], earlier);
    }
    const retained = retainNativeJson(saved);
    family.restore(retained);
    assert.deepEqual(retainNativeJson(family.state()), retained);
  }
  family.restore({ state: null,
    reversal: { epoch: 4, refs: [ref], inversionRef: earlier, spreadingRef: earlier },
    reversalWitness: { epoch: 5, refs: [ref], inversionRef: ref } });
  const existing = family.state() as { reversalWitness: { inversionRef: string; spreadingRef: string } };
  assert.equal(existing.reversalWitness.inversionRef, ref, 'A current witness is not overwritten');
  assert.equal(existing.reversalWitness.spreadingRef, earlier);
  assert.doesNotThrow(() => retainNativeJson(existing));
});

test('a reversal blocked by an immediate support checks the control and stationary piece instead of promising movement now', () => {
  const facts = gravityFixture({ edit: 'invert', direction: -1, at: 63, landing: 63, inversionEvidence: [earlier] });
  const { why, check } = text(gravityClarityRationale(facts, evidence));
  assert.match(why, /selected route requires the upward movement/);
  assert.match(check, /tile at row 3, column 7 opens/);
  assert.match(check, /piece remains at row 7, column 4/);
  assert.doesNotMatch(check, /piece moves toward|piece reaches/);
  const moved = { ...facts, landing: 53, sites: { ...facts.sites, landing: [3, 5] as const } };
  assert.match(text(gravityClarityRationale(moved, evidence)).check, /piece moves toward the upper rows/);
});

test('one newly projected support remains singular in both channels', () => {
  const facts = gravityFixture();
  assert.equal(facts.sites.newSupports.length, 1);
  const { why, check } = text(gravityClarityRationale(facts, evidence));
  assert.match(why, /projected support at row 2, column 7/);
  assert.match(check, /support at row 2, column 7 appears/);
  assert.doesNotMatch(check, /supports at row 2, column 7/);
});


import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import {
  cargoChoiceRationale, contactChoiceRationale, coupledChoiceRationale, framedChoiceRationale, gaugeChoiceRationale,
  gravityChoiceRationale, latticeChoiceRationale, portChoiceRationale, reflectionChoiceRationale, remoteChoiceRationale,
  replayChoiceRationale, surfaceChoiceRationale,
  type CargoChoiceFacts, type ContactChoiceFacts, type CoupledChoiceFacts, type FramedChoiceFacts, type GaugeChoiceFacts,
  type GravityChoiceFacts, type LatticeChoiceFacts, type PortChoiceFacts, type ReflectionChoiceFacts, type RemoteChoiceFacts,
  type ReplayChoiceFacts, type SurfaceChoiceFacts,
} from '../src/sic/choice-route-rationales.ts';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { pressureChoiceDependency } from '../src/sic/coupled-motion.ts';
import { contactChoiceDependency, periodicChoiceWindow } from '../src/sic/translate-coupled-pieces.ts';
import { gaugeMarkerDependency, clearanceChoiceDependency, turningChoiceDependency } from '../src/sic/coupled-gauge-route.ts';
import type { PressureField, PressureStep } from '../src/sic/pressure-coupled-route.ts';
import type { PeriodicContactRoute, PeriodicContactMove } from '../src/sic/periodic-contact-route.ts';
import type { ClearanceLayout } from '../src/sic/extension-clearance.ts';
import { initialTurningPose, type TurningLayout } from '../src/sic/turning-extensions.ts';

const current = 'route-test:epoch:1:revision:4:frame:00000004';
const earlier = 'route-test:epoch:1:revision:2:frame:00000002';
const evidence = [current, earlier];
const point = (x: number, y: number): NativePoint => [x, y];
const rendered = (choice: ChoiceRationale | undefined) => {
  assert.ok(choice, 'a rendered choice requires its decisive source fact');
  const captured = captureChoiceRationale(choice, { observationRef: current, sequence: 3, level: 1, stepIndex: 0 });
  assert.ok(captured, `${choice.criterion} must capture before execution`);
  assert.deepEqual(captured.evidence, evidence);
  const sentence = renderSentence(choice.clause, ['#000000', '#ff0000', '#00ff00']);
  assert.doesNotMatch(sentence, /undefined|unavailable|NaN/);
  assert.equal(resolutionSentence(choice.clause, ['#000000', '#ff0000', '#00ff00'], captured), sentence);
  return sentence;
};
function contrasts<T>(compose: (facts: T, refs: readonly string[]) => ChoiceRationale | undefined, first: T, second: T, a: RegExp, b: RegExp) {
  const left = rendered(compose(first, evidence)), right = rendered(compose(second, evidence));
  assert.match(left, a);
  assert.match(right, b);
  assert.notEqual(left, right, 'a changed decision fact must change the actual Summary sentence');
}

test('cargo rotation explains a changed fit and walking identifies the interaction it enables', () => {
  const at = { actor: point(1, 1), cargo: [[point(2, 1), point(3, 1)]], held: 0, delivered: 0 };
  const facts: CargoChoiceFacts = { intent: 'turn', known: true, input: 'ACTION5', at, next: { ...at, cargo: [[point(1, 2), point(1, 3)]] }, subject: 0,
    approach: 1, fitsAfterTurn: true, turningCell: true, index: 0, totalSteps: 8, plan: { length: 8, method: 'shorter_sequences_first' },
    floor: ['1,1', '1,2', '1,3'], destinations: [['4,2', '4,3']], pivot: ['1,1'] };
  contrasts(cargoChoiceRationale, facts, { ...facts, fitsAfterTurn: false }, /current orientation does not match.*projected orientation matches/, /rotation preserves.*route/);
  const walk = { ...facts, intent: 'move' as const, input: 'ACTION4', nextInteraction: { intent: 'turn' as const, subject: 0, actor: point(3, 1), cargo: facts.next.cargo } };
  contrasts(cargoChoiceRationale, walk, { ...walk, nextInteraction: { ...walk.nextInteraction, intent: 'drop' } }, /marked cell.*change.*orientation/, /can align.*receiving cells/);
  const unmeasuredApproach = rendered(cargoChoiceRationale({ ...walk, known: false }, evidence));
  assert.match(unmeasuredApproach, /controlled piece.*may reach.*marked cell/);
  assert.doesNotMatch(unmeasuredApproach, /controlled piece.*reaches/);
  rendered(cargoChoiceRationale({ ...facts, intent: 'attach', at: { ...at, held: -1 }, known: false }, evidence));
  rendered(cargoChoiceRationale({ ...facts, intent: 'drop', plan: { length: 8, method: 'compare_placements' } }, evidence));
  const frozen = cargoChoiceRationale(facts, evidence);
  facts.at.actor[0] = 99;
  assert.deepEqual((frozen.facts.at as typeof at).actor, [1, 1]);
});

test('connector calibration, hidden connectors and overlap are distinct decision constraints', () => {
  const facts: PortChoiceFacts = { strategy: 'learn_piece_motion', input: 'ACTION1', part: null, active: null, poses: [[0, 1, 2], [0, 5, 2]],
    unknown: ['ACTION1', 'ACTION2'], knownBodies: [false, false], connectionCounts: [0, 0], motion: {}, allowsOverlap: false, overlapping: false, movesLeft: 4 };
  contrasts(portChoiceRationale, facts, { ...facts, active: 0, part: 0 }, /whether.*piece may move/, /measure.*displacement.*align.*connections/);
  contrasts(portChoiceRationale, { ...facts, strategy: 'translate_piece_for_matching' }, { ...facts, strategy: 'translate_piece_for_matching', allowsOverlap: true, overlapping: true }, /prevents.*overlap/, /did not find.*route.*test.*temporary overlap/);
  for (const variant of [{ strategy: 'test_piece_geometry' }, { strategy: 'reveal_piece_connectors' }, { strategy: 'reveal_piece_connectors', goal: [[0, 2, 3]] },
    { strategy: 'orient_piece_for_matching' }, { strategy: 'orient_piece_for_matching', measuredTurn: 1 }]) rendered(portChoiceRationale({ ...facts, ...variant }, evidence));
});

test('marker preparations and measured timing change the continuation premise', () => {
  const facts: LatticeChoiceFacts = { phase: 'field', at: point(1, 1), target: point(2, 2), landing: null, targetKind: 'marker', prepared: false,
    markerChoice: { moves: 2, retained: false, tie: true }, filled: 1, slots: 3 };
  contrasts(latticeChoiceRationale, facts, { ...facts, prepared: true }, /minimizes.*route/, /indicator.*changed.*contact remains active.*next press/);
  contrasts(latticeChoiceRationale, { ...facts, targetKind: 'calibration' }, { ...facts, targetKind: 'mode' }, /counter remains empty/, /untested marks.*not have.*route/);
  for (const variant of [{ phase: 'rendezvous' as const, targetKind: 'observe' as const },
    { phase: 'rendezvous' as const, targetKind: 'mobile' as const, timing: { turns: 2, fixedTurns: 4 } },
    { markerChoice: { moves: 1, retained: true, tie: false } },
    { phase: 'legacy' as const, landing: point(2, 1), distanceBefore: 2, distanceAfter: 1, candidates: [{ point: point(2, 2), distance: 2 }] },
    { phase: 'legacy' as const, landing: null }]) rendered(latticeChoiceRationale({ ...facts, ...variant }, evidence));
});

test('reflection coverage can decrease before alignment and transferred motion stays a test', () => {
  const facts: ReflectionChoiceFacts = { strategy: 'place_reflected_contributor', input: 'ACTION4', orthogonal: false, focus: 0, desired: 0,
    before: { axis: 4 }, expected: { axis: 4 }, solution: { deltas: [[1, 0]] }, controls: [{ action: 'ACTION4', delta: [1, 0] }],
    coveredBefore: 2, coveredAfter: 1, total: 4, unknown: [], confirmed: true };
  contrasts(reflectionChoiceRationale, facts, { ...facts, confirmed: false }, /measured displacement supports/, /whether.*transferred control may preserve/);
  contrasts(reflectionChoiceRationale, facts, { ...facts, coveredAfter: 3 }, /2 of 4 cells.*1 of 4 cells/, /2 of 4 cells.*3 of 4 cells/);
  const unchanged = rendered(reflectionChoiceRationale({ ...facts, coveredBefore: 0, coveredAfter: 0 }, evidence));
  assert.match(unchanged, /keeps the coverage unchanged/);
  assert.doesNotMatch(unchanged, /changes the coverage/);
  rendered(reflectionChoiceRationale({ ...facts, strategy: 'select_reflected_contributor', coveredAfter: null }, evidence));
  rendered(reflectionChoiceRationale({ ...facts, coveredAfter: null, unknown: ['ACTION1', 'ACTION2'] }, evidence));
});

test('joint movement distinguishes holding, spacing and preparation of a movable stop', () => {
  const facts: CoupledChoiceFacts = { kind: 'pair', input: 'ACTION4', previous: [[1, 1], [5, 1]], projected: [[2, 1], [4, 1]],
    route: ['ACTION4', 'ACTION4'], remaining: 2, gapBefore: 4, gapAfter: 2 };
  contrasts(coupledChoiceRationale, facts, { ...facts, gapAfter: 6 }, /2 cells are less than 4 cells/, /6 cells exceed 4 cells/);
  contrasts(coupledChoiceRationale, { ...facts, gapAfter: 6, approachAfter: 3 }, { ...facts, gapAfter: 6, approachAfter: 5 },
    /projected route can reduce the spacing after 3 commands/, /projected route can reduce the spacing after 5 commands/);
  assert.match(rendered(coupledChoiceRationale({ ...facts, held: 0, gapAfter: 6 }, evidence)), /model may hold.*other piece can change the spacing/);
  contrasts(coupledChoiceRationale, { ...facts, kind: 'auxiliary', select: 'obstacle' }, { ...facts, kind: 'auxiliary', select: 'pair', knownSelection: true },
    /route requires.*obstacle.*selection can test/, /obstacle occupies.*selection can restore/);
  for (const variant of [{ kind: 'probe' as const, untested: ['ACTION4'] }, { held: 0 }, { selectedObstacle: true },
    { kind: 'pressure' as const, crossing: 2 }]) rendered(coupledChoiceRationale({ ...facts, ...variant }, evidence));
  assert.equal(coupledChoiceRationale({ ...facts, kind: 'pressure', changed: 0, intendedOpen: true }, evidence), undefined);
});

test('gauge tests distinguish detection order, refusal and the measured inverse', () => {
  const facts: GaugeChoiceFacts = { kind: 'measure', ineffective: null, before: { marker: [2, 4] }, expected: null,
    route: [], remaining: 0, blocked: [] };
  contrasts(gaugeChoiceRationale, facts, { ...facts, ineffective: 0 }, /2 controls match.*first/, /earlier press did not change.*other control/);
  rendered(gaugeChoiceRationale({ ...facts, kind: 'reverse', pending: { shift: [2, 0] } }, evidence));
  contrasts(gaugeChoiceRationale, { ...facts, kind: 'clearance', reopensTarget: true }, { ...facts, kind: 'clearance', restoresTarget: true },
    /other assembly requires.*release.*alignment/, /other assembly cleared.*restore.*alignment/);
  for (const variant of [{ kind: 'turning' as const, operation: 'turn', directionKnown: false },
    { kind: 'clearance' as const, receivers: [0, 1, 2] }, { kind: 'clearance' as const }]) rendered(gaugeChoiceRationale({ ...facts, ...variant }, evidence));
  assert.equal(gaugeChoiceRationale({ ...facts, kind: 'route', target: [6, 7], remaining: 4 }, evidence), undefined);
});

test('gravity explanations preserve an inversion hypothesis and explain a protective edit', () => {
  const facts: GravityChoiceFacts = { edit: 'invert', frontier: false, unknownEdit: true, direction: -1, at: 4, landing: 1, exit: 0,
    scene: { tiles: ['air', 'off', 'danger'] }, routeBasis: { kind: 'protected', moves: 2 } };
  contrasts(gravityChoiceRationale, facts, { ...facts, unknownEdit: false }, /whether.*block may reverse/, /earlier return supports.*inversion/);
  contrasts(gravityChoiceRationale, { ...facts, edit: 'on', danger: 3 }, { ...facts, edit: 'remove' }, /solid ceiling may prevent.*hazard/, /tile blocks.*safe landing.*removal/);
  for (const variant of [{ edit: 'spread' }, { edit: undefined, frontier: true }, { edit: undefined, landing: 0 },
    { edit: undefined, landing: 2 }]) rendered(gravityChoiceRationale({ ...facts, ...variant }, evidence));
  const noRowGain = rendered(gravityChoiceRationale({ ...facts, edit: undefined, landing: 0, routeBasis: { kind: 'exit', moves: 1, rows: 0 } }, evidence));
  assert.doesNotMatch(noRowGain, /reduces.*0 rows/);
});

test('surface routes explain observed context, route cost and a still unknown crossing', () => {
  const facts: SurfaceChoiceFacts = { kind: 'probe', from: [1, 2], target: [3, 2], expected: null, route: ['ACTION4'], remaining: 3, model: {},
    goal: false, preferred: false, probeChoice: { crossings: 3, tied: 2, preferred: 1, reversals: 1 } };
  contrasts(surfaceChoiceRationale, facts, { ...facts, preferred: true, preferredContext: true }, /minimizes.*cost.*return crossing counts 4 additional moves/, /earlier crossings revealed.*following floor/);
  contrasts(surfaceChoiceRationale, { ...facts, goal: true, probe: { focus: [3, 2] } }, { ...facts, kind: 'linked' }, /whether.*crossing may connect/, /earlier crossing confirmed/);
  for (const variant of [{ kind: 'initial' as const, contact: true }, { kind: 'initial' as const, gate: true, targetVisible: true },
    { kind: 'initial' as const, gate: true, nearRememberedTarget: false }, { kind: 'initial' as const, floor: false },
    { kind: 'move' as const, goal: true }]) rendered(surfaceChoiceRationale({ ...facts, ...variant }, evidence));
});

test('contact routes distinguish unmeasured rhythms, required transfer and periodic carrying', () => {
  const facts: ContactChoiceFacts = { kind: 'periodic', selecting: false, contact: false, known: false, timed: false, pendingRhythms: 2,
    before: { actor: 1 }, expected: { actor: 2 }, plan: [], controls: {}, targets: [8], remaining: 5, model: {} };
  contrasts(contactChoiceRationale, facts, { ...facts, timed: true, known: true, automatic: 1 }, /2 fronts lack.*cycle.*reach/, /measured cycle predicts.*extension.*front may carry/);
  contrasts(contactChoiceRationale, { ...facts, kind: 'pair', contact: true }, { ...facts, kind: 'pair', contact: true, known: true }, /separator blocks.*test.*transfer/, /earlier contact confirmed.*move/);
  for (const variant of [{ kind: 'pair' as const, selecting: true },
    { kind: 'pair' as const, milestone: 'contact' as const },
    { kind: 'contact_route' as const, contact: true, payload: true, known: true }]) rendered(contactChoiceRationale({ ...facts, ...variant }, evidence));
  for (const milestone of ['selection', 'automatic', 'goal'] as const) {
    assert.equal(contactChoiceRationale({ ...facts, timed: true, milestone }, evidence), undefined,
      'a named plan milestone alone is not a causal reason');
  }
});

test('pressure changes name the later gate consumer and the release obligation before meeting', () => {
  const field: PressureField = { width: 6, height: 3, unit: 1, origin: [0, 0], floor: 0, paint: 1,
    terrain: Array(18).fill(0), relations: [{ ink: 2, plates: [1], gates: [4, 10] }],
    gateOf: Array.from({ length: 18 }, (_, cell) => [4, 10].includes(cell) ? 0 : -1) };
  const path: PressureStep[] = [
    { command: 'ACTION4', positions: [1, 3], changes: [0], gateCrossings: [] },
    { command: 'ACTION4', positions: [1, 4], changes: [], gateCrossings: [0] },
    { command: 'ACTION4', positions: [1, 5], changes: [], gateCrossings: [] },
    { command: 'ACTION2', positions: [7, 11], changes: [0], gateCrossings: [] },
    { command: 'ACTION2', positions: [13, 17], changes: [], gateCrossings: [] },
    { command: 'ACTION4', positions: [14, 16], changes: [], gateCrossings: [] },
    { command: 'ACTION4', positions: [15, 15], changes: [], gateCrossings: [] },
  ];
  const saved = structuredClone(path);
  const opening = pressureChoiceDependency(field, [0, 3], path, 0);
  const release = pressureChoiceDependency(field, [0, 3], path, 3);
  assert.deepEqual(opening, { kind: 'crossing', plate: [1, 0], gate: [4, 0], member: 1, commands: 2 });
  assert.deepEqual(release, { kind: 'release', plate: [1, 0], member: 0, meeting: [3, 2], unusedUntil: 'meeting', commands: 4 });
  const facts: CoupledChoiceFacts = { kind: 'pressure', input: 'ACTION4', previous: [0, 3], projected: [1, 3], route: path,
    remaining: path.length, changed: 0, intendedOpen: true, knownGate: false, passageDependency: opening };
  contrasts(coupledChoiceRationale, facts, { ...facts, intendedOpen: false, passageDependency: release },
    /projected crossing.*passage.*after 2 commands.*occupancy.*may open/, /meeting.*departure.*suffix does not use.*may release/);
  assert.doesNotMatch(rendered(coupledChoiceRationale({ ...facts, intendedOpen: false, passageDependency: release }, evidence)), /crossed|confirmed/,
    'a future route dependency cannot claim an observed previous crossing');
  const noConsumer = path.map(step => ({ ...step, gateCrossings: [] }));
  assert.equal(pressureChoiceDependency(field, [0, 3], noConsumer, 0), undefined);
  const meetingOnPlate = path.map((step, index) => index === path.length - 1 ? { ...step, positions: [1, 1] as const } : step);
  assert.equal(pressureChoiceDependency(field, [0, 3], meetingOnPlate, 3), undefined);
  assert.deepEqual(path, saved, 'copying the consumer must not alter the retained path');
});

test('parking is justified by the next contact or a footprint consumed by another contributor', () => {
  const initial = { selected: 0, pieces: [point(0, 0), point(4, 1)] };
  const pose = (x: number, other: NativePoint, selected = 0) => ({ selected, pieces: [point(x, 0), other] });
  const path = [
    { input: 'ACTION4', position: pose(1, point(4, 1)) },
    { input: 'ACTION4', position: pose(2, point(4, 1)) },
    { input: 'ACTION6', position: pose(2, point(4, 1), 1) },
    { input: 'ACTION3', position: pose(2, point(3, 1), 1) },
    { input: 'ACTION1', position: pose(2, point(3, 0), 1) },
    { input: 'ACTION3', contact: 0, position: pose(0, point(3, 0), 1) },
  ];
  const targets = [[point(0, 0)], [point(3, 0)]], footprints = [[point(0, 0)], [point(0, 0)]];
  const contact = contactChoiceDependency(initial, path, 0, targets, footprints);
  assert.equal(contact?.kind, 'contact');
  const clearancePath = [...path.slice(0, 3), { input: 'ACTION3', position: pose(2, point(0, 0), 1) }];
  const clearance = contactChoiceDependency(initial, clearancePath, 0, targets, footprints);
  assert.equal(clearance?.kind, 'clearance');
  const facts: ContactChoiceFacts = { kind: 'pair', selecting: false, contact: false, known: false, milestone: 'selection',
    before: initial, expected: path[0]!.position, plan: path, controls: {}, targets, remaining: path.length, model: {}, dependency: contact };
  contrasts(contactChoiceRationale, facts, { ...facts, dependency: clearance },
    /projected contact.*requires.*receiving piece.*prepare.*recipient/, /selected piece occupies.*block.*required placement.*clear.*passage/);
  const noConsumer = path.slice(0, 3);
  assert.equal(contactChoiceDependency(initial, noConsumer, 0, targets, footprints), undefined);
  assert.equal(contactChoiceRationale({ ...facts, dependency: undefined }, evidence), undefined);
});

test('a final fitting move needs a missing compatible placement and a decreasing measured offset', () => {
  const initial = { selected: 0, pieces: [point(0, 0), point(5, 0)] };
  const path = [1, 2, 3].map(x => ({ input: 'ACTION4', position: { selected: 0, pieces: [point(x, 0), point(5, 0)] } }));
  const targets = [[point(3, 0)], [point(5, 0)]], footprints = [[point(0, 0)], [point(0, 0)]];
  const dependency = contactChoiceDependency(initial, path, 0, targets, footprints);
  assert.deepEqual(dependency, { kind: 'fit', subject: 0, from: [0, 0], to: [1, 0], target: [3, 0],
    distanceBefore: 3, distanceAfter: 2, fittedOthers: 1 });
  const facts: ContactChoiceFacts = { kind: 'pair', selecting: false, contact: false, known: false, milestone: 'goal',
    before: initial, expected: path[0]!.position, plan: path, controls: {}, targets, remaining: path.length, model: {}, dependency };
  contrasts(contactChoiceRationale, facts, { ...facts, known: true },
    /matching opening.*lacks.*selected piece.*may reduce.*3 pixels.*2 pixels.*preserves 1 matching placement/,
    /matching opening.*can reduce.*3 pixels.*2 pixels/);
  const detour = [{ input: 'ACTION3', position: { selected: 0, pieces: [point(-1, 0), point(5, 0)] } }, ...path];
  assert.equal(contactChoiceDependency(initial, detour, 0, targets, footprints), undefined,
    'moving away needs an obstruction or a different consumer; the goal alone does not justify it');
  const interrupted = [path[0]!,
    { input: 'ACTION6', position: { selected: 1, pieces: [point(1, 0), point(5, 0)] } },
    { input: 'ACTION6', position: path[0]!.position }, ...path.slice(1)];
  assert.deepEqual(contactChoiceDependency(initial, interrupted, 0, targets, footprints), dependency,
    'a selection does not erase the measured contribution to the final compatible placement');
  assert.equal(contactChoiceDependency(initial, interrupted, 0, [[point(4, 0)], targets[1]!], footprints), undefined,
    'the retained endpoint must fit the actual compatible target, not just any closer position');
});

test('a periodic approach binds the retained arrival to the measured phase and extension command', () => {
  const pose = (actor: number, phase: number) => ({ actor, sources: [21], phases: [phase] });
  const route: PeriodicContactRoute = { epoch: 1, step: 1, origin: [0, 0], size: [10, 5], field: Array(50).fill(0), goal: 29,
    actorInk: 1, actorMarker: 2, sources: [{ size: [2, 1], axis: 0, inks: [3, 4] }],
    calibration: { pitch: 1, band: 5, steps: 2, evidence: earlier }, splits: [1],
    rhythms: [{ side: 0, period: 4, reach: 2 }], pose: pose(25, 1), evidence: [earlier], observedControls: { ACTION3: earlier, ACTION4: earlier },
    stopped: false, samples: 4 };
  const path: PeriodicContactMove[] = [
    { direction: ['ACTION3', -1, 0], pose: pose(24, 2), contact: null, automatic: [] },
    { direction: ['ACTION3', -1, 0], pose: pose(23, 3), contact: null, automatic: [] },
    { direction: ['ACTION4', 1, 0], pose: pose(25, 0), contact: null, automatic: [0] },
  ];
  const window = periodicChoiceWindow(route, path, 0);
  assert.deepEqual(window, { source: 0, at: [1, 2], period: 4, phase: 1, extensionAfter: 3, arrivalAfter: 2, stance: [3, 2], landing: [5, 2], reach: 2 });
  const facts: ContactChoiceFacts = { kind: 'periodic', selecting: false, contact: false, known: true, timed: true, milestone: 'automatic',
    before: route.pose, expected: path[0]!.pose, plan: path, controls: route.observedControls, targets: [route.goal], remaining: path.length, model: route,
    extensionWindow: window };
  const changedRoute = { ...route, rhythms: [{ side: 0 as const, period: 5, reach: 2 }], pose: pose(25, 2) };
  contrasts(contactChoiceRationale, facts, { ...facts, extensionWindow: periodicChoiceWindow(changedRoute, path, 0) },
    /extension.*every 4 commands.*observation follows 1 command.*after 3 commands.*after 2 commands.*may carry/, /extension.*every 5 commands.*observation follows 2 commands.*after 3 commands/);
  assert.equal(periodicChoiceWindow({ ...route, pose: pose(25, 2) }, path, 0), undefined,
    'a mismatched phase cannot borrow the old extension claim');
});

test('a marker press retains its alignment contribution and the obstruction without that contribution', () => {
  const memory = { scene: { base: { marker: point(2, 2), bodies: [[0, 3, 0, 4], [1, 6, 2, 6]] as const },
    target: point(4, 4), divider: [3, 0, 4, 2] as const, field: [0, 0, 20, 20] as const },
    measured: [{ expand: 0 as const, shift: point(0, 2), side: 3 as const, carried: [], evidence: [earlier] },
      { expand: 0 as const, shift: point(2, 0), side: 2 as const, carried: [], evidence: [earlier] }], lengths: [0, 0],
    route: [{ index: 0, delta: 1 as const }, { index: 1, delta: 1 as const }] };
  const dependency = gaugeMarkerDependency(memory);
  assert.equal(dependency?.omission, 'divider');
  assert.equal(dependency?.blockedAfter, 1);
  const clear = gaugeMarkerDependency({ ...memory, scene: { ...memory.scene, divider: [12, 0, 13, 2] } });
  assert.equal(clear?.omission, 'misaligned');
  const facts: GaugeChoiceFacts = { kind: 'route', before: memory.scene.base, expected: null, route: memory.route, remaining: 2,
    blocked: [], target: memory.scene.target, markerDependency: dependency };
  contrasts(gaugeChoiceRationale, facts, { ...facts, markerDependency: clear },
    /requires 2 horizontal pixels and 2 vertical pixels.*supply 0 horizontal pixels and 2 vertical pixels.*obstruction.*separator.*without.*current press/,
    /suffix may leave the mark without.*current press.*row 3, column 5/);
  assert.equal(gaugeMarkerDependency({ ...memory, route: memory.route.slice(0, 1) }), undefined,
    'a route which does not satisfy the marker cannot certify omission necessity');
  const noContribution = { ...memory, measured: [{ ...memory.measured[0]!, shift: point(0, 0) }, memory.measured[1]!],
    scene: { ...memory.scene, target: point(4, 2), divider: [12, 0, 13, 2] as const } };
  assert.equal(gaugeMarkerDependency(noContribution), undefined,
    'an omission which still reaches the target is not promoted into a necessary press');
});

test('clearance alignment uses the native footprint guard and refuses an incomplete selected route', () => {
  const layout: ClearanceLayout = { field: [0, 0, 12, 5], targets: [{ at: [4, 1], marks: [], body: 0, amount: 1 }], quantum: 2, capInk: 8, markerInk: 9,
    bodies: [{ box: [1, 1, 3, 1], ink: 1, cap: null, axis: 0, sign: 1, marker: [2, 1], parent: null,
      buttons: [{ point: [0, 0], box: [0, 0, 0, 0] }, { point: [1, 0], box: [1, 0, 1, 0] }] }] };
  const route = [{ body: 0, delta: 1 as const }];
  const dependency = clearanceChoiceDependency(layout, [0], route);
  assert.equal(dependency?.omission, 'misaligned');
  assert.deepEqual(dependency?.suppliedShift, [2, 0]);
  const facts: GaugeChoiceFacts = { kind: 'clearance', before: layout, expected: null, route, remaining: 1, blocked: [],
    target: layout.targets[0], markerDependency: dependency };
  assert.match(rendered(gaugeChoiceRationale(facts, evidence)), /alignment.*requires 2 horizontal pixels.*measured effect.*can supply 2 horizontal pixels/);
  assert.equal(clearanceChoiceDependency({ ...layout, targets: [{ ...layout.targets[0]!, at: [6, 1] }] }, [0], route), undefined);
  assert.equal(clearanceChoiceDependency({ ...layout, field: [0, 0, 4, 5] }, [0], route), undefined,
    'an out-of-field selected footprint cannot become the witness for an explanatory omission');
});

test('turning dependencies preserve a future turn hypothesis and its native obstruction guard', () => {
  const button = { box: [0, 24, 2, 26] as const, at: [1, 25] as const };
  const buttons = { extend: button, retract: button, turn: button };
  const layout: TurningLayout = { field: [0, 0, 29, 23], width: 30, obstacles: Array(24).fill('.'.repeat(30)),
    quantum: 3, floor: 0, capInk: 1, markerInk: 2, segments: [
      { ink: 3, pivot: [12, 20], direction: [0, -1], length: 5, buttons },
      { ink: 4, pivot: [12, 14], direction: [1, 0], length: 5, buttons },
      { ink: 5, pivot: [18, 14], direction: [0, 1], length: 5, buttons },
    ], marker: [18, 17], target: [15, 5], marks: [] };
  const pose = initialTurningPose(layout), route = [{ body: 0, operation: 'extend' as const }, { body: 1, operation: 'turn' as const }];
  const conditional = turningChoiceDependency(layout, pose, route, 1, false);
  const measured = turningChoiceDependency(layout, pose, route, 1, true);
  assert.equal(conditional?.omission, 'misaligned');
  assert.equal(conditional?.conditional, true);
  assert.deepEqual(conditional?.without, [15, 8]);
  const facts: GaugeChoiceFacts = { kind: 'turning', operation: 'extend', directionKnown: false, before: pose, expected: null,
    route, remaining: 2, blocked: [], target: layout.target, markerDependency: conditional };
  contrasts(gaugeChoiceRationale, facts, { ...facts, directionKnown: true, markerDependency: measured },
    /projected effect.*may supply/, /measured effect.*can supply/);
  const obstacles = [...layout.obstacles];
  obstacles[4] = '.'.repeat(15) + '#' + '.'.repeat(14);
  assert.equal(turningChoiceDependency({ ...layout, obstacles }, pose, route, 1, true), undefined);
});

test('framed motifs name the mismatched property and reserve does not become an invented reachability claim', () => {
  const facts: FramedChoiceFacts = { kind: 'cycle', purpose: 'test_color', input: 'ACTION4', contact: false,
    known: { shape: false, color: false, rotation: false }, current: { ink: 1 }, target: { ink: 2 }, step: {}, model: {}, reserve: 5, distance: 3, index: 0 };
  contrasts(framedChoiceRationale, facts, { ...facts, purpose: 'test_shape' }, /current color does not match.*exit.*may change.*color/, /current shape does not match.*exit.*may change.*shape/);
  contrasts(framedChoiceRationale, facts, { ...facts, known: { ...facts.known, color: true } }, /whether.*contact may change/, /earlier return supports/);
  const insufficient = rendered(framedChoiceRationale({ ...facts, distance: 8 }, evidence));
  assert.match(insufficient, /8 required moves exceed 5 available moves.*requires.*refill/);
  assert.doesNotMatch(insufficient, /8 required moves are at most/);
  for (const variant of [{ purpose: 'exit' }, { purpose: 'recharge' }, { purpose: 'control' }, { purpose: 'contact', inset: true },
    { purpose: 'contact', contact: true }, { purpose: 'contact' }, { purpose: 'discover_exit', revealEstimate: 9 },
    { purpose: 'transport', band: true }, { tracking: { role: 'shape', visits: 0, candidates: 3 } }]) rendered(framedChoiceRationale({ ...facts, ...variant }, evidence));
});

test('recorded support reasons use the contact comparison, measured pulse and withdrawal test', () => {
  const facts: ReplayChoiceFacts = { kind: 'recorded', intention: 'move', input: 'ACTION4', changed: 3, remaining: 3,
    current: [1, 2], expected: [2, 2], destination: [4, 2], route: [], history: {}, contactChoice: { moves: 3, alternative: 5, considered: 3, reachable: 2 } };
  contrasts(replayChoiceRationale, facts, { ...facts, contactChoice: { ...facts.contactChoice!, alternative: 3 } }, /3 moves are less than 5 moves/, /3 moves equal 3 moves/);
  contrasts(replayChoiceRationale, { ...facts, intention: 'commit', pendingPulse: { tick: 2, ref: earlier } }, { ...facts, intention: 'commit' }, /contact at pixel \(5, 3\) produced.*signal.*preserves.*timing/, /contact at pixel \(5, 3\) changed 3 remote pixels.*preserves.*contact/);
  contrasts(replayChoiceRationale, { ...facts, kind: 'legacy', contactChoice: undefined, restored: false }, { ...facts, kind: 'legacy', contactChoice: undefined, restored: true },
    /departure can distinguish/, /departure restored.*whether.*contact.*may repeat/);
  for (const variant of [{ intention: 'replay' as const }, { intention: 'probe' as const, untested: ['ACTION4', 'ACTION5'] },
    { crossing: { entry: [4, 2] }, crossingTick: 6 }, { pulseProbe: true }, { shiftBlock: point(3, 3) },
    { support: { index: 1, tick: 5, atStep: 4, timedShift: true } }, { contactChoice: undefined, completed: true },
    { contactChoice: undefined }]) rendered(replayChoiceRationale({ ...facts, ...variant }, evidence));
  const timedSupport = rendered(replayChoiceRationale({ ...facts, support: { index: 1, tick: 11, atStep: 8, timedShift: true } }, evidence));
  assert.match(timedSupport, /at step 8.*at step 11/);
  assert.doesNotMatch(timedSupport, /on 8 steps|on 11 steps|action 11/);
});

test('remote support changes name safe support, measured phases and the refusal that changed the route', () => {
  const facts: RemoteChoiceFacts = { kind: 'initial', operation: 'control', probe: true, current: [1, 1], step: {}, model: {}, route: [], remaining: 2,
    unmeasured: 2, matchingRegion: true };
  contrasts(remoteChoiceRationale, facts, { ...facts, probe: false, changes: [{ wasSupported: false, isSupported: true }] }, /first among 2 unmeasured controls.*may change/, /earlier return confirmed.*prepare.*later landing.*1 supported cell/);
  contrasts(remoteChoiceRationale, { ...facts, kind: 'carried', operation: 'walk', carried: true },
    { ...facts, kind: 'carried', operation: 'walk', carried: true, refused: { from: point(1, 1), landing: point(2, 1), observationRef: earlier } },
    /placed support covers.*complete footprint/, /earlier return contradicted.*new route excludes.*refused move/);
  for (const variant of [{ operation: 'trial' as const }, { operation: 'grip' as const }, { operation: 'portal' as const, knownTransfer: false },
    { operation: 'portal' as const, knownTransfer: true }, { operation: 'button' as const, held: true, expectedTool: point(4, 2) },
    { operation: 'button' as const, approachesGrip: true }, { operation: 'button' as const },
    { kind: 'phased' as const, sampled: 2 }, { operation: 'walk' as const, acquisition: { at: [4, 3] } },
    { operation: 'walk' as const, laterLanding: [4, 3] }, { operation: 'walk' as const }]) rendered(remoteChoiceRationale({ ...facts, ...variant }, evidence));
  const observedPad = rendered(remoteChoiceRationale({ ...facts, operation: 'portal', knownTransfer: true }, evidence));
  assert.match(observedPad, /earlier return confirmed.*actor.*paired pads and the actor occupies/);
  assert.doesNotMatch(observedPad, /so the earlier return confirmed/);
  assert.doesNotMatch(rendered(remoteChoiceRationale({ ...facts, kind: 'phased', sampled: 1, changes: [] }, evidence)), /supplies 0 supported cells/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { contactProject, edgeKey, type Board } from '../src/sic/contact-frontier-search.ts';
import { contactDecisionPremises, type FrontierContact } from '../src/sic/contact-frontier.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { newPreviewLearning, observePreviewBindings, visualLayout } from '../src/sic/witnessed-preview-transfer.ts';
import { exposedUnderParts } from '../src/sic/controlled-parts.ts';
import { offerMechanism, finishMechanism, type MechanismTrial } from '../src/sic/reconfigure-local-mechanism.ts';
import { plansForWitnessedSubjects } from '../src/sic/plan-witnessed-mechanism.ts';
import { newLocalProgress } from '../src/sic/local-progress.ts';
import { newOccupancyMemory } from '../src/sic/occupancy-programs.ts';
import { initialMemory, type Experiment } from '../src/sic/preparation-experiments.ts';
import { offerTerritory, recordTerritory, newTerritorialMemory } from '../src/sic/pursue-territory.ts';
import { territorialMaps } from '../src/sic/controllable-territory.ts';
import { imaginedPlacements } from '../src/sic/imagine-territory-placement.ts';
import { passengerProject } from '../src/sic/passenger-transport.ts';
import type { XY } from '../src/sic/access-terrain.ts';

const observationRef = 'physical:epoch:1:revision:20:frame:abcdef';
function explain(experiment: Experiment, current = observationRef, offset = 0) {
  const raw = preparedChoiceRationale(experiment, offset, [current]);
  assert.ok(raw);
  const choice = captureChoiceRationale(raw, { observationRef: current, level: 1, sequence: 20, stepIndex: offset });
  assert.ok(choice, raw.criterion);
  const why = resolutionSentence(choice.clause, [], choice);
  assert.ok(why);
  assert.notEqual(why, resolutionSentence(choice.goal, [], choice));
  return { choice, why };
}
function contact(board: Board, unknown = new Set<string>(), selected?: NonNullable<ReturnType<typeof contactProject>>) {
  const denied = new Set<string>(), project = selected ?? contactProject(board, denied, { maxNodes: 100, maxDepth: 20 }, unknown)!;
  assert.ok(project);
  const model: FrontierContact = { project, step: project.steps[0]!, role: 'object', actor: 'actor', origin: [0, 0], pitch: [2, 2],
    width: board.width, parts: [...board.parts], acquired: false, ref: observationRef, transform: board.transport?.op ?? null,
    terrain: null, previousEntry: null, priorContact: null, decisionPremises: contactDecisionPremises(board, project, denied) };
  return { model, experiment: { phase: 'frontierContact', a: project.steps[0]!.op, b: project.steps[0]!.op,
    rule: 'source-selected-contact', refs: [], contactProject: model } as unknown as Experiment };
}
const supportBoard = (): Board => ({ width: 7, height: 3, floor: new Set([7, 8, 9, 11, 12]), goals: [12],
  actor: 7, parts: [9], roles: ['object'], pivotIndex: -1,
  motors: [{ op: 'ACTION4', delta: 1 }, { op: 'ACTION3', delta: -1 }] });

test('contact source retains the opposing stance, empty landing and correct final object position', () => {
  const board = supportBoard(), { model, experiment } = contact(board);
  assert.equal(model.project.purpose, 'test_support');
  const push = model.project.steps.find(step => step.role)!;
  assert.equal(push.to, 9); assert.equal(push.placed, 10);
  assert.deepEqual(model.decisionPremises?.[1], { actor: 8, object: 9, objectDestination: 10, oppositeStance: true,
    destinationFree: true, destinationOnFloor: false, connectsRegions: true, refusalExcluded: true, supportPrerequisite: null });
  const why = explain(experiment).why;
  assert.match(why, /behind the movable object/);
  assert.match(why, /gap divides 2 regions/);
  assert.match(why, /object moves to row 2, column 4/);
  assert.doesNotMatch(why, /object moves to row 2, column 3/);
  assert.equal(contactProject(board, new Set([edgeKey(8, 'ACTION4', [9])]), { maxNodes: 100, maxDepth: 20 }), null);
});

test('changing the public gap changes the causal premise, not just the destination label', () => {
  const support = contact(supportBoard());
  const ordinary = contact({ ...supportBoard(), goals: [], floor: new Set([7, 8, 9, 10, 11, 12]) }, new Set(['object']));
  const a = explain(support.experiment).why, b = explain(ordinary.experiment).why;
  assert.match(a, /gap divides 2 regions/);
  assert.match(b, /occupies the required landing/);
  assert.doesNotMatch(b, /foothold/);
  assert.equal(ordinary.model.project.selection?.criterion, 'shortest_contact');
  assert.match(b, /minimizes the length of the approach/);
  assert.notEqual(a, b);
});

test('the executed physical push distinguishes a gap support from freeing an occupied landing', () => {
  const gap = contact(supportBoard());
  const floor = contact({ ...supportBoard(), goals: [], floor: new Set([7, 8, 9, 10, 11, 12]) }, new Set(['object']));
  const gapIndex = gap.model.project.steps.findIndex(step => !!step.role);
  const floorIndex = floor.model.project.steps.findIndex(step => !!step.role);
  assert.ok(gapIndex >= 0 && floorIndex >= 0);
  const support = explain(gap.experiment, observationRef, gapIndex);
  const displacement = explain(floor.experiment, observationRef, floorIndex);
  assert.equal(support.choice.criterion, 'prepared.prepare_boundary_support');
  assert.equal(displacement.choice.criterion, 'prepared.prepare_object_displacement');
  assert.match(support.why, /gap divides 2 regions.*placed object may form.*foothold/);
  assert.match(displacement.why, /object at row 2, column 3 blocks the required landing/);
  assert.match(support.why, /free landing beyond.*current position/);
  assert.match(displacement.why, /contact from row 2, column 2 to check whether the object moves to the free square at row 2, column 4/);
  assert.doesNotMatch(displacement.why, /minimizes|shortest|foothold/);
  assert.notEqual(support.why, displacement.why);
  assert.equal((support.choice.facts.premise as any).connectsRegions, true);
  assert.equal((displacement.choice.facts.premise as any).destinationOnFloor, true);
});

test('a contact choice is immutable when the later board or search receipt changes', () => {
  const { experiment, model } = contact(supportBoard());
  const before = explain(experiment);
  model.project.steps[1]!.placed = 12;
  model.decisionPremises![1]!.connectsRegions = false;
  assert.equal(resolutionSentence(before.choice.clause, [], before.choice), before.why);
  assert.equal((before.choice.facts.nextContact as any).placed, 10);
});

test('an isolated passenger transfer retains the cargo source and explains the pushes it enables', () => {
  const scene = ['###########', '###....#..#', '###....#..#', '#p.c...#.g#', '###.s..#..#', '###....#..#', '###########'];
  const width = scene[0]!.length, cells = [...scene.join('')];
  const board: Board = { width, height: scene.length, floor: new Set(cells.flatMap((v, i) => v === '#' ? [] : [i])),
    goals: [cells.indexOf('g')], actor: cells.indexOf('s'), parts: [cells.indexOf('c'), cells.indexOf('p')],
    roles: ['axis', 'cargo'], pivotIndex: 0, motors: [{ op: 'right', delta: 1 }, { op: 'up', delta: -width },
      { op: 'left', delta: -1 }, { op: 'down', delta: width }],
    transport: { op: 'exchange', land: (from, axis) => {
      if (from === axis || Math.floor(from / width) !== Math.floor(axis / width)) return null;
      const column = 2 * (axis % width) - from % width;
      return column >= 0 && column < width ? axis - axis % width + column : null;
    } } };
  const project = passengerProject(board, 1, undefined, at => at === width * 3 + 7, new Set(), { maxNodes: 500, maxDepth: 36 })!;
  const source = contact(board, new Set(), project);
  assert.equal(project.purpose, 'test_passenger');
  assert.equal(source.model.decisionPremises![0]!.object, cells.indexOf('p'));
  assert.equal(source.model.decisionPremises![0]!.oppositeStance, false);
  const why = explain(source.experiment).why;
  assert.match(why, /distinguishes the motion of the object from the motion of the actor/);
  assert.match(why, /projected actor stays in place/);
  assert.match(why, /enables 4 reachable pushes/);
  assert.doesNotMatch(why, /contact moves|behind the movable object|object occupies the required landing/);
});

const controls = ['MOVE_A', 'MOVE_B', 'MOVE_C', 'MOVE_D', 'FIRE'];
const peer: XY = [17, 9];
async function mechanismFrame(level: number, revision: number, p: XY, c: XY, r: XY | null) {
  const rows = Array.from({ length: 14 }, () => Array<number>(22).fill(2));
  for (let y = 3; y <= 9; y++) for (let x = 2; x <= 18; x++) if (x <= 8 || x >= 12) rows[y]![x] = 7;
  for (const at of [p, peer]) rows[at[1]]![at[0]] = 9;
  rows[c[1]]![c[0]] = 4;
  if (r) rows[r[1]]![r[0]] = 6;
  const o = await measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows),
    level, levels_completed: level - 1, state: 'LIVE', available_action_refs: controls }, revision, 'prepared-physical');
  return { o, rows, v: visualLayout(o, rows) };
}
const half = (p: readonly number[]): XY => [p[0]! / 2, p[1]! / 2];
async function witnessedMechanism() {
  const learning = newPreviewLearning(), c: XY = [5, 6];
  let revision = 0;
  async function step(p: XY, to: XY, op: string, indicator: XY | null = null) {
    const b = await mechanismFrame(1, ++revision, p, c, indicator), a = await mechanismFrame(1, ++revision, to, c, null);
    observePreviewBindings(learning, b.o, a.o, b.v, a.v, op);
    exposedUnderParts(learning, b.o, a.o, b.rows, a.rows, b.v, a.v);
  }
  await step([3, 6], [4, 6], 'MOVE_A'); await step([4, 6], [3, 6], 'MOVE_B');
  await step([4, 5], [4, 6], 'MOVE_C'); await step([4, 6], [4, 5], 'MOVE_D');
  await step([4, 6], [6, 6], 'FIRE', [6, 6]); await step([3, 6], [7, 6], 'FIRE', [7, 6]);
  const before = await mechanismFrame(1, ++revision, [3, 5], c, null), current = await mechanismFrame(1, ++revision, [4, 5], c, null);
  observePreviewBindings(learning, before.o, current.o, before.v, current.v, 'MOVE_A');
  exposedUnderParts(learning, before.o, current.o, before.rows, current.rows, before.v, current.v);
  const memory = initialMemory(1); memory.previewLearning = learning;
  memory.localProgress = newLocalProgress(); memory.occupancy = newOccupancyMemory();
  const experiment = offerMechanism(memory, 0, current.o, current.rows, new Set(controls), null)!;
  assert.ok(experiment?.mechanism);
  return { memory, current, experiment, trial: experiment.mechanism! };
}
function activeOnly(trial: MechanismTrial) {
  const m = initialMemory(1); m.occupancy = newOccupancyMemory(); m.localProgress = newLocalProgress();
  m.localProgress.active = trial; return m;
}

test('mechanism source retains every compared score, its physical factors and actual selected command', async () => {
  const { memory, current, experiment, trial } = await witnessedMechanism();
  const candidates = plansForWitnessedSubjects(memory, current.o, current.rows, new Set(controls)).filter(({ plan }) => plan.arrival && plan.home > 1);
  assert.ok(candidates.length > 1);
  assert.equal(trial.selection?.compared.length, candidates.length);
  assert.equal(trial.selection!.rank, Math.max(...candidates.map(row => row.rank)));
  assert.equal(trial.plan.rankBasis?.criterion, 'witnessed_preview_access');
  assert.equal(trial.plan.rankBasis?.factors.otherSurface, true);
  assert.equal(experiment.b, trial.plan.steps[0]!.op);
  const why = explain(experiment, current.o.observation_ref).why;
  assert.match(why, /outside the current region/);
  assert.match(why, /contact|alignment/);
  assert.ok(explain(experiment, current.o.observation_ref).choice.evidence.some(ref => trial.plan.witnessRefs!.includes(ref)));
});

test('read uses an actually matching indicator; a different indicator blocks the same prepared read', async () => {
  const { trial } = await witnessedMechanism(), index = trial.plan.steps.findIndex(step => step.stage === 'read');
  assert.ok(index >= 0);
  const step = trial.plan.steps[index]!, expected: XY = [step.to[0] + (trial.plan.indicatorOffset?.[0] ?? 0), step.to[1] + (trial.plan.indicatorOffset?.[1] ?? 0)];
  const ready = await mechanismFrame(1, 21, half(step.p), half(step.c), half(expected));
  const m = activeOnly({ ...trial, index });
  const proposed = offerMechanism(m, 0, ready.o, ready.rows, new Set(controls), null)!;
  assert.equal(proposed.mechanism?.guard?.indicatorMatched, true);
  const why = explain(proposed, ready.o.observation_ref).why;
  assert.match(why, /current indicator marks the predicted arrival/);
  assert.ok(explain(proposed, ready.o.observation_ref).choice.evidence.includes(ready.o.observation_ref));
  const wrong = await mechanismFrame(1, 21, half(step.p), half(step.c), [3, 8]);
  assert.equal(offerMechanism(activeOnly({ ...trial, index }), 0, wrong.o, wrong.rows, new Set(controls), null), null);
  const prefix = { ...proposed, mechanism: { ...trial, index: 0 } };
  assert.doesNotMatch(explain(prefix, ready.o.observation_ref, index).why, /current indicator marks/);
});

test('only the acquired read return authorizes confirmed use; neither future outcome changes the earlier why', async () => {
  const { trial } = await witnessedMechanism(), index = trial.plan.steps.findIndex(step => step.stage === 'read');
  const step = trial.plan.steps[index]!;
  assert.equal(trial.plan.steps[index + 1]?.stage, 'use');
  const expected: XY = [step.to[0] + (trial.plan.indicatorOffset?.[0] ?? 0), step.to[1] + (trial.plan.indicatorOffset?.[1] ?? 0)];
  const before = await mechanismFrame(1, 21, half(step.p), half(step.c), half(expected));
  const memory = activeOnly({ ...trial, index });
  const selected = offerMechanism(memory, 0, before.o, before.rows, new Set(controls), null)!;
  const prior = explain(selected, before.o.observation_ref);
  const after = await mechanismFrame(1, 22, half(step.to), half(step.placed), null);
  const verified = finishMechanism(memory, selected.mechanism!, before.o, after.o, before.rows, after.rows, step.op);
  assert.equal(verified.matched, true);
  const use = offerMechanism(memory, 0, after.o, after.rows, new Set(controls), null)!;
  const confirmed = explain(use, after.o.observation_ref);
  assert.equal(confirmed.choice.criterion, 'prepared.use_confirmed_access');
  assert.match(confirmed.why, /earlier return confirmed the predicted arrival/);
  assert.ok(confirmed.choice.evidence.includes(after.o.observation_ref));
  const pending = structuredClone(use); delete pending.mechanism!.previousReturn;
  assert.match(explain(pending, after.o.observation_ref).why, /continuation requires the confirmed arrival/);
  assert.notEqual(confirmed.why, explain(pending, after.o.observation_ref).why);
  const refused = activeOnly(selected.mechanism!);
  const noArrival = await mechanismFrame(1, 22, half(step.p), half(step.c), null);
  assert.equal(finishMechanism(refused, selected.mechanism!, before.o, noArrival.o, before.rows, noArrival.rows, step.op).matched, false);
  assert.equal(refused.localProgress!.active, null);
  assert.equal(resolutionSentence(prior.choice.clause, [], prior.choice), prior.why);
  assert.ok(!prior.choice.evidence.includes(after.o.observation_ref));
});

function territoryFixture() {
  const entity = (signature: string, at: XY) => ({ signature, position: at, mask: [[0, 0]], bbox: [...at, ...at], identity_ambiguous: false, area: 1 });
  const o: any = { entities: [entity('p', [3, 2]), entity('r', [1, 3])], frame_hash: 'abcdef', revision: 20, observation_ref: observationRef,
    level_epoch: 1, levels_completed: 0, state: 'LIVE', available_action_refs: ['east', 'south', 'west', 'north', 'slide', 'try'] };
  const rows = Array.from({ length: 5 }, (_, y) => Array.from({ length: 10 }, (_, x) => y >= 1 && y <= 3 && x >= 1 && x <= 8 && (x <= 3 || x >= 6) ? 1 : 0));
  const m = initialMemory(1); m.space.floor.p = { 1: 20 }; m.turns = 8; m.territory = newTerritorialMemory();
  function edge(cmd: string, from: XY, to: XY, part = 'p', fixed?: Record<string, XY>) {
    const moves = String(from) === String(to) ? [] : [{ actor: part, from: from.join(), to: to.join(), dx: to[0] - from[0], dy: to[1] - from[1] }];
    m.edges.push({ cmd, stable: true, ref: m.edges.length + 2, anchors: { [part]: { at: from.join() },
      ...Object.fromEntries(Object.entries(fixed ?? {}).map(([name, at]) => [name, { at: at.join() }])) },
      visibleAfter: [part, ...Object.keys(fixed ?? {})], effect: { moves }, s: 0, t: 0 } as any);
  }
  edge('east', [1, 1], [2, 1]); edge('south', [2, 1], [2, 2]); edge('west', [2, 2], [1, 2]);
  edge('north', [1, 2], [1, 1]); edge('east', [2, 2], [3, 2]); edge('east', [3, 2], [3, 2]);
  return { m, o, rows, edge };
}

test('independent placement source preserves the measured preparation and bare control but keeps transfer hypothetical', () => {
  const { m, o, rows, edge } = territoryFixture();
  edge('slide', [0, 3], [1, 3], 'r', { p: [3, 2] }); edge('try', [3, 2], [3, 2], 'p', { r: [1, 3] });
  const map = territorialMaps(m, o, rows)[0]!;
  const rowsWithControl = imaginedPlacements(m, o, rows, map, new Set(['slide', 'try', 'east']));
  const trial = rowsWithControl.find(row => row.choiceBasis.facts.bareProbe)!;
  assert.ok(trial); assert.equal(trial.choiceBasis.facts.stationaryControl, true);
  const experiment = offerTerritory(m, o, rows, 0, new Set(o.available_action_refs))!;
  assert.ok(experiment?.territorial?.plan.choiceBasis);
  assert.equal(experiment.territorial!.plan.kind, 'imagined_transport');
  const chosen = experiment.territorial!.plan;
  assert.equal(chosen.score, chosen.scoreParts!.beforeLengthPenalty - chosen.scoreParts!.lengthPenalty);
  assert.ok(experiment.territorial!.selection!.compared.length > 1);
  const why = explain(experiment).why;
  assert.match(why, /measured control moved the reference while the actor stayed in place/);
  assert.match(why, /compared command did not move the actor/);
  const pending = structuredClone(experiment); pending.territorial!.cursor = chosen.program.length - 1;
  assert.match(explain(pending).why, /unconfirmed crossing requires a test/);
  assert.doesNotMatch(explain(pending).why, /measured offset/);
  const withoutBare = structuredClone(pending); withoutBare.territorial!.plan.choiceBasis!.facts.bareProbe = false;
  assert.doesNotMatch(explain(withoutBare).why, /compared command did not move/);
  assert.notEqual(explain(pending).why, explain(withoutBare).why);
});

test('a witnessed relative transfer and an analogy produce different reasons before the same boundary test', () => {
  const { m, o, rows } = territoryFixture();
  m.territory!.crossingRecipes = { known: { q: 'try', role: { signature: 'p', fixed: [] }, anchor: 'r', offset: [5, -1], refs: [12], placement: [1, 3] } };
  const experiment = offerTerritory(m, o, rows, 0, new Set(o.available_action_refs))!;
  assert.equal(experiment.territorial?.plan.kind, 'learned_transport');
  assert.deepEqual(experiment.territorial?.plan.choiceBasis?.facts.offset, [5, -1]);
  const measured = explain(experiment);
  assert.match(measured.why, /measured offset of the arrival predicts/);
  assert.match(measured.why, /predicted crossing requires a test/);
  const analogy = structuredClone(experiment);
  analogy.territorial!.plan.kind = 'contact';
  analogy.territorial!.plan.choiceBasis = { criterion: 'reachable_marker_analogy', facts: { sameShape: true, sameSize: false, similarity: 4, proximity: 0.5, peerAnchor: [6, 2] } };
  assert.match(explain(analogy).why, /opposite marks share the same shape/);
  assert.match(explain(analogy).why, /unconfirmed crossing requires a test/);
  assert.notEqual(explain(analogy).why, measured.why);
  analogy.territorial!.plan.choiceBasis!.facts.sameShape = false;
  analogy.territorial!.plan.choiceBasis!.facts.sameSize = true;
  assert.match(explain(analogy).why, /share the same size/);
  m.territory!.crossingRecipes!.known!.offset = [50, 0];
  const unreachable = offerTerritory(m, o, rows, 0, new Set(o.available_action_refs))!;
  assert.notEqual(unreachable.territorial?.plan.kind, 'learned_transport');
  assert.doesNotMatch(explain(unreachable).why, /measured offset of the arrival/);
});

test('actual marker comparison loses its shape cause when the opposite public marker no longer matches', () => {
  const { m, o, rows } = territoryFixture();
  o.entities[1].position = [3, 3]; o.entities[1].bbox = [3, 3, 3, 3];
  o.entities.push({ signature: 'far', position: [6, 3], bbox: [6, 3, 6, 3], mask: [[0, 0]], area: 1, identity_ambiguous: false });
  const sameShape = offerTerritory(m, o, rows, 0, new Set(o.available_action_refs))!;
  assert.equal(sameShape.territorial?.plan.choiceBasis?.criterion, 'reachable_marker_analogy');
  assert.equal(sameShape.territorial?.plan.choiceBasis?.facts.sameShape, true);
  const before = explain(sameShape);
  assert.match(before.why, /opposite marks share the same shape/);
  const changed = structuredClone(o); const far = changed.entities.at(-1);
  far.mask = [[0, 0], [1, 0]]; far.area = 2; far.bbox = [6, 3, 7, 3];
  const different = offerTerritory(m, changed, rows, 0, new Set(o.available_action_refs))!;
  assert.doesNotMatch(explain(different).why, /opposite marks share the same shape/);
  assert.notEqual(explain(different).why, before.why);
});

test('territorial continuation cites the actual marker return without calling it a confirmed crossing', () => {
  const { m, o, rows, edge } = territoryFixture();
  edge('slide', [0, 3], [1, 3], 'r', { p: [3, 2] }); edge('try', [3, 2], [3, 2], 'p', { r: [1, 3] });
  const experiment = offerTerritory(m, o, rows, 0, new Set(o.available_action_refs))!;
  const trial = experiment.territorial!, step = trial.plan.program[trial.cursor]!;
  assert.equal(step.stage, 'displace');
  const after = structuredClone(o); after.revision = 21; after.observation_ref = 'physical:epoch:1:revision:21:frame:abcdee';
  const marker = after.entities.find((row: any) => row.signature === 'r'); marker.position = step.expectedMarker;
  marker.bbox = [...step.expectedMarker!, ...step.expectedMarker!];
  const observed = recordTerritory(m, trial, o, after);
  assert.equal(observed.detail.success, true); assert.equal(observed.detail.crossed, false);
  assert.equal(m.territory!.active?.previousReturn?.markerMatched, true);
  const next = offerTerritory(m, after, rows, 0, new Set(o.available_action_refs))!;
  assert.ok(next);
  const why = explain(next, after.observation_ref);
  assert.match(why.why, /earlier return confirmed the required placement/);
  assert.ok(why.choice.evidence.includes(after.observation_ref));
  assert.doesNotMatch(why.why, /confirmed the crossing/);
});

test('territorial pixel positions are ordinary coordinates, not doubled mechanism centres', () => {
  const { m, o, rows } = territoryFixture();
  const experiment = offerTerritory(m, o, rows, 0, new Set(o.available_action_refs))!;
  const row = structuredClone(experiment);
  row.territorial!.goal.failed = null; row.territorial!.goal.rim = [8, 4];
  assert.match(explain(row).why, /pixel \(9, 5\)/);
  assert.doesNotMatch(explain(row).why, /pixel \(5, 3\)/);
});

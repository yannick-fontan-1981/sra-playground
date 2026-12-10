import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import {
  captureChoiceRationale as captureReason, chartChoiceRationale, descentChoiceRationale, jumpChoiceRationale,
  metricChoiceRationale, replenishmentChoiceRationale, supportChoiceRationale, survivalChoiceRationale,
  type CaptureChoiceFacts, type ChartChoiceFacts, type DescentChoiceFacts, type JumpChoiceFacts,
  type MetricChoiceFacts, type ReplenishmentChoiceFacts, type SupportChoiceFacts, type SurvivalChoiceFacts,
} from '../src/sic/choice-progress-rationales.ts';

const current = 'progress-test:epoch:1:revision:4:frame:00000004';
const earlier = 'progress-test:epoch:1:revision:2:frame:00000002';
const evidence = [current, earlier];
const rendered = (choice: ChoiceRationale | undefined) => {
  assert.ok(choice, 'a reviewed construction must retain its selecting facts');
  const captured = captureChoiceRationale(choice, { observationRef: current, sequence: 3, level: 1, stepIndex: 0 });
  assert.ok(captured, `${choice.criterion} must capture before execution`);
  assert.deepEqual(captured.evidence, evidence);
  const sentence = renderSentence(choice.clause, ['#000000', '#ff0000', '#00ff00']);
  assert.equal(resolutionSentence(choice.clause, ['#000000', '#ff0000', '#00ff00'], captured), sentence);
  assert.doesNotMatch(sentence, /undefined|unavailable|NaN/);
  return sentence;
};
function contrasts<T>(compose: (facts: T, refs: readonly string[]) => ChoiceRationale | undefined, a: T, b: T, first: RegExp, second: RegExp) {
  const left = rendered(compose(a, evidence)), right = rendered(compose(b, evidence));
  assert.match(left, first); assert.match(right, second);
  assert.notEqual(left, right, 'changing a decision premise must change the actual Summary reason');
}

test('capture sources distinguish required selection, offered experiment, recoloring and paired exits', () => {
  const f: CaptureChoiceFacts = { selection: true, planned: false, known: false, index: 0, target: [1, 2], focus: [1, 2], victim: null,
    population: 4, sourceInk: 1, exposed: [[3, 2]], pending: [[1, 2], [3, 4]], route: null, routeMethod: 'capture_depth', remaining: 8,
    jumps: {}, goalMatch: false, portalConfirmed: false };
  contrasts(captureReason, f, { ...f, planned: true, route: [{ target: [1, 2] }, { target: [3, 2] }] }, /first.*2 untested pieces.*whether.*selection may reveal/, /next capture requires.*selection may reveal.*count of the captures/);
  contrasts(captureReason, { ...f, selection: false, arrival: [5, 3] }, { ...f, selection: false, arrival: [5, 3], portalConfirmed: true },
    /whether.*landing.*may transfer/, /earlier return supported.*transfer/);
  contrasts(captureReason, { ...f, selection: false, goal: { cell: [1, 2], color: 2, confirmed: false } },
    { ...f, selection: false, goal: { cell: [1, 2], color: 2, confirmed: true } }, /whether.*landing may recolor/, /landing can supply.*required color/);
  for (const value of [{ ...f, selection: false }, { ...f, selection: false, victim: [2, 2] as const },
    { ...f, selection: false, victim: [2, 2] as const, goalMatch: true, goal: { cell: [1, 2] as const, color: 2, confirmed: false } },
    { ...f, selection: false, target: [3, 2] as const, victim: [2, 2] as const, goalMatch: true, goal: { cell: [0, 0] as const, color: 1, confirmed: true } },
    { ...f, selection: false, target: [3, 2] as const, goal: { cell: [1, 2] as const, color: 1, confirmed: true } }]) rendered(captureReason(value, evidence));
});

test('descent explains the opening enabled by removal and preserves the actual score and command comparison', () => {
  const f: DescentChoiceFacts = { input: 'ACTION6', origin: [3, 3], target: [3, 1], endpoint: [3, 1], endpointTile: 'block', drop: true,
    removalKnown: false, movementKnown: true, index: 0, score: 8, commands: 1, scoreBasis: { kind: 'opening', depth: 2, marker: false },
    weights: { marker: 240, lowerMarker: 120, opening: 4, block: 1 }, candidates: [{ score: 8, commands: 1, rejected: false }, { score: 1, commands: 1, rejected: false }], tiles: {}, rejected: [] };
  contrasts(descentChoiceRationale, f, { ...f, target: [4, 3], drop: false, score: 1, scoreBasis: { kind: 'block', depth: 0, marker: false }, candidates: [] },
    /blocks.*required column.*may open.*descent.*reveal.*terrain/, /blocks.*required corridor.*may open.*landing.*enable.*movement/);
  contrasts(descentChoiceRationale, { ...f, input: 'ACTION4', endpointTile: 'target', score: 240, scoreBasis: { kind: 'marker', depth: 0, marker: true } },
    { ...f, input: 'ACTION4', endpointTile: 'block' }, /approach.*visible mark.*240 scores/, /prepare.*test.*removal/);
  rendered(descentChoiceRationale({ ...f, input: 'ACTION4', endpointTile: 'air', score: 128, scoreBasis: { kind: 'opening', depth: 2, marker: true } }, evidence));
  rendered(descentChoiceRationale({ ...f, candidates: [{ score: 8, commands: 2, rejected: false }] }, evidence));
});

test('chart choices distinguish missing link colors, shared directions and tied worst-case routes', () => {
  const f: ChartChoiceFacts = { prerequisite: true, provisional: false, input: 'ACTION4', positions: [[1, 1], [2, 2]], target: [5, 5], targetInk: 1,
    held: [], blocked: ['a'], open: [], visited: [], routes: [[1, 2], [3, 4, 5]], distance: 3, landingOptions: 0, unlocated: true, chart: {}, excluded: [],
    offers: [{ prerequisite: true, target: [5, 5], ink: 1, distance: 3 }, { prerequisite: true, target: [7, 7], ink: 2, distance: 5 }] };
  contrasts(chartChoiceRationale, f, { ...f, prerequisite: false }, /color.*matches.*unverified connection.*slots do not contain.*arrival can test/, /2 possible rooms agree.*Right.*shortest route/);
  contrasts(chartChoiceRationale, f, { ...f, offers: [{ prerequisite: true, target: [7, 7], ink: 2, distance: 3 }] },
    /3 worst-case moves are less than 5 worst-case moves/, /tie uses.*order.*scan/);
  assert.match(rendered(chartChoiceRationale({ ...f, provisional: true }, evidence)), /whether.*adjacent rooms may connect.*unconfirmed passage/);
});

test('ordered supports explain selection as a prerequisite and empty versus wider receiving stacks', () => {
  const f: SupportChoiceFacts = { selection: true, source: 0, destination: 1, target: 2, extent: 5, receiving: null, nextExposed: 7,
    configuration: [[9, 7, 5], [], []], expected: [[9, 7], [5], []], route: [1, 2, 3], traversalOrder: 0,
    traversalOrders: [[0, 1, 2]], stateBound: 2048, depthBound: 8, known: false };
  contrasts(supportChoiceRationale, f, { ...f, receiving: 9, selection: false }, /receiving support is empty.*selects.*top piece.*transfer it/, /width of 5 pixels can fit on the wider piece with a width of 9 pixels.*move the selected piece.*preserve.*widths/);
  contrasts(supportChoiceRationale, f, { ...f, nextExposed: 9 }, /exposes.*7 pixels/, /exposes.*9 pixels/);
  rendered(supportChoiceRationale({ ...f, nextExposed: null }, evidence));
});

test('reinforcement comparisons use command cost first, then terminal survivors and agreement', () => {
  const f: ReplenishmentChoiceFacts = { engage: false, known: false, final: false, selectedInk: 1, selectedType: 0, quota: 1,
    own: [0], enemy: [1, 2], forecast: {}, cost: 3, survivors: 2, offers: 2, buttons: 3, trace: [], followingTypes: [1, 2], hypotheses: {}, remaining: 8,
    candidates: [{ cost: 3, survivors: 2, type: 0, kind: 'assign' }, { cost: 4, survivors: 3, type: 1, kind: 'assign' }] };
  contrasts(replenishmentChoiceRationale, f, { ...f, candidates: [{ cost: 3, survivors: 1, type: 1, kind: 'assign' }] },
    /3 commands are less than 4 commands.*2 equal plans agree/, /3 commands equal 3 commands.*2 remaining pieces exceed 1 remaining piece/);
  contrasts(replenishmentChoiceRationale, { ...f, engage: true, final: true }, { ...f, engage: true, known: true },
    /conditional model.*whether.*encounter may preserve/, /earlier return supported.*interaction.*encounter/);
  rendered(replenishmentChoiceRationale({ ...f, candidates: [] }, evidence));
  rendered(replenishmentChoiceRationale({ ...f, candidates: [], buttons: 1, offers: 1, followingTypes: [] }, evidence));
});

test('survival explains static-position exposure, continuation tradeoffs and guarded separation', () => {
  const f: SurvivalChoiceFacts = { kind: 'exposure', input: 'ACTION4', turns: 4, index: 0, actor: [1, 1], rivals: [[5, 1]], open: ['2,1'], to: [2, 1],
    ranked: [{ input: 'ACTION4', to: [2, 1], immediate: 0.1, cost: 0.2 }, { input: 'ACTION2', to: [1, 2], immediate: 0.3, cost: 0.5 }],
    horizon: 4, discount: 0.45, deadEndCost: 20 };
  contrasts(survivalChoiceRationale, f, { ...f, ranked: [{ ...f.ranked[0]!, immediate: 0.4 }, f.ranked[1]!] },
    /Right reduces.*immediate exposure.*current position.*rivals/, /selected landing has.*higher exposure.*continuation of Right has the lower exposure/);
  contrasts(survivalChoiceRationale, f, { ...f, ranked: [f.ranked[0]!, { ...f.ranked[1]!, cost: 0.2 }] }, /Right reduces the immediate exposure against Down/, /equal cost.*tie uses.*fixed order/);
  rendered(survivalChoiceRationale({ ...f, ranked: [f.ranked[0]!] }, evidence));
  contrasts(survivalChoiceRationale, { ...f, kind: 'corridor', rivalNext: [4, 1], projectedGap: 2, ranked: [] },
    { ...f, kind: 'corridor', rivalNext: [6, 1], projectedGap: 4, ranked: [] }, /1 cell is less than 2 cells.*preserves.*open gap/, /1 cell is less than 4 cells.*preserves.*open gap/);
});

test('indicated jumps retain jump-count, distance and scan-order tie breaks without claiming an exit return', () => {
  const f: JumpChoiceFacts = { prepared: false, known: true, terminal: false, origin: [3, 5], target: [7, 5], exit: [9, 1], face: [1, 0],
    candidates: [{ point: [7, 5], jumps: 3, distance: 4 }, { point: [9, 5], jumps: 5, distance: 6 }],
    route: [[7, 5], [7, 1], [9, 1]], highlight: 1, tried: [], pitch: 2 };
  contrasts(jumpChoiceRationale, f, { ...f, candidates: [f.candidates[0]!, { ...f.candidates[1]!, jumps: 3 }] },
    /3 jumps are less than 5 jumps/, /4 pixels are less than 6 pixels/);
  contrasts(jumpChoiceRationale, f, { ...f, route: null, candidates: [{ ...f.candidates[0]!, jumps: null }, { ...f.candidates[1]!, jumps: null }] },
    /visible arrows suggest.*route/, /arrival tests.*direction.*next arrow/);
  for (const value of [{ ...f, terminal: true }, { ...f, terminal: true, prepared: true },
    { ...f, candidates: [f.candidates[0]!, { ...f.candidates[1]!, jumps: null }] },
    { ...f, candidates: [f.candidates[0]!, { ...f.candidates[1]!, jumps: 3, distance: 4 }] }]) rendered(jumpChoiceRationale(value, evidence));
  assert.match(rendered(jumpChoiceRationale({ ...f, terminal: true, prepared: true }, evidence)), /projected arrow.*whether.*arrival may complete/);
});

test('metric composition distinguishes color supply, revealed requirements, conditional controls and an unretained dependency', () => {
  const observedBefore = ['1', '2', 'empty'];
  const f: MetricChoiceFacts = { selection: false, known: true, index: 0, origin: 0, destination: 1,
    before: observedBefore, after: ['empty', '1', 'empty'], effectAfter: ['empty', '1', 'empty'], plannedTransfer: {}, sourceColor: '1', requiredColor: '1', exposedRequired: false, filledRequired: true,
    futureDestination: 2, futureRequired: '1', scale: [2, 1], cost: 4, candidates: [{ cost: 4, anchor: [0, 0] }, { cost: 5, anchor: [1, 1] }],
    target: {}, transition: {}, route: [1, 2, 3, 4], obligations: {}, nextPrimitive: {}, empty: 'empty',
    uncoveredSupplier: null, model: {}, cells: [{ left: 1, top: 1, right: 3, bottom: 3 }, { left: 4, top: 1, right: 6, bottom: 3 }, { left: 7, top: 1, right: 9, bottom: 3 }] };
  contrasts(metricChoiceRationale, f, { ...f, known: false }, /current color.*does not match.*reference.*can supply.*required color/, /whether.*unmeasured command may transfer/);
  contrasts(metricChoiceRationale, { ...f, filledRequired: false, exposedRequired: true }, { ...f, filledRequired: false, exposedRequired: true, effectAfter: ['2', '1', 'empty'] },
    /reference requires.*empty cell.*modeled transfer clears/, /top piece covers.*required layer.*modeled transfer exposes/);
  contrasts(metricChoiceRationale, f, { ...f, candidates: [{ cost: 4, anchor: [0, 0] }, { cost: 4, anchor: [1, 1] }] },
    /4 commands are less than 5 commands/, /tie of the cost uses.*order.*anchor/);
  rendered(metricChoiceRationale({ ...f, selection: true }, evidence));
  rendered(metricChoiceRationale({ ...f, selection: true, futureDestination: null, exposedRequired: true }, evidence));
  rendered(metricChoiceRationale({ ...f, selection: true, futureDestination: null, uncoveredSupplier: { color: '2', destination: 2 } }, evidence));
  rendered(metricChoiceRationale({ ...f, filledRequired: false }, evidence));
  rendered(metricChoiceRationale({ ...f, filledRequired: false, uncoveredSupplier: { color: '2', destination: 2 } }, evidence));
  assert.equal(metricChoiceRationale({ ...f, filledRequired: false, futureDestination: null, futureRequired: null }, evidence), undefined,
    'a missing intermediate dependency stays an explicit audit gap rather than inventing a reason');
  const choice = metricChoiceRationale(f, evidence)!;
  const before = rendered(choice);
  observedBefore[0] = '2';
  assert.equal(rendered(choice), before, 'later observations cannot rewrite the captured premise');
});

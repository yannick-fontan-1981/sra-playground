import test from 'node:test';
import assert from 'node:assert/strict';
import { observedCommandFrontier, rememberCommandReturn, type ObservedCommandGraph } from '../src/sic/observed-command-frontier.ts';
import { recheckChoice } from '../src/sic/recheck-choice.ts';
import { measureInputReturn, readInputReturn, composeInputReturn } from '../src/sic/input-return.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicRecheckDirectionalControls } from '../src/sic/recheck-directional-controls.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

const ref = (n: number) => 'test:epoch:1:revision:' + n + ':frame:abc';
const at = { sequence: 5, observationRef: ref(6), stepIndex: 0, level: 1 };
function choose(graph: ObservedCommandGraph, keys: string[], defer?: string, budget = 4) {
  let choice: ChoiceRationale | undefined;
  const compare = (c, order) => { choice = recheckChoice(c, order, depth, graph, 'here', 'panel', keys,
    defer ? { action: 'ACTION1', evidence: ref(4) } : null, new Map(), 'small', [ref(6)]); };
  const next = observedCommandFrontier(graph, 'here', keys, budget, () => keys, defer);
  const depth = next?.depth;
  assert.deepEqual(observedCommandFrontier(graph, 'here', keys, budget, () => keys, defer, compare), next);
  return choice;
}
const a = 'ACTION6:2,3', b = 'ACTION6:1,5';
test('first encounter is stable for ties and a tested control is excluded only at its source', () => {
  const graph: ObservedCommandGraph = {};
  assert.equal(choose(graph, [a,b]).facts.comparison.probe, a);
  assert.equal(choose(graph, [b,a]).facts.comparison.probe, b);
  rememberCommandReturn(graph, 'here', 'other', a, ref(1));
  rememberCommandReturn(graph, 'here', 'other', a, ref(2));
  rememberCommandReturn(graph, 'elsewhere', 'there', b, ref(3));
  const why = choose(graph, [a,b]);
  assert.deepEqual(why.facts.frontier.excludedHere, [{ action: a, evidence: ref(1) }]);
  assert.equal(why.facts.comparison.probe, b);
  assert.equal(why.facts.comparison.witnessedReturns, 1);
  assert.equal(why.facts.comparison.criterion, 'only');
  assert.equal(why.facts.frontier.scope, 'panel');
  assert.equal(why.facts.depth, 0);
  assert.deepEqual(why.facts.frontier.order.probes.map(p => p.action), [b]);
  assert.ok(captureChoiceRationale(why, at));
  assert.equal(captureChoiceRationale({ ...why, evidence: [ref(7)] }, at), undefined);
  assert.equal(choose(graph, [a], undefined, 1), undefined);
  assert.equal(choose(graph, [a]).facts.depth, 1);
  assert.equal(choose(graph, [a]).expected, undefined);
});

test('defer before counting, count before encounter and count source edges only once', () => {
  const graph: ObservedCommandGraph = {};
  rememberCommandReturn(graph, 'other', 'new', 'ACTION3', ref(1));
  rememberCommandReturn(graph, 'other', 'contradiction', 'ACTION3', ref(2));
  const keys = ['ACTION3', 'ACTION2'];
  const deferred = choose(graph, keys, 'ACTION2');
  assert.equal(deferred.facts.comparison.probe, 'ACTION3');
  assert.equal(deferred.facts.comparison.criterion, 'deferred');
  const direct = choose(graph, keys);
  assert.equal(direct.facts.comparison.criterion, 'fewer_returns');
  assert.equal(direct.facts.comparison.alternativeReturns, 1);
  assert.equal(direct.facts.comparison.witnessedReturns, 0);
  assert.ok(direct.evidence.includes(ref(1)));
  rememberCommandReturn(graph, 'another', 'new', 'ACTION2', ref(5));
  assert.equal(choose(graph, keys).facts.comparison.criterion, 'encounter_order');
  assert.equal(direct.facts.frontier.returns.length, 1);
});

const palette = ['#000000','#ffffff','#333333','#ff851b'];
const keys = ['ACTION5','ACTION6','ACTION7'];
const cmd = { action_ref: 'ACTION5', data: {} };
function board(x: number, ink: number) {
  return Array.from({ length: 12 }, (_, y) => Array.from({ length: 18 }, (_, j) =>
    [x,x+7].some(l => j >= l && j <= l+4 && y >= 3 && y <= 7 && (j === l || j === l+4 || y === 3 || y === 7)) ? ink : 0));
}
async function view(frame: number[][], step: number, controls = keys) {
  return measureNativeObservation({ frame_rows: frame, frame_hash: await publicFrameHash(frame), level: 1, levels_completed: 0,
    state: 'NOT_FINISHED', palette, available_action_refs: controls }, step, 'test');
}
for (const [x, ink] of [[2,1],[4,3]]) test('the real family compares the key and shapes before either return at column ' + x, async () => {
  const family = createSicRecheckDirectionalControls();
  await family.attachPrograms({ registerProgram: async () => ({ run: async () =>
    ({ result: 'P05', receipt: { workflow: 'test', instructions: [], src_hash: 'hash' } }) }) });
  const first = board(x, ink), second = board(x, 2);
  const before = await view(first,1), after = await view(second,2);
  const p = await family.propose(before, first, [cmd], 10);
  const why = p.steps[0].resolutionExplanation.choice;
  const frozen = structuredClone(why);
  assert.equal(why.facts.frontier.scope, 'level_recheck');
  assert.equal(why.facts.comparison.probe, 'ACTION5');
  assert.doesNotMatch(renderSentence(why.expected), /pixel/);
  assert.match(renderSentence(why.expected), /temporary changes.*commands/);
  const measured = await family.after(p,0,before,after,first,second,[first,second]);
  assert.equal(measured.resolutionObservation.changedRegions, 2);
  await family.record(before,after,cmd,first,second,p,0,[first,second]);
  const q = await family.propose(after, second, [cmd], 9);
  const c = q.steps[0].resolutionExplanation.choice;
  assert.equal(c.facts.comparison.probe, 'ACTION6:' + x + ',5');
  assert.deepEqual(c.facts.frontier.order.probes.map(p => p.returns), [1,0,0]);
  assert.equal(c.facts.frontier.excludedHere.length, 0);
  assert.ok(c.evidence.includes(after.observation_ref));
  assert.ok(c.facts.target.shape.area === 16 && c.facts.peer.shape.area === 16);
  assert.deepEqual(why, frozen);
  assert.match(renderSentence(c.expected,palette), /dark gray shape.*different region/);
  const retained = structuredClone(c);
  const ordinary = await family.after(q,0,after,await view(second,3),second,second,[second]);
  const missing = await family.after(q,0,after,await view(second,3,keys.slice(1)),second,second,[second]);
  assert.equal(ordinary.resolutionObservation.sameCommands, true);
  assert.equal(missing.resolutionObservation.sameCommands, false);
  assert.deepEqual(c, retained);
});

test('the same final image can hide a temporary change or a removed command', async () => {
  const first = board(3,1), pulse = board(3,3), second = board(3,2);
  const before = await view(first,1), why = choose({}, ['ACTION5',a]);
  async function observe(end: number[][], frames: number[][][], controls = keys) {
    const after = await view(end,2,controls);
    const f = measureInputReturn(why,before,after,cmd,first,end,frames);
    if (!f) return;
    assert.equal(readInputReturn(f,after.observation_ref,before.observation_ref), undefined);
    const parsed = readInputReturn(f,before.observation_ref,after.observation_ref);
    assert.ok(parsed);
    return { f, text: renderSentence(composeInputReturn(parsed),palette) };
  }
  assert.match((await observe(first,[first])).text, /no visible change.*All 3 available commands stayed unchanged/);
  assert.match((await observe(first,[pulse,first])).text, /temporarily.*settled board unchanged/);
  assert.match((await observe(first,[first],keys.slice(1))).text, /commands changed/);
  assert.equal(await observe(first,[]), undefined);
  assert.equal(await observe(first,[[],first]), undefined);
  assert.equal(await observe(first,[second]), undefined);
  const { text, f } = await observe(second,[second,pulse,second,pulse,second]);
  assert.match(text, /white to dark gray.*orange temporarily.*frame 2 and frame 4.*final frame showed dark gray/);
  f.recheck.sample.changes[0][0] = 99;
  assert.equal(readInputReturn(f,f.beforeRef,f.afterRef), undefined);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { measureSubsetScene } from '../src/logos-engine/v6-subset-diagnosis.ts';
import { createSicSubsetExperiment } from '../src/sic/subset-experiment.ts';
import { createSicLearnScopeEffects } from '../src/sic/learn-scope-effects.ts';
import { scopeChoiceRationale } from '../src/sic/choice-scope-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { action, count, noun, isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-scope-choice-public.json.gz', import.meta.url))).toString());
const observations: any[] = fixture.observations;
async function propose(row: any, mutate?: (memory: any, rows: number[][]) => void) {
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(row.ref)!;
  const rows = structuredClone(row.before.frame), memory = structuredClone(row.memory);
  mutate?.(memory, rows);
  const before = row.before;
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows),
    level: before.level, levels_completed: before.levelsCompleted, state: before.state, palette: before.palette,
    available_action_refs: before.availableActionIds.map((id: number) => `ACTION${id}`) }, Number(parts[3]), parts[1]);
  const family = row.family === 'sic_subset_experiment' ? createSicSubsetExperiment() : createSicLearnScopeEffects();
  family.restore(memory);
  const proposal = await family.propose(observation, rows, [], 1000);
  assert.ok(proposal);
  const choice = proposal.steps?.[0]?.resolutionExplanation?.choice;
  assert.ok(choice, row.code + ':' + row.sequence + ': source choice');
  const at = { observationRef: observation.observation_ref, sequence: row.sequence - 1, level: row.level, stepIndex: 0 };
  return { proposal, choice, observation, at, rows, memory };
}

test('all 141 formerly absent scope reasons retain exactly the frozen native command and pre-command support', async () => {
  assert.equal(observations.length, 141);
  const criteria = new Set<string>();
  for (const row of observations) {
    const { proposal, choice, at } = await propose(row);
    assert.deepEqual(proposal.actions, row.actions, row.code + ':' + row.sequence + ': public command changed');
    assert.deepEqual((proposal as any).choice, row.nativeChoice, 'The native selected choice is unchanged');
    const captured = captureChoiceRationale(choice, at);
    assert.ok(captured, row.code + ':' + row.sequence + ': temporal or grammatical capture');
    assert.ok(renderSentence(captured.clause, row.before.palette));
    assert.ok(captured.expected && renderSentence(captured.expected, row.before.palette));
    assert.ok(captured.evidence.every(ref => row.knownEvidence.includes(ref)), 'Every selected or competing effect receipt existed before the command');
    assert.ok(!Object.hasOwn(captured.facts, 'legacy'));
    criteria.add(captured.criterion);
  }
  assert.ok(criteria.has('scope.known_split'));
  assert.ok(criteria.has('scope.dense_probe'));
  assert.ok(criteria.has('scope.single_candidate'));
  assert.ok(criteria.has('scope.first_candidate'));
});

test('a changed measured density changes the native selected control and its reason', async () => {
  const row = observations.find(row => row.family === 'sic_subset_experiment' && row.sequence === 1);
  const original = await propose(row);
  const changed = await propose(row, (_memory, rows) => {
    const scene: any = measureSubsetScene(rows);
    const [x, y] = row.nativeChoice.point;
    const selected = scene.controls.find((control: any) => Math.floor((control.bbox[0] + control.bbox[2]) / 2) === x
      && Math.floor((control.bbox[1] + control.bbox[3]) / 2) === y);
    assert.ok(selected);
    const counts = new Map<number, number>();
    rows.flat().forEach(ink => counts.set(ink, (counts.get(ink) ?? 0) + 1));
    const background = [...counts].sort((a, b) => b[1] - a[1])[0]![0];
    assert.equal(rows[y]![x], Number(selected.color));
    rows[y]![x] = background;
  });
  assert.equal(original.choice.criterion, 'scope.dense_probe');
  assert.match(renderSentence(original.choice.clause)!, /current test order resolves the tie/);
  assert.equal(changed.choice.criterion, 'scope.dense_probe');
  assert.notDeepEqual(changed.proposal.actions, original.proposal.actions);
  assert.notDeepEqual(changed.choice.facts.compared, original.choice.facts.compared);
  assert.notEqual(renderSentence(changed.choice.clause), renderSentence(original.choice.clause));
});

test('a refuted scope hypothesis produces no new choice certificate', async () => {
  const row = observations.find(row => row.family === 'sic_learn_scope_effects');
  const normal = await propose(row);
  const memory = structuredClone(row.memory);
  memory.memory.hypothesisRefuted = true;
  const family = createSicLearnScopeEffects();
  family.restore(memory);
  assert.equal(await family.propose(normal.observation, normal.rows, [], 1000), null);
});

test('removing the acquired group-test receipt removes its learned-test claim', async () => {
  const row = observations.find(row => row.family === 'sic_subset_experiment' && row.nativeChoice.shape
    && Object.hasOwn(row.memory.press, row.nativeChoice.shape));
  assert.ok(row);
  const known = await propose(row);
  const unknown = await propose(row, memory => { memory.press = {}; });
  assert.equal(known.choice.criterion, 'scope.known_split');
  assert.notEqual(unknown.choice.criterion, 'scope.known_split');
  assert.notEqual(renderSentence(known.choice.clause), renderSentence(unknown.choice.clause));
  assert.doesNotMatch(renderSentence(unknown.choice.clause)!, /control with the same shape tested a group/);
});

test('only a changed group reopens a control at a fixed point and focus', async () => {
  const seed = observations.find(row => row.family === 'sic_subset_experiment'
    && row.nativeChoice.shape && row.memory.press[row.nativeChoice.shape] && row.memory.possible.length === 16);
  for (const transform of ['original', 'mirror', 'shorten']) {
    const current = await propose(seed, (memory, rows) => {
      if (transform === 'original') return;
      const [x,y] = seed.nativeChoice.point;
      if (transform === 'shorten') rows[y - 1]![x - 4] = rows[y]![x - 5]!;
      rows.forEach((line,i) => { rows[i] = line.toReversed().map(ink => (ink + (transform === 'mirror' ? 1 : 2)) % 16); });
      const scene = measureSubsetScene(rows)!;
      const mark = scene.controls.find((c:any) => c.bbox[0] <= rows[0]!.length - 1 - x && c.bbox[2] >= rows[0]!.length - 1 - x && c.bbox[1] <= y && c.bbox[3] >= y);
      memory.press = { [JSON.stringify(mark.shape)]: memory.press[seed.nativeChoice.shape] };
      memory.tried = [];
    });
    const { observation, rows, proposal } = current;
    const { point, group } = proposal.choice;
    const { focus } = measureSubsetScene(rows)!;
    assert.equal(proposal.sicLocalDecision.strategy, 'separate_candidates');
    if (transform === 'shorten') assert.notEqual(proposal.choice.shape, seed.nativeChoice.shape);
    const other = focus.filter((i:number) => !group.includes(i)).slice(0, group.length);
    assert.equal(other.length, group.length);
    const retry = async (members?: number[]) => {
      const family = createSicSubsetExperiment();
      family.restore({ ...proposal.domain, tried: [JSON.stringify([focus, point, members].filter(v => v !== undefined))] });
      return family.propose(observation, rows, [], 100);
    };
    assert.deepEqual((await retry(other))?.actions, proposal.actions);
    assert.notDeepEqual((await retry(group))?.actions, proposal.actions);
    assert.notDeepEqual((await retry())?.actions, proposal.actions);
    assert.ok(proposal.steps![0]!.resolutionExplanation!.evidence.includes(seed.memory.press[seed.nativeChoice.shape]));
  }
});

test('future support cannot qualify a present choice and later source mutation cannot rewrite a captured cause', async () => {
  const row = observations.find(row => row.family === 'sic_subset_experiment' && row.nativeChoice.shape
    && Object.hasOwn(row.memory.press, row.nativeChoice.shape));
  const current = await propose(row);
  const captured = captureChoiceRationale(current.choice, current.at)!;
  const text = renderSentence(captured.clause);
  (current.choice.facts as any).possible.push(999);
  assert.equal(renderSentence(captured.clause), text);
  const future = await propose(row, memory => {
    memory.press[row.nativeChoice.shape] = row.ref.replace(/revision:\d+/, 'revision:' + (row.sequence + 1));
  });
  assert.deepEqual(future.proposal.actions, row.actions, 'The diagnostic admission cannot silently replace the native command');
  assert.equal(captureChoiceRationale(future.choice, future.at), undefined);
});

test('two public geometries preserve causal composition after position and color transfer', async () => {
  const seeds = [observations.find(row => row.family === 'sic_subset_experiment' && row.sequence === 1),
    observations.find(row => row.family === 'sic_learn_scope_effects')];
  for (const row of seeds) {
    const original = await propose(row);
    const transferred = await propose(row, (memory, rows) => {
      const inks = [...new Set(rows.flat())].sort((a, b) => a - b);
      const rename = new Map(inks.map((ink, index) => [ink, inks[(index + 1) % inks.length]!]));
      rows.forEach((line, index) => { rows[index] = line.toReversed().map(ink => rename.get(ink)!); });
      // These seeds have no acquired effects. Re-measure the changed public view;
      // no outcome or solution is inserted into the starting memory.
      const local = row.family === 'sic_subset_experiment' ? memory : memory.memory;
      local.universe = '';
    });
    assert.equal(transferred.choice.criterion, original.choice.criterion);
    assert.ok(captureChoiceRationale(transferred.choice, transferred.at));
    assert.notEqual(transferred.observation.observation_ref, original.observation.observation_ref);
    assert.notDeepEqual((transferred.choice.facts.selected as any).point, (original.choice.facts.selected as any).point);
    assert.notEqual(renderSentence(transferred.choice.clause), renderSentence(original.choice.clause));
  }
});


test('scope quantities preserve their meaning and reject a false zero or malformed shape term', () => {
  const none = action('divide', { subject: { ...count('groupTest', 0, undefined, 'known'), quantity: 'no' }, object: noun('answerCell', { plural: true }) });
  assert.equal(renderSentence(none), 'No known group tests divide the possible answer cells.');
  assert.ok(isReasoningClause(none));
  const malformed = structuredClone(none);
  (malformed.subject as any).count = 1;
  assert.equal(isReasoningClause(malformed), false);
  assert.equal(isReasoningClause(action('test', { subject: noun('control', { with: { kind: 'unknown' } as any }) })), false);
  assert.equal(renderSentence(action('leave', { subject: noun('response', { article: undefined, modifier: 'either' }), object: { ...count('answerCell', 4), quantity: 'at most' } })), 'Either response leaves at most 4 possible answer cells.');
});


test('an unmeasured-control reason states the conditional goal and keeps density within trial ordering', async () => {
  for (const family of ['sic_subset_experiment', 'sic_learn_scope_effects']) {
    const row = observations.find(row => row.family === family && !row.nativeChoice.mode && row.nativeChoice.shape);
    assert.ok(row);
    const { choice } = await propose(row);
    assert.equal(choice.criterion, 'scope.dense_probe');
    assert.equal(choice.facts.objective, 'find_global_response_member');
    assert.equal(choice.facts.hypothesis, 'one_member_causes_global_response');
    assert.equal((choice.facts.selected as any).effectRef, undefined);
    assert.equal(scopeChoiceRationale({ ...choice.facts, hypothesis: 'multiple_members' } as any, choice.evidence), undefined,
      'A different premise cannot inherit the single-member explanation');
    const reason = renderSentence(choice.clause);
    assert.match(reason, /current hypothesis is that 1 cell can produce a response from/);
    assert.match(reason, /SIC must find this cell/);
    assert.match(reason, /effect of this control is unknown/);
    assert.match(reason, /test order ranks this control first/);
    assert.doesNotMatch(reason, /confirmed the test|control with the same shape tested/);
    const expected = renderSentence(choice.expected!);
    assert.match(expected, /changes the visible group or the selected group responds/);
  }
});

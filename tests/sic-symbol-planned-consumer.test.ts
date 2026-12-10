import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { FrameGrid } from '../src/logos-engine/v5-concentric-frames.ts';
import { measureDiagramCandidate, type DiagramRow } from '../src/logos-engine/v5-symbolic-diagrams.ts';
import type { NativePoint, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { guidedSymbolChoiceFacts, transferredSymbolChoiceFacts, symbolContributionChoiceRationale } from '../src/sic/choice-symbol-contribution.ts';
import { nextSymbolStep, planSymbolJob, type SymbolTransaction } from '../src/sic/observed-symbol-transactions.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

type Sample = { sequence: number; decisionRef: string; frame: NativeRows; palette: string[]; point: NativePoint };
const samples: Sample[] = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-symbol-consumer-public.json.gz', import.meta.url))).toString());
const fixture = (sequence: number) => samples.find(item => item.sequence === sequence)!;
const source = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-symbol-clarity-f.json.gz', import.meta.url))).toString());
const workspace = source.find((item: Sample) => item.sequence === 91).transfer.transaction.workspace;
const recipe = (left_values: number[], right_values: number[]): DiagramRow => ({ left_values, right_values, branch_value: 15, symbol_extent: 3 });
const need = (value: number) => ({ value, box: [2, 2, 4, 4] as const });

test('a guided operation retains the unique measured row and never treats the activation ink as a product', () => {
  const r = fixture(5), frame = new FrameGrid(r.frame);
  const measured = measureDiagramCandidate(frame, { point: [r.point[1], r.point[0]] }, 0);
  const collect = (values: Record<string, unknown>) => guidedSymbolChoiceFacts('apply_indicated_transformation', frame, r.point, 0, values, r.decisionRef);
  const facts = collect(measured), c = symbolContributionChoiceRationale(facts, [r.decisionRef]);
  assert.deepEqual(facts.recipe?.left_values, [11, 9]);
  assert.deepEqual(facts.recipe?.right_values, [14]);
  assert.equal(facts.clickedValue, 15);
  assert.match(renderSentence(c.clause, r.palette), /1 yellow symbol and 1 blue symbol.*may produce 1 green symbol/);
  assert.match(renderSentence(c.expected!, r.palette), /1 green symbol appears in the stock/);
  assert.equal(collect({ ...measured, diagram_equal_pair_matches_left_group_count: 2 }).recipe, undefined);
  assert.doesNotMatch(renderSentence(symbolContributionChoiceRationale(facts, []).clause, r.palette), /green|purple/);
});

test('the chosen path supplies the same first job and one guaranteed consumer without a second search', () => {
  const make = recipe([9], [7, 6]), merge = recipe([7, 7], [14]);
  const open = [need(6), need(14)], stock = [9, 7];
  const plain = planSymbolJob(stock, open, [make, merge]);
  const traced = planSymbolJob(stock, open, [make, merge], 'before');
  assert.deepEqual(plain, { recipe: make });
  assert.ok(traced && 'recipe' in traced);
  assert.deepEqual(traced.recipe, make);
  assert.deepEqual(traced.consumer, { observationRef: 'before', value: 7, required: 2, alternativeCopies: 1, recipe: merge });
  assert.deepEqual(stock, [9, 7]);
  assert.deepEqual(open, [need(6), need(14)]);
  assert.equal(planSymbolJob([9], open, [make, merge], 'before'), null);
});

test('interchangeable existing stock cannot be assigned to a later recipe as a necessary contribution', () => {
  const make = recipe([9], [7, 6]), use = recipe([7], [14]);
  const job = planSymbolJob([9, 7], [need(6), need(14)], [make, use], 'before');
  assert.deepEqual(job, { recipe: make });
  const direct = planSymbolJob([9], [need(9)], [make, use], 'before');
  assert.deepEqual(direct, { demand: need(9) });
});

test('the pink decomposition supplies a direct request and a later operation, and both green contributions are needed', () => {
  for (const sequence of [82, 87, 95]) {
    const r = fixture(sequence), frame = new FrameGrid(r.frame);
    const state: SymbolTransaction = { workspace, held: null, job: null, loaded: 0 };
    const step = nextSymbolStep(frame, state, r.decisionRef);
    assert.ok(step && 'recipe' in step.job && step.job.consumer);
    assert.deepEqual(step.point, r.point);
    const facts = transferredSymbolChoiceFacts(step, state);
    const why = renderSentence(symbolContributionChoiceRationale(facts, [r.decisionRef]).clause, r.palette);
    if (sequence === 82) {
      assert.match(why, /1 pink symbol to produce 2 blue symbols.*open request at pixel \(54, 45\) needs a blue symbol.*later recipe needs 1 yellow symbol and 1 blue symbol/);
    } else {
      assert.match(why, /1 yellow symbol and 1 blue symbol to produce 1 green symbol.*later recipe needs 2 green symbols to produce 1 magenta symbol/);
      assert.equal(step.job.consumer.required, 2);
      assert.equal(step.job.consumer.alternativeCopies, 1);
    }
    assert.doesNotMatch(renderSentence(symbolContributionChoiceRationale(facts, []).clause, r.palette), /later recipe|open request/);
    const unproved = { ...facts, consumer: { ...step.job.consumer, alternativeCopies: step.job.consumer.required } };
    assert.doesNotMatch(renderSentence(symbolContributionChoiceRationale(unproved, [r.decisionRef]).clause, r.palette), /later recipe/);
  }
});

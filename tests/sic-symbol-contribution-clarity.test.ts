import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { FrameGrid } from '../src/logos-engine/v5-concentric-frames.ts';
import { measureDiagramCandidate } from '../src/logos-engine/v5-symbolic-diagrams.ts';
import { guidedSymbolChoiceFacts, transferredSymbolChoiceFacts, symbolContributionChoiceRationale } from '../src/sic/choice-symbol-contribution.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { NativePoint, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import type { SymbolStep, SymbolTransaction } from '../src/sic/observed-symbol-transactions.ts';
import type { VisibleInstruction } from '../src/sic/visible-instruction-card.ts';

type Fixture = { sequence: number; sourceSha: string; decisionRef: string; frame: NativeRows; palette: string[];
  strategy: VisibleInstruction; appearance: number; point: NativePoint;
  transfer: { step: SymbolStep; transaction: SymbolTransaction } | null };
const fixtures = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-symbol-clarity-f.json.gz', import.meta.url))).toString()) as Fixture[];
const fixture = (sequence: number) => fixtures.find(row => row.sequence === sequence)!;
const guided = (row: Fixture) => {
  const frame = new FrameGrid(row.frame);
  const measured = measureDiagramCandidate(frame, { point: [row.point[1], row.point[0]] }, row.appearance);
  return guidedSymbolChoiceFacts(row.strategy, frame, row.point, row.appearance, measured, row.decisionRef);
};
const choice = (row: Fixture) => symbolContributionChoiceRationale(row.transfer
  ? transferredSymbolChoiceFacts(row.transfer.step, row.transfer.transaction) : guided(row), [row.decisionRef]);
const why = (row: Fixture) => renderSentence(choice(row).clause, row.palette);

test('the selected stock color survives a click on a black operand or a hollow request', () => {
  for (const [sequence, expected, background, color] of [[2,11,5,'yellow'],[4,9,5,'blue'],[7,14,4,'green'],[9,10,4,'cyan']] as const) {
    const row=fixture(sequence), facts=guided(row);
    assert.equal(facts.clickedValue,background);
    assert.equal(facts.value,expected);
    assert.equal(facts.selected?.value,expected);
    assert.equal(facts.valueSource,'selected_outline');
    assert.equal(facts.selected?.observationRef,row.decisionRef);
    assert.match(why(row),new RegExp(`selected ${color} symbol`));
    assert.doesNotMatch(why(row),/selected (black|dark gray) symbol/);
    assert.ok(captureChoiceRationale(choice(row),{observationRef:row.decisionRef,sequence:row.sequence-1,level:1,stepIndex:0}));
  }
});

test('selection uses the pointed solid, whereas loading never substitutes the pointed background', () => {
  const select=fixture(1), load=fixture(2);
  assert.equal(guided(select).valueSource,'pointed_solid');
  assert.equal(guided(select).value,11);
  const facts=guided(load), changed={...facts,clickedValue:4};
  assert.equal(renderSentence(symbolContributionChoiceRationale(changed,[load.decisionRef]).clause,load.palette),why(load));
  assert.match(renderSentence(choice(load).expected!,load.palette),/yellow symbol.*operand.*outline disappears/);
});

test('missing unique selection evidence leaves the color unavailable rather than adopting the clicked pixel', () => {
  const row=fixture(2), frame=new FrameGrid(row.frame);
  const measured=measureDiagramCandidate(frame,{point:[row.point[1],row.point[0]]},row.appearance);
  const ambiguous=guidedSymbolChoiceFacts(row.strategy,frame,row.point,row.appearance,{...measured,diagram_tight_white_center_count:2},row.decisionRef);
  assert.equal(ambiguous.value,undefined);
  assert.equal(ambiguous.valueSource,'unavailable');
  const text=renderSentence(symbolContributionChoiceRationale(ambiguous,[row.decisionRef]).clause,row.palette);
  assert.doesNotMatch(text,/black|yellow/);
  const stale={...guided(row),selected:{...guided(row).selected!,observationRef:'foreign:epoch:1:revision:1:frame:abcdef'}};
  assert.doesNotMatch(renderSentence(symbolContributionChoiceRationale(stale,[row.decisionRef]).clause,row.palette),/yellow/);
});

test('transferred recipe products retain multiplicity and remain predictions before the return', () => {
  const row=fixture(94), transfer=row.transfer!;
  assert.deepEqual('recipe' in transfer.step.job && transfer.step.job.recipe.right_values,[9,9]);
  const facts=transferredSymbolChoiceFacts(transfer.step,transfer.transaction), result=choice(row);
  assert.deepEqual(facts.recipe?.right_values,[9,9]);
  assert.match(why(row),/may produce 2 blue symbols/);
  assert.match(renderSentence(result.expected!,row.palette),/2 blue symbols appear in the stock/);
  assert.doesNotMatch(why(row),/produced|confirmed|later recipe needs/);
});

test('a transferred load or delivery cannot color a selected symbol from an incompatible held value', () => {
  const row=fixture(106), transfer=row.transfer!;
  const facts=transferredSymbolChoiceFacts(transfer.step,{...transfer.transaction,held:null});
  assert.equal(facts.value,undefined);
  assert.equal(facts.valueSource,'unavailable');
  assert.equal(transferredSymbolChoiceFacts(transfer.step,transfer.transaction).value,transfer.step.value);
});

test('guide and transfer comparisons each keep a separate executable Check without changing their command', () => {
  for(const row of fixtures){
    const before=JSON.stringify(row), result=choice(row);
    assert.ok(result.expected);
    assert.ok(captureChoiceRationale(result,{observationRef:row.decisionRef,sequence:row.sequence-1,level:row.sequence>79?6:1,stepIndex:0}));
    assert.deepEqual(result.facts.target,row.point);
    assert.equal(JSON.stringify(row),before);
    assert.equal(result.criterion,`symbols.${row.strategy}`);
  }
});

test('the guided input is a placement trial, not a known color requirement', () => {
  for (const n of [2, 4]) {
    const line = why(fixture(n));
    assert.match(line, /indicated operation needs an input/);
    assert.match(line, /selected .* symbol at pixel .* may fill the slot of the operand at pixel/);
    assert.doesNotMatch(line, /requires the selected/);
  }
});

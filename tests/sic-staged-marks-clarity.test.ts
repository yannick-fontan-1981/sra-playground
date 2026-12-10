import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicVerifyCombinedMarks } from '../src/sic/staged-marks.ts';
import { locatedStagedMarkChoice, locatedSpanChoice, readStagedMarksReturn, composeStagedMarksReturn, type StagedMarksReturn } from '../src/sic/staged-marks-clarity.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const before = 'fixture:epoch:1:revision:1:frame:aaa', after = 'fixture:epoch:1:revision:2:frame:bbb';
const palette = ['#ffffff', '#000000', '#2765d3', '#ef4141'];
const base = (): StagedMarksReturn => ({ schema: 'sic.staged-marks-return.v1', beforeRef: before, afterRef: after,
  kind: 'marked-layer', beforeBox: [0, 40, 17, 49], afterBox: [0, 42, 17, 49],
  source: { box: [3, 29, 4, 30], color: 2 }, layer: { box: [0, 42, 17, 49], marks: [{ box: [1, 46, 2, 47], color: 2 }] },
  beneathSource: true, remainingSources: 1, marksPreserved: false, width: null, stock: null,
  stocksUnchanged: false, completion: null });

test('deposit names the selected mark, avoided alignment and an observable layer check', () => {
  const choice = locatedStagedMarkChoice({ kind: 'deposit', contributors: 0, donors: 2, missing: 2, coveredMissing: 1,
    previewWidth: 18, referenceWidth: 8, preview: [0, 40, 17, 49], target: [0, 27, 8, 31], layers: [] }, [before], [3, 29, 4, 30], 2);
  assert.ok(isReasoningClause(choice.clause)); assert.ok(isReasoningClause(choice.expected));
  const why = renderSentence(choice.clause, palette), expected = renderSentence(choice.expected!, palette);
  assert.match(why, /blue mark at pixel \(5, 30\)/); assert.match(why, /avoids the preparatory alignment/);
  assert.match(why, /horizontal span of the outline/);
  assert.match(expected, /new layer appears/); assert.match(expected, /carries a visible mark/);
  assert.doesNotMatch(expected, /blue mark/);
  assert.deepEqual(choice.evidence, [before]);
});

test('marked layer answers the deposit question with color, position and remaining work', () => {
  const data = readStagedMarksReturn(base(), before, after)!; assert.ok(data);
  const sentence = renderSentence(composeStagedMarksReturn(data), palette);
  assert.match(sentence, /under the blue mark at pixel \(5, 30\)/);
  assert.match(sentence, /blue mark at pixel \(3, 47\)/); assert.match(sentence, /1 missing contribution/);
  assert.doesNotMatch(sentence, /pixels changed|confirmed the generic|completed/);
});

test('wrong anchors, a mark outside the layer and a false below-source relation fail closed', () => {
  assert.equal(readStagedMarksReturn(base(), 'foreign', after), undefined);
  assert.equal(readStagedMarksReturn({ ...base(), afterRef: before }, before, before), undefined);
  assert.equal(readStagedMarksReturn({ ...base(), layer: { box: [0, 42, 17, 49], marks: [{ box: [30, 46, 31, 47], color: 2 }] } }, before, after), undefined);
  assert.equal(readStagedMarksReturn({ ...base(), source: { box: [31, 29, 32, 30], color: 2 } }, before, after), undefined);
});

test('span expectation retains both contact locations, placement and one unit of stock', () => {
  const choice = locatedSpanChoice({ kind: 'place', width: 3, targetWidth: 3, x: 9, targetX: 9, refused: false,
    click: false, sharesLoad: true, target: { x: 9, y: 1, w: 3, h: 2 }, plan: [] }, [before], [40, 5, 51, 9], [[40, 10, 43, 10], [48, 10, 51, 10]]);
  assert.ok(isReasoningClause(choice.clause)); assert.ok(isReasoningClause(choice.expected));
  assert.match(renderSentence(choice.clause, palette), /contact at pixel \(43, 11\).*contact at pixel \(51, 11\)/);
  const expected = renderSentence(choice.expected!, palette); assert.match(expected, /span at pixel \(47, 8\)/); assert.match(expected, /uses 1 piece/);
});

test('completion distinguishes a retained placement frame and consumed stock from an official score alone', () => {
  const observed = { ...base(), kind: 'span-placement', source: null, layer: null, beneathSource: false, remainingSources: null,
    afterBox: [40, 5, 51, 9], stock: { width: 3, before: 1, after: 0 }, completion: { level: 6, frameIndex: 2 } };
  const data = readStagedMarksReturn(observed, before, after)!; assert.ok(data);
  const sentence = renderSentence(composeStagedMarksReturn(data), palette);
  assert.match(sentence, /Frame 3/); assert.match(sentence, /span at pixel \(47, 8\) appeared/);
  assert.match(sentence, /from 1 piece to 0 pieces/); assert.match(sentence, /completion of level 6/);
  assert.equal(readStagedMarksReturn({ ...observed, completion: { level: 6, frameIndex: null } }, before, after), undefined);
  assert.equal(readStagedMarksReturn({ ...observed, stock: { width: 3, before: 1, after: 1 } }, before, after), undefined);
  const score = readStagedMarksReturn({ ...base(), kind: 'completion-unobserved', afterBox: null, source: null, layer: null,
    beneathSource: false, remainingSources: null, completion: { level: 6, frameIndex: null } }, before, after)!;
  assert.ok(score); const scoreText = renderSentence(composeStagedMarksReturn(score), palette);
  assert.match(scoreText, /exact effect.*remains unconfirmed/); assert.doesNotMatch(scoreText, /span.*appeared|stock.*changed/);
});

test('narrowing needs an actual width reduction and preservation of the combined marks', () => {
  const candidate = { ...base(), kind: 'narrowing', source: null, layer: null, beneathSource: false,
    remainingSources: null, width: { before: 18, after: 16, unit: 'pixel' }, marksPreserved: true };
  assert.ok(readStagedMarksReturn(candidate, before, after));
  assert.equal(readStagedMarksReturn({ ...candidate, marksPreserved: false }, before, after), undefined);
  assert.equal(readStagedMarksReturn({ ...candidate, width: { before: 18, after: 20, unit: 'pixel' } }, before, after), undefined);
});

test('native deposit checks leave the resulting color open and keep horizontal coverage explicit', () => {
  const records = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-staged-marks-5816893f-records.json.gz', import.meta.url))).toString());
  for (const row of records.samples.filter((r: any) => [1, 3, 4, 5, 6, 7, 8].includes(r.action))) {
    const facts = row.proposal.choice.choiceFacts;
    const choice = locatedStagedMarkChoice(facts, [row.before.observation_ref], row.proposal.choice.selectedMark, 4);
    const why = renderSentence(choice.clause, row.before.palette), check = renderSentence(choice.expected!, row.before.palette);
    assert.doesNotMatch(why, /and check whether|so check whether/);
    if ([1, 3].includes(row.action)) {
      assert.match(why, /horizontal span/); assert.match(check, /a visible mark/);
      assert.doesNotMatch(check, /dark gray|blue|purple/);
    }
    if ([4, 5, 7, 8].includes(row.action)) assert.match(why, /horizontal span.*reference/);
    if (row.action === 6) { assert.match(why, /width of 28 pixels/); assert.match(why, /width of 16 pixels/); }
  }
});

test('102 native return records preserve their measured values and distinguish reference alignment and unobserved completion', async () => {
  const records = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-staged-marks-5816893f-records.json.gz', import.meta.url))).toString());
  assert.equal(records.sourceSha, '5816893f05203f89f96ed6cbf6d56ae3f9e5a780'); assert.equal(records.samples.length, 102);
  for (const row of records.samples) {
    const record = await createSicVerifyCombinedMarks().record!(row.before, row.after, row.command, row.first, row.second, row.proposal, 0, row.frames) as any;
    const facts = readStagedMarksReturn(record.resolutionObservation, row.before.observation_ref, row.after.observation_ref);
    assert.ok(facts, `A${row.action}: typed public return`);
    const packed = splitNativeState(facts, 'staged-return-A' + row.action);
    assert.deepEqual(hydrateNativeState(packed.root, packed.readFragment), facts);
    const { stage, preparedBefore, ...unchanged } = facts;
    assert.deepEqual(unchanged, row.oldFacts, `A${row.action}: earlier measurements stay identical`);
    const observed = renderSentence(composeStagedMarksReturn(facts), row.before.palette);
    if (row.action === 4) { assert.match(observed, /horizontal span.*reference/); assert.match(observed, /test the combination/); assert.doesNotMatch(observed, /test the transfer/); }
    if (row.action === 8) {
      assert.match(observed, /earlier layer.*carried 2 combined marks/); assert.match(observed, /horizontal span.*covered the reference/);
      assert.match(observed, /exact effect.*remains unconfirmed/); assert.doesNotMatch(observed, /new layer.*appeared/);
    }
    if (facts.kind === 'span-edit' && facts.width?.before === facts.width?.after) assert.match(observed, /width of the outline stayed unchanged/);
  }
});

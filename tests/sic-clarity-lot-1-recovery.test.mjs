import assert from 'node:assert/strict';
import { createReadStream, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { createGunzip, gunzipSync } from 'node:zlib';
import test from 'node:test';
import { Lot1OperationLedger, captureLot1Recovery } from '../scripts/sic-clarity-lot-1-recovery.mjs';
import { applyExactReview } from '../scripts/install-sic-clarity-lot-1-viewer.mjs';

const episode = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-clarity-lot-1/fixtures/SS04-reset-130-native-F.json.gz', import.meta.url))).toString());
const baseline = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/SS04.json', import.meta.url)));
const hash = value => createHash('sha256').update(value).digest('hex');
const ledger = async (transform) => {
  const result = new Lot1OperationLedger('SS04', episode.sourceSha);
  const rows = createInterface({ input: createReadStream(new URL('../docs/diagnostics/sic-clarity-lot-1/fixtures/SS04-public-events-native-F.jsonl.gz', import.meta.url)).pipe(createGunzip()), crlfDelay: Infinity });
  try {
    for await (const line of rows) {
      const entry = JSON.parse(line);
      for (const value of transform ? transform(entry) : [entry]) result.accept(value.row, value.location);
    }
  } finally { rows.close(); }
  return result;
};
let recorded;
const fullLedger = () => recorded ??= ledger();
const recovered = async () => {
  const timeline = await fullLedger(), item = timeline.recoveries[0];
  return { entry: { ...item, row: structuredClone(episode.raw.find(record => record.row.kind === 'recovery').row) },
    detail: structuredClone(episode.details.find(record => record.row.kind === 'recovery')),
    anchor: structuredClone(episode.details.find(record => record.row.sequence === 130 && record.row.kind === 'action').row),
    targetBefore: structuredClone(episode.targetEntry.row.before) };
};

test('the actual F recovery sits between A130 and A131 without becoming command 131', async () => {
  for (const { row, location } of [...episode.raw, ...episode.details]) {
    assert.equal(hash(JSON.stringify(row) + '\n'), location.sha256, 'The selected native row keeps its exact archive line hash');
  }
  const result = await fullLedger(), comparison = result.verify(baseline, baseline);
  assert.equal(comparison.verified, true);
  assert.equal(comparison.actions, 443); assert.equal(comparison.operations, 444);
  assert.deepEqual(comparison.recoveries, { reset: 1, undo: 0 });
  assert.equal(comparison.eventTrace, '55f51e7df55dce4896a75039f84812f689d427f77826e220fd3fc4ddd8ef81a9');
  assert.deepEqual(result.operations.slice(129, 132).map(({ kind, operation, sequence, level, operationIndex }) => ({ kind, operation, sequence, level, operationIndex })), [
    { kind: 'action', operation: undefined, sequence: 130, level: 4, operationIndex: 130 },
    { kind: 'recovery', operation: 'reset', sequence: 130, level: 4, operationIndex: 131 },
    { kind: 'action', operation: undefined, sequence: 131, level: 4, operationIndex: 132 },
  ]);
});

test('the reset keeps its own three fields and its actual restored entry board', async () => {
  const { entry, detail, anchor, targetBefore } = await recovered();
  const result = captureLot1Recovery(entry, detail, anchor, targetBefore);
  assert.equal(result.targetAction, 120);
  assert.equal(result.resultFacts.targetMatched, true);
  assert.equal(result.resultFacts.changedPixels, 23);
  assert.equal(result.publicBefore.state, 'GAME_OVER');
  assert.equal(result.publicAfter.state, 'NOT_FINISHED');
  assert.equal(result.phrases.reason, 'The game ended the trial after Right. SIC has 45 remaining actions. SIC resets level 4 to restore the initial arrangement because it cannot undo the last command.');
  assert.equal(result.phrases.expectation, 'Check that the board matches the initial arrangement of level 4.');
  assert.equal(result.phrases.result, 'The reset restored the initial arrangement of level 4.');
  assert.equal(result.legacy.reason, 'SIC reset the level to resume from a playable state after the game reported game over.');
  assert.equal(result.legacy.expectation, null); assert.equal(result.legacy.result, null);
  assert.equal(result.machineChecks.sourceFactsComposeText, false);
});

test('dropping or moving the reset breaks the actual public chronology', async () => {
  await assert.rejects(ledger(entry => entry.row.kind === 'recovery' ? [] : [entry]), /starts from the last actual return/);
  let pending;
  await assert.rejects(ledger(entry => {
    if (entry.row.kind === 'recovery') { pending = entry; return []; }
    if (pending) { const delayed = pending; pending = null; return [entry, delayed]; }
    return [entry];
  }), /starts from the last actual return/);
});

test('a reset cannot be hidden in the command count or accepted against another F event trace', async () => {
  const result = await fullLedger();
  assert.throws(() => result.verify({ ...baseline, rationaleAudit: { ...baseline.rationaleAudit, operations: 443 } }, baseline), /denominator includes recovery/);
  assert.throws(() => result.verify({ ...baseline, recoveries: { reset: 0, undo: 0 } }, baseline), /Every actual reset/);
  const comparison = result.verify(baseline, { ...baseline, eventTrace: '0'.repeat(64) });
  assert.equal(comparison.verified, false); assert.equal(comparison.sameEventTrace, false);
});

test('a forged restored board or future recovery evidence cannot pass the proof', async () => {
  const first = await recovered(); first.targetBefore.frame[0][0] = 99;
  assert.throws(() => captureLot1Recovery(first.entry, first.detail, first.anchor, first.targetBefore), /actual retained decision board/);
  const second = await recovered(); second.entry.row.knownEvidence = [];
  second.detail.row.knownEvidence = [];
  assert.throws(() => captureLot1Recovery(second.entry, second.detail, second.anchor, second.targetBefore), /evidence already available/);
});

test('installing an exact review requires three additional verdicts for the separate reset', async () => {
  const { entry, detail, anchor, targetBefore } = await recovered();
  const recovery = captureLot1Recovery(entry, detail, anchor, targetBefore);
  const channels = ['reason', 'expectation', 'result'];
  const action = { sequence: 130, level: 4, phrases: { reason: 'Action reason', expectation: 'Action check', result: 'Action return' },
    legacy: { reason: 'Inherited action reason', expectation: 'Inherited action check', result: 'Inherited action return' } };
  const reviewed = [];
  const fieldsFor = row => Object.fromEntries(channels.map(channel => {
    const id = 'SS04:4:' + (row.operation ? row.operation + ':130:1:' : '130:') + channel;
    reviewed.push({ id, game: 'SS04', sourceSha: episode.sourceSha, sourceDirty: false,
      sequence: 130, level: 4, channel, ...(row.operation ? { kind: 'recovery', operation: row.operation, occurrence: 1 } : {}),
      composedText: row.phrases[channel], legacyText: row.legacy[channel],
      composedTextSha256: row.phrases[channel] ? hash(row.phrases[channel]) : null,
      verdict: 'pending', reviewNotes: 'Separate exact field review is still pending.' });
    return [channel, { id, candidate: row.phrases[channel], legacy: row.legacy[channel], verdict: 'pending', reviewNotes: '' }];
  }));
  const payload = { schema: 'sic.clarity-lot-1-viewer.v1', sourceSha: episode.sourceSha, code: 'SS04', routeVerified: true, nativeReplay: false,
    actions: [{ sequence: 130, level: 4, fields: fieldsFor(action), recoveries: [{ sequence: 130, level: 4, operation: 'reset', occurrence: 1, fields: fieldsFor(recovery) }] }], artifacts: {} };
  const proof = { schema: 'sic.clarity-lot-1-native-proof.v1', sourceSha: episode.sourceSha, sourceDirty: false, routeVerified: true,
    examples: [action], recoveryExamples: [recovery] };
  const review = { game: 'SS04', sourceSha: episode.sourceSha, sourceDirty: false, examples: reviewed };
  const installed = applyExactReview(payload, proof, review);
  assert.equal(installed.review.reviewedFields, 6);
  assert.equal(installed.actions[0].recoveries[0].fields.result.verdict, 'pending');
  assert.throws(() => applyExactReview(payload, proof, { ...review, examples: reviewed.slice(0, 3) }));
  const wrongOperation = structuredClone(review); wrongOperation.examples[3].operation = 'undo';
  assert.throws(() => applyExactReview(payload, proof, wrongOperation));
});

test('the independent audit preserves the 444 operations including a separately keyed reset', async () => {
  const { orderedLot1Proof } = await import('../scripts/sic-lot1-proof-operations.mjs');
  const { operations } = await fullLedger();
  const examples = operations.filter(row => row.kind === 'action').map(({location, ...row}) =>
    ({...row, locations:{executed:location}}));
  const { entry, detail, anchor, targetBefore } = await recovered();
  const recovery = captureLot1Recovery(entry, detail, anchor, targetBefore);
  const proof = {examples, recoveryExamples:[recovery], chronology:operations};
  const viewer = {actions:examples.map(({sequence,level}) => ({sequence,level}))};
  const reset = {level:4, sequence:130, operation:'reset', operationIndex:131, occurrence:1};
  viewer.actions[129].recoveries = [reset];
  const rows = orderedLot1Proof(proof, viewer);
  assert.equal(rows.length, 444);
  assert.equal(rows[130].example, recovery);
  assert.equal(rows[131].example.sequence, 131);
  assert.throws(() => orderedLot1Proof({...proof, recoveryExamples:[]}, viewer));
  for (const change of [{operation:'undo'}, {sequence:131}, {occurrence:2}, {operationIndex:130}]) {
    const modified = structuredClone(viewer);
    Object.assign(modified.actions[129].recoveries[0], change);
    assert.throws(() => orderedLot1Proof(proof, modified));
  }
  delete viewer.actions[129].recoveries;
  assert.throws(() => orderedLot1Proof(proof, viewer));
});

// Replay the ordinary display on a single ELAS receipt. No admission is written here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { readAuditJournal } from './sic-choice-rationale-audit.mjs';
import { measurementStream } from './sic-measured-observation.mjs';
import { evidenceOf, variants } from './build-sic-exact-field-reviews.mjs';
import { ordinaryPresentation } from '../src/sic/decision-reading.ts';
import { planReading } from '../src/sic/resolution-explanation-migration.ts';
import { measuredMetricScene, measuredMetricTransfer } from '../src/logos-engine/v6-metric-composition.ts';

const { reviews } = JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-3/bindings-27.json'));
const votes = new Map(reviews.map(r => [r.action, r]));
assert.equal(votes.size, 61);
assert.equal(votes.size, reviews.length);
assert.equal(new Set(reviews.map(r => r.signature)).size, reviews.length);
const measure = measurementStream(), known = new Set(), actions = new Map(), moves = new Map();
const prior = { reason: [], expectation: [], result: [] };
const white = { reason: 0, expectation: 0, result: 0 };
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const folder = process.argv[2], receipt = JSON.parse(readFileSync(join(folder, 'native.jsonl')));
assert.equal(receipt.trace, '60f1961c0557e740671c286ea1fac6f4c1ffb8f48e41cdaa71d9737fd0303782');
assert.deepEqual(receipt.levelStats.map(l => l.actions), [2, 9, 22, 46, 82, 107]);
assert.ok(receipt.levelStats.every(l => l.won && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs));
let count = 0;
for (const { event: row, error } of readAuditJournal(join(folder, 'native.jsonl.audit.jsonl'))) {
  assert.ok(!error);
  if (row.kind !== 'action') continue;
  const { sequence, level, publicBefore, publicAfter } = row;
  assert.equal(row.game, 'ELAS');
  assert.equal(sequence, actions.size + 1);
  const s = measure(row), vote = votes.get(sequence);
  actions.set(sequence, level);
  evidenceOf(s, known, actions);
  for (const field of Object.keys(prior)) {
    const inputs = variants(s, row.game, publicBefore.palette, known, field);
    const display = x => ordinaryPresentation(x, s.reading);
    const presentations = inputs.map(display);
    const p = presentations.find(v => v.status === 'composed_qualified') ?? presentations[0];
    assert.ok(p.text && p.status !== 'absent');
    white[field] += Number(p.status === 'composed_qualified');
    if (field !== 'reason' || !vote) {
      prior[field].push([p.status, p.text, p.variant]);
      continue;
    }
    const { choice, legacy } = inputs[0], f = choice.facts;
    const ref = x => x.split(':epoch:').at(-1);
    assert.equal(vote.level, level);
    assert.equal(vote.legacy, legacy);
    assert.equal(vote.criterion, choice.criterion);
    assert.equal(ref(choice.capturedAt.observationRef), ref(vote.decisionRef));
    assert.equal(ref(f.controlRef), ref(vote.controlRef));
    assert.equal(f.command, 'ACTION' + s.command);
    const earlier = moves.get(f.controlRef);
    assert.equal(earlier.command, s.command);
    assert.deepEqual(earlier.delta, f.controlDelta);
    assert.deepEqual(s.decisionBoard.rows, publicBefore.frame);
    assert.equal(p.text, vote.text);
    assert.equal(p.variant, 'exact-' + vote.signature);
    assert.equal(p.status, 'composed_qualified');
    const input = { ...inputs[0], returnedRef: undefined, knownEvidence: new Set(known) };
    input.knownEvidence.delete(s.reasoning.evidenceRef);
    assert.deepEqual(planReading(input), { text: vote.text, signature: vote.signature });
    for (const ref of [f.controlRef, choice.capturedAt.observationRef]) {
      const missing = new Set(input.knownEvidence);
      assert.ok(missing.delete(ref));
      const denied = display({ ...input, knownEvidence: missing });
      assert.equal(denied.status, 'prewritten');
      assert.equal(denied.text, legacy);
    }
    assert.equal(display({ ...input, choice: { ...choice, facts: { ...f, alternative: undefined } } }).status, 'prewritten');
    assert.equal(display({ ...input, legacy: legacy + ' ' }).status, 'prewritten');
    prior.reason.push(['prewritten', legacy, undefined]);
    count++;
  }
  // Measure earlier command effects from their own public boards, independently
  // of the move selected later and irrespective of any changed reference.
  if (s.choice?.criterion.startsWith('metric.') && s.command >= 1 && s.command <= 4) {
    const start = measuredMetricScene(publicBefore.frame);
    const move = start && measuredMetricTransfer(start, measuredMetricScene(publicAfter.frame));
    if (move) {
      const width = start.xs.length - 1;
      const delta = [move.destination % width - move.origin % width,
        Math.floor(move.destination / width) - Math.floor(move.origin / width)];
      moves.set(s.reasoning.evidenceRef, { command: s.command, delta });
    }
  }
}
assert.equal(actions.size, 268);
assert.equal(count, reviews.length);
assert.deepEqual(white, { reason: 62, expectation: 173, result: 114 });
// SHA-256 of [status, wording, variant] in chronological order before S27 on 49a59e1a.
assert.equal(digest(prior.reason), '61fc83af71f72311b668918ff4311953d4ae9c1721a025f77930e4ce5891bfc6');
assert.equal(digest(prior.expectation), '9f39f05bfa14953dbb791ae619168e38fb0865de106a4f954bf5fa5e6e1e2cf6');
assert.equal(digest(prior.result), 'c7845ff9ffa091e9ddb62f1c0c360143a5366344e6e313ce2764f11f07abd511');
console.log({ white, count, actions: actions.size, orange: actions.size * 3 - Object.values(white).reduce((a,b) => a+b) });

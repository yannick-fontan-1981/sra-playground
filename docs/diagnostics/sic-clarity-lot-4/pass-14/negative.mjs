import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { exactFieldDigest, exactFieldPresentation, exactFieldSentence as resolutionSentence } from '../../../../src/sic/resolution-explanation-migration.ts';
import { ordinaryPresentation } from '../../../../src/sic/decision-reading.ts';
import { resultClauses } from '../../../../src/sic/resolution-language-en.ts';
import registry from '../../../../src/sic/exact-field-lot4-reviews.json' with { type: 'json' };

const gameCode = 'MIND', fields = ['reason', 'expectation', 'result'];
const seen = new Set(), verified = [0, 0, 0], observed = [];
let actions = 0, negatives = 0;
function reject(input, change, symptom) {
  const candidate = { ...input, ...change };
  const where = 'A' + (input.choice.capturedAt.sequence + 1) + ' ' + input.field + ' ' + symptom;
  assert.equal(exactFieldPresentation(candidate, registry), undefined, where);
  const shown = ordinaryPresentation(candidate);
  assert.notEqual(shown.status, 'composed_qualified', where);
  if (candidate.legacy?.trim()) {
    assert.equal(shown.status, 'prewritten', where);
    assert.equal(shown.text, candidate.legacy.trim(), where);
  }
  negatives++;
}

for await (const line of createInterface({ input: createReadStream(process.argv[2] + '.audit.jsonl'), crlfDelay: Infinity })) {
  if (!line.trim()) continue;
  const r = JSON.parse(line);
  if (r.kind !== 'action' || (r.game ?? r.code) !== gameCode) continue;
  const { summary: step, sequence } = r;
  assert.equal(sequence, ++actions);
  const { choice, reasoning } = step, i = sequence - 1;
  const before = choice.capturedAt.observationRef, returned = reasoning.evidenceRef;
  assert.equal(choice.capturedAt.sequence, i);
  assert.equal(returned, r.receipt.nativeCheck.observationRef);
  if (step.decisionBoard) seen.add(before);
  const prior = new Set(seen);
  seen.add(returned);
  for (const [k, field] of fields.entries()) {
    const token = registry[gameCode][field][i];
    if (!token) continue;
    const legacy = [step.rationale, step.expected, step.result][k];
    const clauses = [[reasoning.why], [reasoning.expected], resultClauses(step)][k];
    const base = { field, gameCode, choice, legacy, palette: r.publicBefore.palette ?? [],
      knownEvidence: k === 2 ? new Set(seen) : prior, returnedRef: k === 2 ? returned : undefined };
    const clause = clauses.find(c => exactFieldDigest({ ...base, clause: c }) === token);
    assert.ok(clause, 'No native witness for A' + sequence + ' ' + field);
    const input = { ...base, clause };
    const positive = exactFieldPresentation(input, registry);
    assert.equal(positive?.status, 'composed_qualified');
    assert.equal(positive.text, resolutionSentence(clause, input.palette, choice));
    assert.deepEqual(ordinaryPresentation(input), positive);
    verified[k]++;

    const refs = new Set([before, ...choice.evidence]);
    if (choice.continuation) refs.add(choice.continuation.observationRef);
    if (k === 2) refs.add(returned);
    for (const ref of refs) {
      const knownEvidence = new Set(input.knownEvidence);
      assert.ok(knownEvidence.delete(ref));
      reject(input, { knownEvidence }, 'missing single proof');
    }
    const facts = structuredClone(choice.facts);
    const key = Object.keys(facts).find(key => Number.isSafeInteger(facts[key])) ?? Object.keys(facts)[0];
    facts[key] = Number.isSafeInteger(facts[key]) ? facts[key] + 1 : facts[key] === null ? false : null;
    assert.notDeepEqual(facts, choice.facts);
    reject(input, { choice: { ...choice, facts } }, 'changed decision fact');
    reject(input, { legacy: (legacy ?? '') + ' [obsolete]' }, 'obsolete inherited text');
    if (k === 2) observed.push(input);
  }
}

assert.equal(actions, 93);
for (const [k, field] of fields.entries()) {
  assert.equal(verified[k], registry[gameCode][field].filter(Boolean).length);
  assert.ok(verified[k] > 0);
}
for (const input of observed) {
  const other = observed.find(o => o.choice.capturedAt.level === input.choice.capturedAt.level &&
    o.returnedRef.slice(-16) !== input.returnedRef.slice(-16) &&
    JSON.stringify(o.clause) !== JSON.stringify(input.clause));
  assert.ok(other);
  reject(input, { returnedRef: other.returnedRef, knownEvidence: new Set([...input.knownEvidence, other.returnedRef]) }, 'another action');
  // The revision is still correct and the reference is available. Only the board hash changed.
  const forged = input.returnedRef.slice(0, -16) + other.returnedRef.slice(-16);
  const swapped = { returnedRef: forged, knownEvidence: new Set([...input.knownEvidence, forged]) };
  assert.ok(exactFieldDigest({ ...input, ...swapped }));
  reject(input, swapped, 'wrong board at correct revision');
  reject(input, { clause: other.clause }, 'another observation with correct receipt');
}
console.log(JSON.stringify({ gameCode, actions, verified, negatives }));

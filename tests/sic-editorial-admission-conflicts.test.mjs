import test from 'node:test';
import assert from 'node:assert/strict';
import { findEditorialAdmissionConflicts, suspendConflictingEditorialAdmissions } from '../scripts/sic-editorial-admission-conflicts.mjs';

const shape = 'a'.repeat(64), other = 'b'.repeat(64);
const entry = { criterion: 'measured.test', variants: [{ id: 'first', reviewed: true,
  match: { path: 'retained', eq: true }, clauseShapeSha256: shape,
  editorialReview: { exampleId: 'GAME:1:1:reason' },
  expectedReview: { reviewed: true, clauseShapeSha256: shape, editorialReview: { exampleId: 'GAME:1:1:expectation' } },
  resultReview: { reviewed: true, clauseShapeSha256: other, editorialReview: { exampleId: 'GAME:1:1:result' } } }] };
const action = { level: 1, sequence: 2, choice: { criterion: 'measured.test', facts: { retained: true } } };
const note = { id: 'GAME:1:2:expectation', game: 'GAME', level: 1, sequence: 2,
  channel: 'expectation', recommendedVerdict: 'hold', clauseShapeSha256: shape };

test('a refused exact field blocks only the colliding approved channel and preserves explicit judgments', () => {
  const input = { game: 'GAME', entries: [entry], actions: [action], judgments: [note] };
  const result = suspendConflictingEditorialAdmissions(input);
  assert.equal(result.conflicts.length, 1);
  assert.equal(result.entries[0].variants[0].expectedReview.reviewed, false);
  assert.equal(result.entries[0].variants[0].reviewed, true);
  assert.equal(result.entries[0].variants[0].resultReview.reviewed, true);
  assert.equal(entry.variants[0].expectedReview.reviewed, true, 'Original review remains immutable');
  assert.equal(note.recommendedVerdict, 'hold');
});

test('a different factual branch or clause shape does not create a conflict, and no approval is inferred', () => {
  const base = { game: 'GAME', entries: [entry], actions: [action], judgments: [note] };
  assert.deepEqual(findEditorialAdmissionConflicts({ ...base, actions: [{ ...action, choice: { ...action.choice, facts: { retained: false } } }] }), []);
  assert.deepEqual(findEditorialAdmissionConflicts({ ...base, judgments: [{ ...note, clauseShapeSha256: other }] }), []);
  assert.deepEqual(findEditorialAdmissionConflicts({ ...base, judgments: [{ ...note, recommendedVerdict: 'accept' }] }), []);
  assert.throws(() => findEditorialAdmissionConflicts({ ...base, actions: [] }), /absent from its native proof/);
});

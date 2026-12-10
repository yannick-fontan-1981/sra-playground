import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { surfaceChoiceRationale, type SurfaceChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

// These are the retained selector facts, not a new game execution or a search
// over the solution. Their complete return is deliberately unavailable here.
const corpus = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/candidate-f-sampled-quality-corpus.json.gz', import.meta.url))).toString());
const samples = corpus.games.find((game: { code: string }) => game.code === 'ETAG').samples;
const sample = (sequence: number) => samples.find((row: { sequence: number }) => row.sequence === sequence);
const factsAt = (sequence: number): SurfaceChoiceFacts => structuredClone(sample(sequence).facts);
const render = (facts: SurfaceChoiceFacts, sequence = 131) => {
  const row = sample(sequence), draft = surfaceChoiceRationale(facts, row.knownCitedEvidence);
  const captured = captureChoiceRationale(draft, { observationRef: row.decisionRef, sequence, level: row.level, stepIndex: 0 });
  assert.ok(captured, 'the premise and distinct check must be valid before the command');
  assert.deepEqual(captured.facts, facts);
  const rebuilt = surfaceChoiceRationale(captured.facts as unknown as SurfaceChoiceFacts, captured.evidence);
  assert.deepEqual(rebuilt, draft, 'captured selector facts must reproduce the complete draft independently');
  return { why: renderSentence(draft.clause), check: draft.expected && renderSentence(draft.expected) };
};

test('surface preparation names the future opening and distinguishes preparation from crossing', () => {
  const facts = factsAt(131), first = render(facts);
  assert.match(first.why, /Right prepares the crossing at row 4, column 5/);
  assert.match(first.why, /4 preparatory moves before the crossing/);
  assert.match(first.check!, /row 5, column 3 reaches row 5, column 4 on the current surface/);
  const route = facts.route as { steps: { kind: 'move' | 'probe'; focus: unknown; expected: unknown }[] };
  const next = render({ ...facts, from: facts.expected, target: route.steps[2]!.focus, expected: route.steps[2]!.expected, remaining: 4 });
  assert.match(next.why, /Up prepares the crossing at row 4, column 5/);
  assert.match(next.why, /3 preparatory moves before the crossing/);
  const crossing = render({ ...facts, kind: 'probe', from: route.steps[4]!.expected, target: route.steps[5]!.focus, expected: null, remaining: 1 });
  assert.match(crossing.why, /Down tests the crossing at row 4, column 5/);
  assert.match(crossing.why, /an unmeasured arrival/);
  assert.doesNotMatch(crossing.why, /preparatory moves|confirmed/);
  assert.match(crossing.check!, /whether.*appears on a different surface/);
});

test('a successful approach context identifies its visible condition and does not transfer to an unpreferred crossing', () => {
  const facts = factsAt(131), preferred = render(facts);
  assert.match(preferred.why, /mapped floor continues beyond the opening at row 4, column 5/);
  assert.match(preferred.why, /earlier crossings with the same context revealed a new exit or revealed the destination/);
  assert.match(preferred.why, /2 reachable crossings has 1 matching crossing/);
  const unpreferred = render({ ...facts, preferred: false });
  assert.doesNotMatch(unpreferred.why, /earlier crossings with the same context|mapped floor continues/);
  assert.match(unpreferred.why, /among 2 untested crossings/);
});

test('the final mapped move names destination contact without asserting completion before the return', () => {
  const rendered = render(factsAt(274), 274);
  assert.match(rendered.why, /shortest route reaches the destination at row 5, column 11 over 1 remaining move/);
  assert.match(rendered.why, /Down tests the contact with the destination at row 5, column 11/);
  assert.match(rendered.check!, /row 4, column 11 reaches row 5, column 11 on the current surface/);
  assert.match(rendered.check!, /Check whether the level is complete/);
  assert.doesNotMatch(rendered.why, /level completed|level is complete/);
});

test('initial surface facts use one-based pixels and retain the exploration goal', () => {
  const initial = render(factsAt(1), 1);
  assert.match(initial.why, /opening at pixel \(13, 28\).*distance to the visible destination at pixel \(23, 33\)/);
  assert.match(initial.why, /Up tests the opening.*identify the next surface/);
  assert.match(initial.check!, /piece at pixel \(13, 33\) reaches pixel \(13, 28\)/);
  assert.match(initial.check!, /Compare the surface and the position of the piece after the crossing/);
  assert.doesNotMatch(initial.check!, /surface changed|surface is different/);
  const approach = render(factsAt(2), 2);
  assert.match(approach.why, /Right follows the visible cells to approach the opening at pixel \(23, 28\)/);
});

test('each retained surface sample recomposes without reading its eventual return', () => {
  for (const row of samples) {
    const rendered = render(factsAt(row.sequence), row.sequence);
    assert.ok(rendered.check);
    assert.doesNotMatch(rendered.why + rendered.check, /undefined|NaN/);
  }
});

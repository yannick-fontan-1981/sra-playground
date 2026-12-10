import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { observedRouteChoiceRationale, observedRouteReturnClause, type RouteChoiceFacts } from '../src/sic/choice-observed-route-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const proof = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/esct-f-editorial-source-proof.json.gz', import.meta.url))).toString());
const example = (sequence: number) => proof.examples.find((row: any) => row.sequence === sequence);
const words = (row: any, facts = row.choice.facts as RouteChoiceFacts) => {
  const choice = observedRouteChoiceRationale(facts, row.choice.evidence)!;
  return { why: renderSentence(choice.clause, row.palette), check: renderSentence(choice.expected!, row.palette) };
};

test('native F timing explains an arrival lead rather than a five-turn duration', () => {
  const row = example(40), original = JSON.stringify(row.choice.facts);
  assert.match(row.phrases.reason, /over 5 turns/);
  assert.match(words(row).why, /leads .* by 5 turns at the passage at row 5, column 9/);
  assert.match(words(row).why, /within 7 moves/);
  assert.doesNotMatch(words(row).why, /over 5 turns/);
  assert.equal(JSON.stringify(row.choice.facts), original, 'Explanation composition cannot rewrite the retained decision facts');
});

test('an absent marker is an open observation question, not a claim that a mark remains visible', () => {
  for (const sequence of [69, 114]) {
    const row = example(sequence);
    assert.equal(row.choice.facts.selected.rival.cue, null);
    assert.match(words(row).check, /Check whether the next mark .* is visible/);
    assert.doesNotMatch(words(row).check, /remain visible|disappear/);
  }
});

test('the reopening check follows the prior wall state and transfers to a different location and color', () => {
  const row = example(115), native = row.choice.facts as RouteChoiceFacts;
  assert.ok(native.before.walls.includes(native.selected.target));
  assert.match(words(row).check, /passage at row 8, column 9 opens/);
  assert.doesNotMatch(words(row).check, /remains open/);
  for (const [at, ink] of [[30, 11], [42, 8]]) {
    const facts = structuredClone(native);
    facts.selected.target = at!;
    facts.selected.rival = { ...facts.selected.rival!, color: ink!, cell: at!, cue: null };
    facts.before.walls = [at!];
    const closed = words(row, facts);
    assert.match(closed.check, /passage .* opens/);
    assert.doesNotMatch(closed.check, /remains open|brown rival/);
    facts.before.walls = [];
    assert.match(words(row, facts).check, /passage .* remains open/);
  }
});

test('a hidden hold stays unconfirmed when the next plan relies on it', () => {
  const row = example(82);
  assert.equal(row.choice.facts.source.previousMatched, null);
  assert.match(words(row).why, /hold .* remains unconfirmed/);
  assert.doesNotMatch(words(row).why, /piece .* remains held/);
  assert.match(words(row).check, /plan requires that .* inferred wall .* remains closed/);
  const resultRow = example(81);
  const observation = resultRow.receipt.nativeCheck.observationFacts;
  assert.equal(observation.matched, null);
  const result = renderSentence(observedRouteReturnClause(observation), resultRow.palette);
  assert.match(result, /piece covers the square .* hold .* remains unconfirmed/);
  assert.doesNotMatch(result, /confirmed the hold/);
});

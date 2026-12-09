import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fieldChoiceRationale } from '../src/sic/choice-field-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const retained = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-next-source-acceptance.json', import.meta.url), 'utf8'));
const rows = new Map<number, any>(retained.examples.map((row: any) => [row.sequence, row]));
const factsAt = (sequence: number) => ({ ...structuredClone(rows.get(sequence).choice.facts), evidence: rows.get(sequence).choice.evidence });
const render = (facts: any, sequence = 12) => renderSentence(fieldChoiceRationale(facts).clause, rows.get(sequence).palette);

test('a spatial tie only includes candidates with the maximal contributing-pattern count', () => {
  for (const [sequence, population] of [[5, 2], [12, 2], [27, 4], [28, 3], [29, 2]]) {
    const facts = factsAt(sequence), text = render(facts, sequence);
    assert.match(text, /gives priority to eligible cells with the most pattern requirements/);
    assert.ok(text.includes(`among ${population} tied cells`));
    assert.ok(!text.includes(`among ${facts.alternatives.length + 1} eligible cells`));
    const selected = facts.box.slice(0, 2), lower = facts.alternatives.filter((other: any) => other.sources < facts.sourcePoints.length);
    assert.ok(lower.some((other: any) => {
      const [x, y] = other.address.split(',').map(Number);
      return x < selected[0] || x === selected[0] && y < selected[1];
    }), 'a lower-priority candidate really precedes the selected cell spatially');
    const tied = facts.alternatives.filter((other: any) => other.sources === facts.sourcePoints.length);
    assert.equal(tied.length + 1, population);
  }
  const facts = factsAt(5), equalized = structuredClone(facts);
  equalized.alternatives.forEach((other: any) => { other.sources = equalized.sourcePoints.length; });
  const allEqual = render(equalized, 5);
  assert.match(allEqual, /among 7 eligible cells/);
  assert.doesNotMatch(allEqual, /most pattern requirements|2 tied cells/);
  assert.notEqual(allEqual, render(facts, 5), 'changing the actual ordering fact changes the explained priority and population');
});

test('the distinct required color is not hidden by two repeated exclusions', () => {
  for (const sequence of [12, 13]) {
    const facts = factsAt(sequence), text = render(facts, sequence);
    assert.match(text, /requires the red cell .* to differ from red/);
    assert.match(text, /white square of the pattern at pixel .* requires the selected red cell to match orange/);
    assert.doesNotMatch(text, /additional requirements/);
    const changed = structuredClone(facts), equality = changed.correspondences.find((vote: any) => vote.sameAsReference);
    equality.referenceColor = 9;
    equality.glyph[equality.anchorCell[1]][equality.anchorCell[0]] = 9;
    changed.allowed = [9];
    const changedText = render(changed, sequence);
    assert.match(changedText, /requires the selected red cell to match blue/);
    assert.doesNotMatch(changedText, /requires the selected red cell to match orange/);
    assert.notEqual(changedText, text);
  }
});

test('already-satisfied exclusions remain explicit and grouping is limited to the same relation', () => {
  const facts = factsAt(26), text = render(facts, 26);
  assert.equal(facts.correspondences.filter((vote: any) => vote.satisfied).length, 2);
  assert.match(text, /requires the blue cell .* to differ from blue/);
  assert.match(text, /gray squares of the patterns at pixel \(32, 42\) and pixel \(24, 26\) require the selected blue cell to differ from orange/);
  assert.doesNotMatch(text, /additional requirements|3 conflicting|3 unmatched/);
  const changed = structuredClone(facts), last = changed.correspondences.at(-1);
  last.referenceColor = 8; last.glyph[last.anchorCell[1]][last.anchorCell[0]] = 8;
  const changedText = render(changed, 26);
  assert.match(changedText, /requires the selected blue cell to differ from orange/);
  assert.match(changedText, /requires the selected blue cell to differ from red/);
  assert.doesNotMatch(changedText, /gray squares of the patterns/);
  assert.notEqual(changedText, text, 'a new independent color restriction must split the group');
});

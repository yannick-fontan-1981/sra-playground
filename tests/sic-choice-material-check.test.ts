import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { checkedMaterialChoice } from '../src/sic/choice-material-check.ts';
import { mergeDemandChoice } from '../src/sic/choice-motion-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { observedMaterialReturn } from '../src/sic/material-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const dir = 'docs/diagnostics/sic-clarity-lot-3/';
const packets = readdirSync(dir).filter(file => /^series-12-SU15-\d+\.json\.gz$/.test(file))
  .flatMap(file => JSON.parse(gunzipSync(readFileSync(dir + file)).toString()));
const sample = (n: number) => packets.find(p => p.action === n);
function question(n: number) {
  const p = sample(n), c = p.summary.choice;
  // Only frozen premises from the selection enter the composer.
  const raw = checkedMaterialChoice(c.facts, c.evidence);
  splitNativeState(raw, 'choice');
  const choice = captureChoiceRationale(raw, c.capturedAt);
  assert.ok(choice?.expected && isReasoningClause(choice.expected), 'missing check ' + n);
  assert.deepEqual(choice.clause, mergeDemandChoice(c.facts, c.evidence).clause);
  return renderSentence(choice.expected, p.before.palette);
}

test('each stock, contact, mixed and joint decision has a pre-click test without changing the rationale', () => {
  assert.equal(packets.length, 122);
  for (let n = 23; n <= 122; n++) assert.match(question(n), /^Check whether /);
  assert.match(question(23), /cyan squares at pixel \(56, 24\).*\(62, 24\).*magenta square.*2 pixels.*\(59, 24\)/);
  assert.match(question(34), /gap narrows between the magenta squares/);
  assert.match(question(38), /yellow square at pixel \(25, 25\).*receiver at pixel \(10, 51\).*whether the arrival completes/);
  assert.match(question(63), /farther from the squares.*stay in place/);
  assert.match(question(78), /gap narrows.*color.*size.*contact/);
  assert.match(question(79), /patterned piece.*advances while the square stays/);
});

test('the next projection is distinct from the end of a route and from the returned board', () => {
  assert.match(question(82), /square is at pixel \(6, 36\).*patterned piece is at pixel \(29, 48\).*complete square.*complete pattern/);
  assert.doesNotMatch(question(82), /\(25, 44\)|\(58, 56\)/);
  assert.match(question(119), /orange square.*5 pixels.*\(29, 56\).*purple square.*3 pixels.*\(12, 56\).*\(53, 48\).*Compare these centers/);
  assert.doesNotMatch(question(119), /\(16, 57\)/);
  assert.match(question(95), /whether the yellow squares.*form an orange square.*5 pixels/);
  assert.match(question(97), /pink patterns.*new pattern.*preserves 2 squares and 1 other pattern/);
  assert.doesNotMatch(question(97), /green/);
  assert.match(question(98), /approaches the red square.*color.*size/);
  assert.match(question(113), /approaches the matching pattern.*preserves 2 squares and 1 other pattern/);
  assert.match(question(118), /preserves 2 squares\.$/);
});

test('uncorroborated recipes, changed assignments and conflicting or absent projections fall back', () => {
  const c = (n: number) => structuredClone(sample(n).summary.choice);
  const merge = c(23), split = c(38), contact = c(82), glyph = c(97), route = c(119), protect = c(63), gather = c(113);
  merge.facts.recipe.evidence = 'unseen';
  split.facts.selection.compared[0].receptor = [0, 0, 1, 1];
  contact.facts.projected = null;
  glyph.facts.selection.affected = [];
  route.facts.projected.pop();
  protect.facts.projected.pop();
  gather.facts.selection.target = [0, 0];
  for (const x of [merge, split, contact, glyph, route, protect, gather]) {
    assert.equal(checkedMaterialChoice(x.facts, x.evidence).expected, undefined);
  }
  assert.equal(checkedMaterialChoice(c(23).facts, []).expected, undefined);
});

test('the spare requires a single continuous complete pattern across all returned frames', () => {
  const p = structuredClone(sample(97)), c = p.summary.choice;
  const finding = () => {
    const result = observedMaterialReturn(c, p.receipt, false, {
      before: p.before.frame, after: p.after.frame, frames: p.after.frames,
    });
    assert.ok(result && isReasoningClause(result));
    return renderSentence(result, p.before.palette);
  };
  assert.match(finding(), /unselected piece with a pink pattern moved from pixel \(24, 56\) to pixel \(20, 56\).*Both squares/);
  p.after.frames[2] = p.before.frame;
  assert.doesNotMatch(finding(), /unselected/);
});

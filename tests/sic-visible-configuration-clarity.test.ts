import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { visibleConfigurationChoiceRationale, type VisibleConfigurationChoiceFacts } from '../src/sic/choice-visible-configuration-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const currentRef = 'catalogue-clarity:epoch:6:revision:90:frame:abcdef90';
const priorRef = 'catalogue-clarity:epoch:6:revision:89:frame:abcdef89';
const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#666666', '#333333', '#000000',
  '#E53AA3', '#FF7BCC', '#F93C31', '#1E93FF', '#88D8F1', '#FFDC00', '#FF851B', '#921231', '#4FCC30', '#A356D6'];
const valueSets = [[4, 9, 10], [4, 9, 10], [11, 14, 8]];
const tuples = valueSets[0]!.flatMap(a => valueSets[1]!.flatMap(b => valueSets[2]!.map(c => [a, b, c])));
const signature = (tuple: readonly number[]) => tuple.join(',');

function facts(current = [10, 4, 14], expected = [4, 4, 14], target = expected, factor = 0, distance = 1): VisibleConfigurationChoiceFacts {
  const cards = tuples.map((values, index) => ({ values, border: signature(values) === signature(current) ? 7 : signature(values) === signature(target) ? 9 : 8,
    box: [2 + (index % 9) * 6, 40 + Math.floor(index / 9) * 5, 6 + (index % 9) * 6, 42 + Math.floor(index / 9) * 5] as const }));
  return {
    visited: 26, total: 27, distance, ties: 1, factor, from: current[factor]!, to: expected[factor]!, cycle: valueSets[factor]!, known: true,
    cycleSupport: { values: valueSets[factor]!, input: 'ACTION6', ref: priorRef },
    current, expected, target, cards, visitedKeys: cards.filter(card => signature(card.values) !== signature(target)).map(card => signature(card.values)),
    controls: valueSets.map((values, index) => ({ values, active: current[index]!, box: [13 + 14 * index, 16, 21 + 14 * index, 24] as const,
      swatches: values.map((value, slot) => ({ value, box: [14 + 14 * index + slot * 3, 28, 15 + 14 * index + slot * 3, 29] as const })) })),
  };
}

function render(f: VisibleConfigurationChoiceFacts) {
  const raw = visibleConfigurationChoiceRationale(f, [currentRef, priorRef]);
  assert.ok(raw);
  const captured = captureChoiceRationale(raw, { observationRef: currentRef, sequence: 89, level: 6, stepIndex: 0 });
  assert.ok(captured?.expected);
  return { raw: captured, why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
}

test('the final listed configuration distinguishes 26 visited from 1 remaining and names the wrapped swatches', () => {
  const { raw, why, check } = render(facts());
  assert.match(why, /26 of 27 cards have a recorded visit\. 1 unvisited card remains\./);
  assert.match(why, /planned route requires 1 click to reach the unvisited card at pixel/);
  assert.match(why, /fewest clicks among the compared routes/);
  assert.match(why, /swatch sequence of the first control at pixel \(18, 21\) matches a recorded sequence of 3 swatches/);
  assert.match(why, /from the last swatch at pixel \(21, 29\) to the first swatch at pixel \(15, 29\)/);
  assert.match(check, /other controls should keep the current values/);
  assert.match(check, /card at pixel.*becomes active/);
  assert.match(check, /All 27 cards should have a recorded visit/);
  assert.match(check, /Check whether the game completes this level/);
  assert.doesNotMatch(why + check, /1 of 27 unvisited|completed|will/);
  assert.equal(raw.facts.fromSwatch, 3);
  assert.equal(raw.facts.toSwatch, 1);
  assert.deepEqual(raw.facts.expected, [4, 4, 14]);
  assert.equal(raw.facts.immediateAlreadyVisited, false);
});

test('changing the actual selected factor changes the control address while retaining the other values', () => {
  const first = render(facts());
  const second = render(facts([4, 10, 14], [4, 4, 14], [4, 4, 14], 1));
  assert.match(first.check, /first control at pixel \(18, 21\)/);
  assert.match(second.check, /second control at pixel \(32, 21\)/);
  assert.notEqual(first.check, second.check);
  assert.deepEqual(second.raw.facts.current, [4, 10, 14]);
  assert.deepEqual(second.raw.facts.expected, [4, 4, 14]);
});

test('an unverified cycle remains an experiment even when the shortest planned route is one click', () => {
  const base = facts([4, 4, 11], [9, 4, 11]);
  const { raw, why, check } = render({ ...base, visited: 1, visitedKeys: ['4,4,11'], known: false, cycleSupport: null, ties: 3 });
  assert.equal(raw.criterion, 'catalogue_detail.test_new_factor_cycle');
  assert.match(why, /1 of 27 cards has a recorded visit\. 26 unvisited cards remain/);
  assert.match(why, /rightward order of the controls ranks the selected route first among 3 shortest routes/);
  assert.match(why, /cycle of 3 swatches remains unconfirmed/);
  assert.match(why, /control at pixel \(18, 21\) may change/);
  assert.doesNotMatch(why, /earlier returns supported/);
  assert.match(check, /2 of 27 cards should have a recorded visit/);
  assert.doesNotMatch(check, /completes this level/);
});

test('a two-click route reuses a visited intermediate card without claiming a new visit on its first edge', () => {
  const { raw, why, check } = render(facts([4, 4, 14], [9, 4, 14], [10, 4, 14], 0, 2));
  assert.equal(raw.facts.immediateAlreadyVisited, true);
  assert.match(why, /planned route requires 2 clicks/);
  assert.match(why, /This step uses the visited card at pixel.*to reach the unvisited card/);
  assert.match(check, /visited card at pixel.*becomes active/);
  assert.match(check, /26 of 27 cards should have a recorded visit/);
  assert.doesNotMatch(check, /All 27|completes this level/);
});

test('inconsistent cycle, other-control movement or a visited destination cannot get the detailed certificate', () => {
  const base = facts();
  assert.equal(visibleConfigurationChoiceRationale({ ...base, to: 9, expected: [9, 4, 14] }, [currentRef]), undefined);
  assert.equal(visibleConfigurationChoiceRationale({ ...base, expected: [4, 9, 14] }, [currentRef]), undefined);
  assert.equal(visibleConfigurationChoiceRationale({ ...base, visitedKeys: [...base.visitedKeys, '4,4,14'] }, [currentRef]), undefined);
  assert.equal(visibleConfigurationChoiceRationale({ ...base, controls: base.controls.map((control, index) => index ? control : { ...control, swatches: [] }) }, [currentRef]), undefined);
});

test('the ordered legend and selected tuple are immutable decision-time witnesses', () => {
  const base = facts();
  const values = [...base.controls[0]!.values];
  const expected = [...base.expected];
  const controls = base.controls.map((control, index) => index ? control : { ...control, values });
  const { raw, why } = render({ ...base, expected, controls, cycle: values });
  values.reverse(); expected[1] = 9;
  assert.deepEqual(raw.facts.cycle, [4, 9, 10]);
  assert.deepEqual(raw.facts.expected, [4, 4, 14]);
  assert.equal(renderSentence(raw.clause, palette), why);
});

test('a matching palette from a different control or level does not become a claimed test of this control', () => {
  const base = facts();
  const oldRef = 'catalogue-clarity:epoch:1:revision:3:frame:abcdef03';
  const support = { values: [...base.cycle], input: 'ACTION1', ref: oldRef };
  const raw = visibleConfigurationChoiceRationale({ ...base, cycleSupport: support }, [currentRef, oldRef]);
  assert.ok(raw);
  const why = renderSentence(raw.clause, palette);
  assert.match(why, /swatch sequence of the first control.*matches a recorded sequence of 3 swatches/);
  assert.doesNotMatch(why, /returns supported.*for the first control|verified.*first control|tested.*first control/);
  assert.deepEqual(raw.facts.cycleSupport, support);
  assert.ok(raw.evidence.includes(oldRef));
  assert.equal(visibleConfigurationChoiceRationale({ ...base, cycleSupport: support }, [currentRef]), undefined);
  assert.equal(visibleConfigurationChoiceRationale({ ...base, cycleSupport: { ...support, values: [4, 9] } }, [currentRef, oldRef]), undefined);
  assert.equal(visibleConfigurationChoiceRationale({ ...base, cycleSupport: null }, [currentRef]), undefined);
  support.values.reverse();
  assert.deepEqual((raw.facts.cycleSupport as typeof support).values, [4, 9, 10]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { visualPatternChoiceRationale } from '../src/sic/choice-visual-pattern.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'test:epoch:3:revision:7:frame:abc';
const stamp = { observationRef: ref, sequence: 6, level: 3, stepIndex: 0 };
const cycle = period => ({ model:'mask_cycle', law:'finite_cyclic_value', period, support_ranks:[0,1,2,4,5] });
function sample(selected = 0, offset = 0) {
  const row = (n,y) => Array.from({length:n}, (_,i) => [offset+i*8,y,offset+i*8+6,y+6]);
  const cards = row(6,2), optionBoxes = row(4,21);
  const layers = [2,3,3,3].map((period,i) => ({ palette_value:i+1, laws:[cycle(period)] }));
  return { options: optionBoxes.length, missing:3, target:cards[3], cards, optionBoxes,
    option: optionBoxes[selected], click:[offset+selected*8+3,24], laws:{layers} };
}
function run(f) {
  const choice = captureChoiceRationale(visualPatternChoiceRationale(f, [ref]), stamp);
  assert.ok(choice);
  assert.deepEqual(choice.evidence,[ref]);
  assert.deepEqual(choice.facts,f);
  return {why:renderSentence(choice.clause), check:renderSentence(choice.expected)};
}

test('Only co-supported layers share a period and reference card', () => {
  const f = sample(), a = run(f);
  assert.match(a.why, /repeats every 2 cards, so match it to the second card from the left/);
  assert.match(a.why, /repeat every 3 cards, so match them to the first card from the left/);
  assert.equal(a.why.match(/every 3 cards/g).length,1);
  f.laws.layers[1].laws[0].support_ranks = [1,2,4,5];
  assert.equal(run(f).why.match(/every 3 cards/g).length,2);
  assert.deepEqual(run(f).check, a.check);
});

test('Ranks are independent of absolute position and the missing card', () => {
  for (const [i,offset,name] of [[0,1,'first'],[2,7,'third']]) {
    const f = sample(i,offset), a = run(f);
    assert.ok(a.why.includes('1 of 4 options fits the pattern at the fourth position from the left'));
    const point = 'pixel (' + (f.click[0]+1) + ', 25)';
    assert.ok(a.why.includes('select the ' + name + ' option from the left at ' + point));
    assert.ok(a.check.includes(point));
  }
  for (const corrupt of [f=>delete f.optionBoxes, f=>f.click[0]++, f=>f.options++, f=>f.optionBoxes.reverse(),
    f=>f.optionBoxes[1]=f.optionBoxes[0], f=>f.target=f.cards[4], f=>f.cards[1][1]++]) {
    const f = sample(); corrupt(f);
    assert.doesNotMatch(run(f).why, /from the left/);
  }
  assert.equal(captureChoiceRationale(visualPatternChoiceRationale(sample(), []), stamp), undefined);
});

test('Outline direction, color and interior fill are distinct predictions', () => {
  for (const [turn, name] of [[1,'clockwise'],[-1,'counterclockwise']]) {
    const f = sample();
    f.laws = { color_laws:[cycle(3)], geometry_laws:[{ model:'shape_and_enclosed_fill',
      outer_shape_laws:[{model:'rigid_card_rotation',quarter_turn_step:turn}], fill_laws:[cycle(2)] }] };
    const { why } = run(f);
    assert.ok(why.includes('The outline rotates a quarter turn ' + name + ' between adjacent cards.'));
    assert.match(why,/color repeats every 3 cards.*first card.*fill repeats every 2 cards.*second card/);
  }
});

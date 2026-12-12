import assert from 'node:assert/strict';
import test from 'node:test';
import { framedStepChoice } from '../src/sic/framed-step-clarity.ts';
import { action, count, isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function route(index = 0) {
  const step = { walk:[{step:[3,5]}, {step:[3,4]}] };
  const refills = [
    {at:[9,7],steps:6,before:3,after:12},
    {at:[3,9],steps:12,before:7,after:12},
    {at:[2,4],steps:18,before:7,after:12},
  ];
  const choice = { kind:'cycle', purpose:'test_shape', input:'ACTION1', target:[3,3], step, index,
    distance:23, reserve:8, model:{at:[3,6]}, known:{}, budget:{end:'exit', endAt:[1,1], nextSteps:3, refills} };
  const { why, expected } = framedStepChoice(choice as any)!;
  assert.ok(why && isReasoningClause(why) && why.kind === 'sentences');
  return { why, expected };
}

test('Shared reserve ceilings retain each initial reading and delay from the current decision', () => {
  const { why, expected } = route(1);
  const raw = structuredClone(why);
  const words = renderSentence(why);
  assert.deepEqual(why, raw);
  assert.match(words, /station at pixel \(4, 4\) in 2 moves.*exit at pixel \(2, 2\) in 22 moves/);
  assert.match(words, /covers 7 moves.*needs 15 additional moves/);
  assert.match(words, /Refills should raise the reserve to 12 moves, from 3 at pixel \(10, 8\) in 5 moves, from 7 at pixel \(4, 10\) in 11 moves, and from 7 at pixel \(3, 5\) in 17 moves/);
  assert.match(renderSentence(expected), /pixel \(4, 5\).*6 moves/);
  assert.doesNotMatch(renderSentence(expected), /refill|11 moves|17 moves/);
  assert.match(renderSentence(route().why), /in 6 moves.*in 12 moves.*in 18 moves/);
});

test('A pair stays explicit and only identical increases share both readings', () => {
  const { why } = route();
  assert.match(renderSentence({ ...why, clauses:why.clauses.slice(-2) }),
    /In 12 moves, the refill.*from 7 moves to 12 moves.*In 18 moves, the refill.*from 7 moves to 12 moves/);
  const identical = structuredClone(why);
  Object.assign(identical.clauses.at(-3), { origin:count('move',7) });
  assert.match(renderSentence(identical),
    /from 7 to 12 moves at pixel \(10, 8\) in 6 moves, at pixel \(4, 10\) in 12 moves, and at pixel \(3, 5\) in 18 moves/);
  for (const edit of [
    {negative:true}, {tense:'past'}, {purpose:action('move')}, {inMoves:12},
    {destination:{preposition:'to',term:count('move',11)}},
    {origin:count('move',7,9)}, {origin:count('move',7,undefined,'predicted')},
  ]) {
    const changed = structuredClone(why);
    Object.assign(changed.clauses.at(-1), edit);
    assert.doesNotMatch(renderSentence(changed), /Refills should/);
  }
});

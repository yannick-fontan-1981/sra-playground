import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explainBoundExchangeStep } from '../src/sic/observed-exchange.ts';
import { boundExchangeChoiceFromFacts } from '../src/sic/choice-bound-exchange-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/sic-choice-transport-decisions.json', import.meta.url), 'utf8')).decisions;
const row = (criterion: string) => structuredClone(fixtures.find((item: any) => item.criterion === 'exchange.' + criterion));

function read(item: any) {
  const value = explainBoundExchangeStep(item.plan, item.index, item.evidence).choice;
  const at = { observationRef: item.ref, sequence: item.sequence - 1, level: item.level, stepIndex: item.index };
  const captured = captureChoiceRationale(value, at);
  assert.ok(captured?.expected);
  const replay = boundExchangeChoiceFromFacts(JSON.parse(JSON.stringify(value.facts)), value.evidence);
  assert.deepEqual(captureChoiceRationale(replay, at), captured);
  return { criterion: captured.criterion, why: renderSentence(captured.clause), check: renderSentence(captured.expected) };
}

test('arrival takes priority over a route-wide pressure target, including one held by a hazard', () => {
  const item = row('keep_pressure_while_crossing');
  const { plan, index } = item, before = plan.steps[index - 1].after, step = plan.steps[index];
  const target = plan.pressureTarget;
  for (const pose of [before, step.after]) {
    pose.pieces = pose.pieces.filter((cell: string) => cell !== target);
    pose.threats = [target];
  }
  plan.field.exit = step.after.actor;
  const outcome = read(item);
  assert.equal(outcome.criterion, 'exchange.reach_identified_exit');
  assert.match(outcome.why, /Left can move the controlled piece from pixel \(45, 36\) to the known exit at pixel \(42, 36\)/);
  assert.doesNotMatch(outcome.why, /control at|hold|pressure/);
  assert.match(outcome.check, /reaches the known exit at pixel \(42, 36\).*whether the game records level completion/);
  plan.field.exit = '17,35';
  const held = read(item);
  assert.equal(held.criterion, 'exchange.keep_pressure_while_crossing');
  assert.match(held.why, /tracked hazard holds the control.*keep the passage .* open/);
  assert.doesNotMatch(held.check, /level completion/);
});

test('separate the approach to an unknown control from the actual test and keep the response open', () => {
  const item = row('approach_unmeasured_control');
  const { plan } = item;
  plan.pressureProbe = { pathLength: plan.steps.length, terminal: plan.steps.at(-1).after, initiallyHeld: false, visitedPoses: 8 };
  const approach = read(item);
  assert.match(approach.why, /Up can move the controlled piece to pixel \(9, 45\).*1 move to reach the control/);
  assert.equal(approach.check, 'Check whether the controlled piece reaches pixel (9, 45).');
  item.index++;
  const contact = read(item);
  assert.match(contact.why, /onto the control to test its effect/);
  assert.match(contact.check, /reaches pixel \(9, 42\).*whether a passage changes/);
  assert.doesNotMatch(contact.why, /requires|is open/);
});

test('leaving a piece, preserving pressure, entering a passage and arriving are separate claims', () => {
  const swap = read(row('exchange_to_hold_control'));
  assert.match(swap.check, /movable piece occupies pixel \(45, 39\).*passage at pixel \(24, 36\) stays open/);
  const maintained = read(row('keep_pressure_while_crossing'));
  assert.match(maintained.why, /movable piece holds the control at pixel \(45, 39\)/);
  const crossing = read(row('cross_open_passage'));
  assert.match(crossing.why, /passage at pixel \(24, 36\) is open because the control at pixel \(45, 39\) is held/);
  assert.doesNotMatch(crossing.check, /level completion/);
  const walk = read(row('use_unoccupied_route'));
  assert.match(walk.why, /5 moves to reach the known exit/);
  assert.doesNotMatch(walk.check, /level completion/);
});

test('a truncated route does not make a claim about distance to the exit', () => {
  const item = row('use_unoccupied_route');
  item.plan.steps.length = 1;
  assert.doesNotMatch(read(item).why, /remaining|to reach the known exit/);
});

test('the check keeps both opening and closing visible on the command that changes the controls', () => {
  const item = row('use_unoccupied_route'), { plan } = item;
  const landing = plan.steps[0].after.actor;
  const stamp = Object.values(plan.field.doors)[0] as object;
  plan.field.doors = { '10,8': { ...stamp, controls: [plan.pose.actor] },
    '11,15': { ...stamp, controls: [landing] } };
  const { check } = read(item);
  assert.match(check, /passage at pixel \(12, 16\) opens/);
  assert.match(check, /passage at pixel \(11, 9\) closes/);
});

test('all retained bound-exchange decisions reconstruct the same Why and Check from their own facts', () => {
  for (const item of fixtures.filter((candidate: any) => candidate.kind === 'exchange_bound')) {
    const output = read(item);
    assert.equal(output.criterion, item.criterion);
    assert.match(output.check, /^Check whether the controlled piece reaches/);
  }
});

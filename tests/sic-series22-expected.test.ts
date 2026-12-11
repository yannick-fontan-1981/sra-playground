import assert from 'node:assert/strict';
import test from 'node:test';
import { choiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { landingCheck, profileCheck, assemblyCheck } from '../src/sic/choice-preparation-checks.ts';
import { action, renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';

const base = (facts: Record<string, unknown>) => choiceRationale('trial', action('test'), facts, ['prior']);
function wording(r: ChoiceRationale) {
  assert.ok(r.expected && isReasoningClause(r.expected));
  return renderSentence(r.expected);
}

test('a landing checks its own target and the next highlight, without projecting a completed level', () => {
  const context = { arrival: [4, 2] as const, previous: [1, 5] as const, next: [8, 3] as const, groups: [] };
  const first = landingCheck(base({ kind: 'plain' }), context);
  assert.match(wording(first), /pixel \(5, 3\).*highlight.*pixel \(9, 4\)/);
  assert.match(wording(landingCheck(base({ atExit: true }), context)), /exit at pixel \(5, 3\) and the level advances/);
  assert.match(wording(landingCheck(base({ mark: true }), context)), /after the next departure/);
  assert.match(wording(landingCheck(base({ provisional: true }), context)), /mark at pixel \(2, 6\)/);
  assert.equal(landingCheck(base({ changesPhase: true }), context).expected, undefined);
  assert.match(wording(landingCheck(base({ changesPhase: true, phase: 2, nextPhase: 4 }), {
    ...context, groups: [{ ink: 4, point: [3, 8] }, { ink: 2, point: [7, 6] }],
  })), /from .*pixel \(8, 7\) to .*pixel \(4, 9\)/);
});

test('a tool probe retains the original sequence and a predicted tool checks the new heights', () => {
  const q = base({ phase: 'test_framed_profile_tool', focus: 1, profile: [1, 2, 3], projectedProfile: [3, 2, 1] });
  const context = { bands: 3, next: 1, command: 'ACTION4', orderingProbe: false };
  assert.match(wording(profileCheck(q, context)), /3 pixels, 2 pixels, and 1 pixel.*other profiles stay unchanged/);
  assert.match(wording(profileCheck(q, { ...context, orderingProbe: true })), /1 pixel, 2 pixels, and 3 pixels.*order/);
  const carry = base({ phase: 'carry_profile_to_receiver_band', focus: 1, profile: [4, 1], held: true });
  assert.equal(profileCheck(carry, context).expected, undefined);
  assert.match(wording(profileCheck(carry, { ...context, next: 2, command: 'ACTION2' })), /held profile moves to the last row/);
});

test('a rotation test keeps its direction open until measured and delivery binds both sites', () => {
  const at = { click: [4, 2] as const, child: [7, 3] as const };
  const orient = { strategy: 'orient_produced_core' };
  assert.doesNotMatch(wording(assemblyCheck(base(orient), at)), /clockwise/);
  assert.match(wording(assemblyCheck(base({ ...orient, measuredTurn: 1 }), at)), /clockwise by a quarter turn.*pixel \(8, 4\)/);
  const delivery = base({ strategy: 'deliver_produced_piece' });
  assert.equal(assemblyCheck(delivery, at).expected, undefined);
  assert.match(wording(assemblyCheck(delivery, { ...at, frame: at.click })), /leave pixel \(8, 4\).*frame at pixel \(5, 3\)/);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { supportLinkChoiceRationale, type SupportLinkChoiceFacts } from '../src/sic/choice-support-link-rationale.ts';
import type { LinkedSupportLinkPlan } from '../src/sic/linked-support-route.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const evidence = ['support-link-test:epoch:6:revision:85:frame:abc'];
const p: LinkedSupportLinkPlan = {
  actorRoom: [1, 10, 25, 54], destinationRoom: [30, 10, 55, 54],
  carried: false, freeLoad: [33, 49, 35, 51], emptyPlates: [[48, 54, 52, 54]], occupiedPlates: [[40, 54, 44, 54]],
  selected: 0, buttons: [{ button: [4, 2, 11, 4], color: 9 }, { button: [17, 2, 24, 4], color: 12 }],
  links: [[3, 47, 3, 54], [55, 35, 55, 42]],
  entry: { box: [3, 47, 3, 54], normal: [1, 0], slot: 0, index: 2 },
  exit: { box: [30, 47, 30, 54], slot: 1, index: 4 },
  pending: [{ slot: 1, index: 4, box: [30, 47, 30, 54], point: [30, 50] }],
  routeCost: 11.25, eligibleRoutes: 4,
};
const selecting: SupportLinkChoiceFacts = {
  kind: 'select', actor: [9, 51, 11, 54], target: [17, 2, 24, 4], command: 6, point: [20, 3], plan: p,
};

test('selecting the next portal slot prepares its placement without promising movement', () => {
  const choice = supportLinkChoiceRationale(selecting, evidence);
  assert.ok(choice && choice.expected);
  assert.ok(captureChoiceRationale(choice, { observationRef: evidence[0]!, sequence: 85, level: 6, stepIndex: 0 }));
  const why = renderSentence(choice.clause), expected = renderSentence(choice.expected);
  assert.match(why, /plate at pixel \(51, 55\) needs a load to stay occupied when the moving piece leaves, so the plan uses the free load at pixel \(35, 51\)/);
  assert.match(why, /Select the control at pixel \(21, 4\) to prepare the placement of the symbol at pixel \(31, 51\)/);
  assert.match(why, /Leave the placed load on the occupied plate at pixel \(43, 55\)/);
  assert.match(expected, /selection mark moves to the control at pixel \(21, 4\)/);
  assert.match(expected, /moving piece stays at pixel \(11, 53\)/);
  assert.doesNotMatch(expected, /piece reaches|piece approaches/);
  assert.deepEqual(choice.facts, selecting);
});

test('a restored link identifies the displaced symbol and preserves the already correct end', () => {
  const facts: SupportLinkChoiceFacts = { ...selecting, kind: 'place', target: p.exit.box, point: [30, 50],
    plan: { ...p, selected: 1 } };
  const choice = supportLinkChoiceRationale(facts, evidence);
  assert.ok(choice && choice.expected);
  const why = renderSentence(choice.clause), expected = renderSentence(choice.expected);
  assert.match(why, /repositioning of the symbol from pixel \(56, 39\) to pixel \(31, 51\)/);
  assert.match(why, /opening at pixel \(4, 51\) matches the planned position/);
  assert.match(expected, /symbol stays at pixel \(4, 51\)/);
  assert.match(expected, /moving piece stays at pixel \(11, 53\)/);
  assert.doesNotMatch(expected, /piece reaches|piece approaches/);
});

test('two missing ends stay a two-placement plan and never describe the wrong end as ready', () => {
  const plan: LinkedSupportLinkPlan = { ...p, links: [[22, 47, 22, 54], p.links[1]!],
    pending: [{ slot: 0, index: 2, box: p.entry.box, point: [3, 50] }, ...p.pending] };
  const choice = supportLinkChoiceRationale({ ...selecting, kind: 'place', target: p.entry.box, point: [3, 50], plan }, evidence);
  assert.ok(choice);
  const why = renderSentence(choice.clause);
  assert.match(why, /planned route requires 2 placements/);
  assert.doesNotMatch(why, /matches the planned position/);
});

test('link entry requires both observed endpoints and keeps transfer distinct from approach', () => {
  const plan: LinkedSupportLinkPlan = { ...p, links: [p.entry.box, p.exit.box], pending: [] };
  const facts: SupportLinkChoiceFacts = { kind: 'walk', actor: selecting.actor, target: p.entry.box, command: 3, plan };
  const choice = supportLinkChoiceRationale(facts, evidence);
  assert.ok(choice && choice.expected);
  assert.match(renderSentence(choice.clause), /Use Left to approach the opening at pixel \(4, 51\)/);
  assert.match(renderSentence(choice.expected), /approaches.*or the moving piece reaches the compartment containing the free load at pixel \(35, 51\)/);
  assert.doesNotMatch(renderSentence(choice.expected), /pixel \(43, 33\)/);
  const carried = supportLinkChoiceRationale({ ...facts, plan: { ...plan, carried: true, freeLoad: null } }, evidence);
  assert.ok(carried && carried.expected);
  assert.match(renderSentence(carried.expected), /compartment containing the plate at pixel \(51, 55\)/);
  assert.doesNotMatch(renderSentence(carried.expected), /pixel \(43, 33\)/);
  assert.equal(supportLinkChoiceRationale({ ...facts, plan: { ...plan, links: p.links } }, evidence), undefined);
  assert.equal(supportLinkChoiceRationale({ ...facts, command: 4 }, evidence), undefined);
});

test('the producer refuses a selected control, a wrong target and a missing destination load', () => {
  assert.equal(supportLinkChoiceRationale({ ...selecting, plan: { ...p, selected: 1 } }, evidence), undefined);
  assert.equal(supportLinkChoiceRationale({ ...selecting, target: p.entry.box }, evidence), undefined);
  assert.equal(supportLinkChoiceRationale({ ...selecting, plan: { ...p, freeLoad: null } }, evidence), undefined);
  assert.equal(supportLinkChoiceRationale(selecting, []), undefined);
});

test('carrying binds the plan to the empty plate and preserves the observed held state', () => {
  const choice = supportLinkChoiceRationale({ ...selecting, plan: { ...p, carried: true, freeLoad: null } }, evidence);
  assert.ok(choice && choice.expected);
  assert.match(renderSentence(choice.clause), /plate at pixel \(51, 55\) needs a load to stay occupied when the moving piece leaves, so the plan uses the held load/);
  assert.doesNotMatch(renderSentence(choice.clause), /free load/);
  assert.match(renderSentence(choice.expected), /the load stays held/);
});


test('a plate under the actor still needs a deposited load after the actor leaves', () => {
  const native = JSON.parse(readFileSync(new URL('./fixtures/sic-support-link-actor-on-plate.json', import.meta.url), 'utf8')) as {
    facts: SupportLinkChoiceFacts; evidence: string[]; gateOpenBefore: boolean;
  };
  const plate = native.facts.plan.emptyPlates[0]!;
  assert.equal(native.gateOpenBefore, true);
  assert.ok(native.facts.actor[0] <= plate[2] && native.facts.actor[2] >= plate[0]);
  assert.equal(native.facts.actor[3] + 1, plate[1]);
  const choice = supportLinkChoiceRationale(native.facts, native.evidence);
  assert.ok(choice && choice.expected);
  const why = renderSentence(choice.clause);
  assert.match(why, /plate at pixel \(39, 55\) needs a load to stay occupied when the moving piece leaves/);
  assert.match(why, /free load at pixel \(25, 54\)/);
  assert.match(why, /Leave the placed load on the occupied plate at pixel \(49, 55\)/);
  assert.doesNotMatch(why, /empty plate|passage.*closed|first opening/);
  assert.equal(supportLinkChoiceRationale({ ...native.facts,
    plan: { ...native.facts.plan, emptyPlates: native.facts.plan.occupiedPlates } }, native.evidence), undefined);
});

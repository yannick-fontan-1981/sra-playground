import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSentence, check, action } from '../src/sic/reasoning-english.ts';
import { contactLeg, scoredApproach } from '../src/sic/contact-leg.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';

const expected = check(action('move'));
function fixture() {
  return { role: 'mark', priorContact: 'contact', scoringObservationRef: 'advance', actor: 'outline',
    width: 6, pitch: [6,6], origin: [2,2], transform: 'ACTION5',
    project: { purpose:'reach_goal', site: 24, steps: [
      { op:'ACTION3', from: 21, to: 20 },
      { op:'ACTION1', from:20, to:14, placed:8, role:'block', boundary:true },
      { op:'ACTION4', from:14, to:15, placed:16, role:'other' },
    ] }, decisionPremises:[{}, {destinationFree:true, oppositeStance:true, actor:20, object:14, objectDestination:8}]
  } as unknown as FrontierContact;
}

test('A partial outline keeps the terminal witness and explains the first push, even at a boundary', () => {
  const c=fixture(), rows=Array.from({length:18},()=>Array(18).fill(0));
  rows[10]![10]=5;
  const why = () => renderSentence(contactLeg(c,0,rows,expected)!.why,[]);
  assert.match(why(),/earlier level.*matching mark.*row 4, column 3.*row 3, column 3.*row 2, column 3/);
  assert.doesNotMatch(why(),/row 3, column 4/);
  delete c.scoringObservationRef;
  assert.doesNotMatch(why(),/earlier/);
  assert.equal(scoredApproach(c,0,expected),undefined);
});

test('An intermediate walk never predicts a result or skips an intervening transfer', () => {
  const c=fixture();
  const approach=()=>scoredApproach(c,0,expected);
  assert.match(renderSentence(approach()!.expected,[]),/Left.*while the object stays at row 3, column 3/);
  c.decisionPremises![1]!.destinationFree=false;
  assert.equal(approach(),undefined);
  c.decisionPremises![1]!.destinationFree=true;
  c.project.steps[1]={op:'ACTION5', from:20,to:14};
  assert.equal(approach(),undefined);
});

test('Only the last move onto a witnessed mark checks for progress', () => {
  const c=fixture();
  c.project.steps.splice(1,2,{from:20,to:19,op:'ACTION3'});
  c.project.site=19;
  assert.equal(scoredApproach(c,0,expected)!.expected,expected);
  assert.match(renderSentence(scoredApproach(c,1,expected)!.expected,[]),/mark at row 4, column 2.*level advances/);
  assert.equal(scoredApproach(c,1,undefined),undefined);
});

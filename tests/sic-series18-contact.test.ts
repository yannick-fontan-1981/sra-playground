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

import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { preparedPhysicalReturn } from '../src/sic/prepared-physical-return.ts';
import { observedCarryContact } from '../src/sic/carry-contact-return.ts';
function archived(game: string, n: number) {
  const file = '../docs/diagnostics/sic-clarity-lot-3/series-16-'+game+'-'+Math.ceil(n/12)+'.json.gz';
  const p=JSON.parse(gunzipSync(readFileSync(new URL(file,import.meta.url))).toString()).find((a:any)=>a.action===n);
  const choice=p.summary.choice;
  return { choice, receipt:p.receipt, boards:{ before:p.before.frame, after:p.after.frame, frames:p.after.frames } };
}

test('The piece can rotate on arrival, but the object must have the same shape and position', () => {
  const {choice,receipt,boards}=archived('SS01',367);
  choice.facts.leg={source:[44,23,46,25],target:[44,26,46,28],actor:'524c84acc9ad5eca57fd7923',walk:true,
    stationary:[41,26,43,28],objectCell:212,objectRole:choice.facts.nextContact.role};
  const result=()=>preparedPhysicalReturn(receipt,choice,false,boards);
  assert.match(renderSentence(result()!,[]),/row 10, column 16 while the object stayed at row 10, column 15/);
  boards.after[26][41]^=1;
  boards.frames[0]=boards.after;
  assert.equal(result(),undefined);
});

test('An exchange requires the marker at the old position and the fixed piece in every frame', () => {
  const {choice,receipt,boards}=archived('SS05',32);
  choice.facts.grid={pitch:3,phase:[2,2]};
  choice.facts.witness=choice.evidence[0];
  choice.expected=expected;
  const result=()=>observedCarryContact(choice,receipt,false,boards);
  assert.match(renderSentence(result()!,[]),/row 11, column 16.*mark appeared at row 8, column 13.*row 10, column 3/);
  boards.frames[0][29][8]^=1;
  assert.equal(result(),undefined);
  boards.frames[0][29][8]^=1;
  boards.after[23][38]^=1;
  boards.frames[boards.frames.length-1]=boards.after;
  assert.equal(result(),undefined);
});

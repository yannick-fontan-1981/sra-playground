import assert from 'node:assert/strict';
import test from 'node:test';
import { matchingEdgesChoiceRationale, matchingEdgesReturnFacts, composeMatchingEdgesReturn, readMatchingEdgesReturn,
  type MatchingEdgesChoiceFacts } from '../src/sic/settle-matching-edges-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const beforeRef = 'edge-test:epoch:6:revision:80:frame:abcd1234';
const afterRef = 'edge-test:epoch:6:revision:81:frame:1234abcd';
const colors = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
function facts(shift = 0, remap = false): MatchingEdgesChoiceFacts {
  const ink = (n: number) => remap ? ({8:11,11:9,14:8,9:14} as Record<number,number>)[n]! : n;
  const before = [[10,11,9],[8,0,8],[0,0,14],[9,11,11],[1,11,11],[11,0,8],[0,1,14],[11,2,9]]
    .map(([x,y,color]) => ({x:x!,y:y!,ink:ink(color!)}));
  const after = before.map((p,index) => index ? p : {...p,x:11});
  return { kind:'slide',input:'ACTION4',direction:3,known:true,attached:true,
    beforeContacts:7,afterContacts:8,fixed:7,moved:1,total:8,remaining:1,refuted:[],
    before,after,blockers:[],edges:[8,11,14,9].map(ink),omissionContacts:7,finalContacts:8,conditionalSwitch:false,
    nextContact:{ink:ink(9),side:3,inMoves:1,point:[11,11],index:0},
    grid:{x:8+shift,y:8+shift,pitch:4,rows:12,cols:12,edges:[8,11,14,9].map(ink)}};
}

test('the final slide names its actual piece, target edge and preserved contacts under translation and recoloring', () => {
  for (const [shift, remap] of [[0,false],[5,true]] as const) {
    const f=facts(shift,remap), raw=matchingEdgesChoiceRationale(f,[beforeRef]);
    const captured=captureChoiceRationale(raw,{observationRef:beforeRef,sequence:79,level:6,stepIndex:0});
    assert.ok(captured);
    const why=renderSentence(captured.clause,colors), expected=renderSentence(captured.expected!,colors);
    assert.ok(why.includes(`pixel (${49+shift}, ${53+shift})`));
    assert.ok(why.includes(`pixel (${53+shift}, ${53+shift})`));
    assert.match(why,remap?/green rightmost edge/:/blue rightmost edge/);
    assert.match(why,/7 matching contacts/);
    assert.match(expected,/all 8 pieces touch the matching edges/);
    assert.match(expected,/7 earlier contacts stay in place/);
    const result=matchingEdgesReturnFacts(f,beforeRef,afterRef,{pieces:f.after,attached:true},true,2,6);
    assert.equal(readMatchingEdgesReturn(result,beforeRef,afterRef),result);
    const text=renderSentence(composeMatchingEdgesReturn(result),colors);
    assert.match(text,/frame 3/);
    assert.match(text,/7 earlier contacts stayed in place/);
    assert.match(text,/All 8 pieces touch/);
    assert.match(text,/completed level 6/);
  }
});

test('official progress without the captured physical return cannot certify eight matching contacts', () => {
  const f=facts();
  const noFrame=matchingEdgesReturnFacts(f,beforeRef,afterRef,null,false,null,6);
  assert.equal(noFrame.observed,'unverified_completion');
  const text=renderSentence(composeMatchingEdgesReturn(noFrame));
  assert.match(text,/matching contacts remain unconfirmed/);
  assert.match(text,/completed level 6/);
  assert.doesNotMatch(text,/8 pieces touch|moved/);
  const falselyLabeled={...noFrame,observed:'matched_positions'};
  assert.equal(readMatchingEdgesReturn(falselyLabeled,beforeRef,afterRef),undefined);
});

test('a mismatched position and released attachment remain distinct from a preserved contact', () => {
  const f=facts();
  const mismatch=matchingEdgesReturnFacts(f,beforeRef,afterRef,{pieces:f.before,attached:true},false,null,null);
  assert.equal(mismatch.observed,'contradicted');
  assert.match(renderSentence(composeMatchingEdgesReturn(mismatch)),/did not verify the projected positions/);
  assert.doesNotMatch(renderSentence(composeMatchingEdgesReturn(mismatch)),/contacts stayed/);
  const released={...f,kind:'release' as const,attached:false};
  const result=matchingEdgesReturnFacts(released,beforeRef,afterRef,{pieces:released.after,attached:false},true,null,null);
  assert.equal(result.preservedContacts,null);
  assert.match(renderSentence(composeMatchingEdgesReturn(result)),/released the attachment/);
  assert.doesNotMatch(renderSentence(composeMatchingEdgesReturn(result)),/contacts stayed/);
});

test('return parsing rejects altered counts, missing positions and foreign proofs', () => {
  const f=facts();
  const valid=matchingEdgesReturnFacts(f,beforeRef,afterRef,{pieces:f.after,attached:true},true,2,6);
  assert.equal(readMatchingEdgesReturn({...valid,contacts:7},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,preservedContacts:8},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,positions:[]},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,frameIndex:NaN},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,choice:{...f,grid:null}},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn(valid,beforeRef,'foreign:epoch:6:revision:81:frame:1234abcd'),undefined);
});

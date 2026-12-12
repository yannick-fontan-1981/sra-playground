import assert from 'node:assert/strict';
import test from 'node:test';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { projectedPushMark } from '../src/sic/observed-coverage.ts';
import { coverageMovementChoice } from '../src/sic/choice-transport-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { measuredFinding } from '../src/sic/measured-finding.ts';

const ref = 'review:epoch:2:revision:8:frame:abcd';
const pose = (actor, arrangement) => ({actor, arrangement});
test('Follow the selected block past an intervening push, without mistaking the other mark for its goal', () => {
  const leg = (before,after) => ({before,after,input:'ACTION4'});
  const after = pose('2,0','4,0;4,2');
  const other = leg(pose('2,2',after.arrangement),pose('4,2','4,0;6,2'));
  const next = leg(pose('2,0',other.after.arrangement),pose('4,0','6,0;6,2'));
  const end = leg(next.after,pose('6,0','8,0;6,2'));
  const marks = ['6,2','8,0'];
  const projectedMark = projectedPushMark('4,0',[other,next,end],marks);
  assert.equal(projectedMark,'8,0');
  assert.equal(projectedPushMark('4,0',[other,next],marks),undefined);
  assert.equal(projectedPushMark('4,0',[leg(next.before,end.after)],marks),undefined);
  const step = { before:pose('0,0','2,0;4,2'), after, projectedMark, nextContact:next, reading:{layout:{exit:'8,4'}} };
  const why = renderSentence(coverageMovementChoice([step],'push',0,marks,[ref]).clause);
  assert.match(why,/Push .*to pixel \(5, 1\).*would move the same piece to pixel \(7, 1\).*planned destination .*mark at pixel \(9, 1\)/);
});
test('Two occupied marks still leave progress through the exit to test', () => {
  const marks = ['2,0','2,2'];
  const step = {before:pose('0,0',marks.join(';')),after:pose('0,2',marks.join(';')),reading:{layout:{exit:'4,4'}}};
  const words = renderSentence(coverageMovementChoice([step],'push',0,marks,[ref]).clause);
  assert.match(words,/hold both marks.*Check whether this placement allows the level to advance at the exit at pixel \(5, 5\)/);
  assert.doesNotMatch(words,/passage opened|level advanced/);
});

test('Only a matching public animation frame can establish the last deposit on completion', () => {
  const family = 'sic_transport_contact', afterRef = 'review:epoch:3:revision:9:frame:efab';
  const marks = [[3,1],[3,2],[3,3]];
  const before = [[1,2],[[2,2],[3,1],[3,3]]], after = [[2,2],marks];
  const frame = [[0,0,0,0],[0,0,0,3],[0,0,1,3],[0,0,0,3]];
  const facts = {schema:'sic.transport-occupation.completion.v1',family,beforeRef:ref,afterRef,before,after,marks,
    frameIndex:0,frameHash:symbolicDigest(frame)};
  const choice = {criterion:'transport-contact.push-stance-and-joint-occupation.v1',
    capturedAt:{sequence:7,level:2,observationRef:ref},facts:{push:true,targets:3,before,predicted:after,marks,
      from:[2,2],to:[3,2],occupied:2,projected:3}};
  const receipt = {sessionId:'review',sequence:8,command:4,fromLevel:2,toLevel:3,nativeCheck:{
    family,matched:null,reason:'official_boundary',observationRef:afterRef,observationFacts:facts}};
  const read = frames => measuredFinding(receipt,{family,resolutionEvidence:{choice}},true,{before:[],after:[],frames});
  assert.match(renderSentence(read([frame])),/frame 1 shows that all 3 marks are occupied after the push.*SIC completed level 2/i);
  assert.equal(read([]),undefined);
  assert.equal(read([[[1]]]),undefined);
  facts.afterRef = ref;
  assert.equal(read([frame]),undefined);
  facts.afterRef = afterRef;
  facts.after = before;
  assert.equal(read([frame]),undefined);
});

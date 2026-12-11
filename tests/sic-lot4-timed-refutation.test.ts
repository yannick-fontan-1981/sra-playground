import assert from 'node:assert/strict';
import test from 'node:test';
import { timedSlideRefutation } from '../src/sic/resolution-reasoning.ts';
import { cavityAccessChoice } from '../src/sic/choice-motion-rationales.ts';
import { measureChangedRegions, previewChangedRegions } from '../src/logos-engine/v6-public-return-visuals.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('a timed slide can refute the combined forecast without identifying which part failed',()=>{
  const before = Array.from({length:10},()=>Array(10).fill(0));
  const after = before.map(r=>r.slice());
  after[3]!.fill(1,2,5);
  after[8]![1]=1;
  const observationRef='test:epoch:2:revision:4:frame:a';
  const choice = {...cavityAccessChoice({strategy:'follow_timed_slide',command:'ACTION2',distance:3,
    openings:[[4,6,6,8]],slots:0,tracked:{box:[2,2,4,4],ink:1},temporal:{stop:[2,5]}} as never,[observationRef]),
    capturedAt:{observationRef,level:2,sequence:3,stepIndex:0}};
  const receipt = {sessionId:'test',sequence:4,fromLevel:2,toLevel:2,command:2,
    changes:previewChangedRegions(before,after,measureChangedRegions(before,after)),
    nativeCheck:{observationRef:'test:epoch:2:revision:5:frame:b',matched:false,family:'sic_cavity_access',reason:'slide_projection_refuted'}};
  const finding=timedSlideRefutation(receipt as never,choice,before,after);
  assert.ok(finding);
  assert.match(renderSentence(finding),/4 pixels changed.*3 connected pixels.*contradicted the combined forecast of the stop at pixel \(4, 7\) and the next position of the obstacle after Down/);
  assert.equal(timedSlideRefutation(receipt as never,choice,before,before),undefined);
  for (const change of [{matched:null},{observationRef},{reason:'different'}])
    assert.equal(timedSlideRefutation({...receipt,nativeCheck:{...receipt.nativeCheck,...change}} as never,choice,before,after),undefined);
});

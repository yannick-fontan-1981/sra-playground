import test from 'node:test';
import assert from 'node:assert/strict';
import {applyReading} from '../src/sic-lot-1-projection.ts';
test('Revising an original white requires the exact approved wording, field and fifth reading',()=>{
  const id='before',candidate='Test the nearest marker.';
  const v={code:'X',sourceSha:'a'.repeat(40),actions:[{sequence:1,fields:{reason:{id,verdict:'approved',candidate}}}]};
  const digest='b'.repeat(64),next='Test the nearer marker first.';
  const patch={schema:'sic.field-comparison.v3',code:v.code,sourceSha:v.sourceSha,viewerSha256:digest,proofSha256:'c'.repeat(64),
    fields:[[1,'reason',id,next,0,candidate]],notes:['Specific comparison']};
  assert.equal(applyReading(v,patch,digest,'fifth').actions[0].fields.reason.candidate,next);
  assert.equal(v.actions[0].fields.reason.candidate,candidate);
  assert.throws(()=>applyReading(v,patch,digest,'fourth'));
  for(const old of [next,undefined,'',candidate+'!']){
    patch.fields[0][5]=old;assert.throws(()=>applyReading(v,patch,digest,'fifth'));
  }
});

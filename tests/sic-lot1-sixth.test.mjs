import test from 'node:test';
import assert from 'node:assert/strict';
import {applyReading} from '../src/sic-lot-1-projection.ts';
import {joinChoice} from '../scripts/sic-lot1-recheck.mjs';

test('a supplementary proof must have a sixth reading, the correct parent and a valid seal',()=>{
  const v={code:'X',sourceSha:'a'.repeat(40),actions:[{sequence:1,fields:{result:{id:'r',verdict:'approved',candidate:'Earlier.'}}}]};
  const digest='b'.repeat(64);
  const patch={schema:'sic.field-comparison.v3',code:v.code,sourceSha:v.sourceSha,viewerSha256:digest,proofSha256:'c'.repeat(64),
    fields:[[1,'result','r','Revised.',0,'Earlier.']],notes:['Visible before the last frame.'],recheckSha256:'d'.repeat(64)};
  const out=applyReading(v,patch,digest,'sixth');
  assert.equal(out.artifacts['Additional native capture'],'sixth/X-source-proof.json.gz');
  assert.equal(v.actions[0].fields.result.candidate,'Earlier.');
  assert.throws(()=>applyReading(v,patch,digest,'fifth'));
  assert.throws(()=>applyReading(v,{...patch,recheckSha256:'incorrect'},digest,'sixth'));
  patch.fields[0][5]='Different.';assert.throws(()=>applyReading(v,patch,digest,'sixth'));
});
test('the later run can neither replace an existing choice nor cross a changed public observation',()=>{
  const a={choice:{id:'kept'},sequence:3,level:1,operationIndex:3,command:{id:2},publicBefore:{frame:[[2]]},publicAfter:{frame:[[3]]},receipt:{decision:{family:'turn'}}};
  assert.equal(joinChoice(a,{...a,choice:{id:'new'}}),a);
  for(const edit of [x=>x.command.id++,x=>x.publicBefore.frame[0][0]++,x=>x.publicAfter.frame[0][0]++,x=>x.operationIndex++,x=>x.receipt.decision.family='other']){
    const b=structuredClone(a);edit(b);assert.throws(()=>joinChoice(a,b));
  }
});

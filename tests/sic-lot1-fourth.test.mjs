import assert from 'node:assert/strict';
import test from 'node:test';
import {applyReading} from '../src/sic-lot-1-projection.ts';

const sourceSha='1'.repeat(40), viewerSha256='2'.repeat(64), proofSha256='3'.repeat(64);
const code='EXAMPLE', channels=['reason','expectation','result'];
function sample(){
  const fields=key=>Object.fromEntries(channels.map(channel=>[channel,{
    id:[code,1,key,channel].join(':'),verdict:channel==='reason'?'approved':'rejected',
    candidate:channel==='reason'?'Choose the nearer object.':null,reviewNotes:'Original review.',
  }]));
  const recovery={sequence:1,operation:'reset',occurrence:1,operationIndex:2,fields:fields('reset:1:1')};
  const actions=[{sequence:1,fields:fields(1),recoveries:[recovery]},{sequence:2,fields:fields(2)}];
  const base={sourceSha,code,actions,artifacts:{proof:'proof.json.gz'}};
  const third={schema:'sic.field-comparison.v3',sourceSha,code,viewerSha256,proofSha256,
    notes:['Check the selected square.'],fields:[[1,'expectation',actions[0].fields.expectation.id,'Watch the square.',0]]};
  const fourth={...third,notes:[...third.notes,'Compare both views.'],
    fields:[...third.fields,[1,'result',actions[0].fields.result.id,'The square remained visible.',1]]};
  return {base,third,fourth};
}
test('the cumulative projection applies once to the base and keeps a campaign-specific evidence link',()=>{
  const {base,third,fourth}=sample();
  const earlier=applyReading(base,third,viewerSha256);
  const latest=applyReading(base,fourth,viewerSha256,'fourth');
  assert.equal(earlier.artifacts['Reviewed changes'],'third/EXAMPLE.json.gz');
  assert.equal(latest.artifacts['Reviewed changes'],'fourth/EXAMPLE.json.gz');
  assert.deepEqual(latest.actions[0].fields.reason,base.actions[0].fields.reason);
  assert.deepEqual(latest.actions[0].fields.expectation,earlier.actions[0].fields.expectation);
  assert.equal(latest.actions[0].fields.result.candidate,fourth.fields[1][3]);
  assert.equal(latest.actions[0].fields.result.reviewNotes,fourth.notes[1]);
  assert.equal(latest.actions[0].fields.result.verdict,'approved');
  assert.equal(earlier.actions[0].fields.result.verdict,'rejected');
  assert.deepEqual(latest.actions[0].recoveries,base.actions[0].recoveries);
  assert.deepEqual(latest.actions[1],base.actions[1]);
  assert.throws(()=>applyReading(earlier,fourth,viewerSha256,'fourth'),/exact field/);
  assert.deepEqual(base,sample().base);
});

test('a conflicting source, operation, channel or review invalidates the entire projection',()=>{
  const {base,fourth}=sample(), action=base.actions[0];
  const id=action.fields.result.id;
  for(const change of [
    {sourceSha:'4'.repeat(40)}, {viewerSha256:'5'.repeat(64)}, {proofSha256:''}, {code:'OTHER'},
    {notes:['Valid.',' ']}, {fields:[...fourth.fields,fourth.fields[1]]},
    ...[
      [1,'result',action.recoveries[0].fields.result.id,'From the reset.',0],
      [2,'result',id,'Another command.',0], [1,'expectation',id,'Swapped field.',0],
      [1,'reason',action.fields.reason.id,'Already reviewed.',0], [1,'result',id,'   ',0],
      [1,'result',id,'No review.',2], [1,'result',id,'Wrong note type.','0'],
    ].map(tuple=>({fields:[fourth.fields[0],tuple]})),
  ]){
    assert.throws(()=>applyReading(base,{...fourth,...change},viewerSha256,'fourth'),/exact/);
    assert.deepEqual(base,sample().base);
  }
});

// A next-level frame can establish completion while leaving contact unconfirmed.
import assert from 'node:assert/strict';
import {resolutionSentence} from '../../../src/sic/resolution-language-en.ts';
export function expectedImages(sample,revision,series){
  const {step}=sample, label=sample.game+'-'+sample.sequence;
  assert.ok(step.decisionBoard?.rows,label);
  if(revision&&!step.proof){
    assert.ok(!step.completed&&Object.values(sample.expected).every(p=>p.status==='prewritten'),label);
    return 1;
  }
  assert.ok(step.proof?.before,label);
  if(step.proof.after)return 3;
  assert.ok(step.completed&&step.proof.projectedMove&&step.proof.after===null,label);
  const observed=sample.expected.result;
  if(series>=22&&observed.status==='composed_qualified'){
    const finding=step.reasoning?.finding;
    assert.equal(step.reasoning?.findingCoversObservation,true,label);
    assert.equal(finding?.kind,'sentences',label);
    const [completion,frame,contact]=finding.clauses;
    assert.equal(finding.clauses.length,3,label);
    assert.deepEqual(completion,{kind:'action',verb:'complete',subject:{kind:'such',value:'SIC'},
      object:{kind:'reference',unit:'level',index:sample.level},tense:'past'},label);
    assert.deepEqual(frame,{kind:'action',verb:'show',subject:{kind:'noun',head:'frame',article:'the',modifier:'returned'},
      object:{kind:'reference',unit:'level',index:sample.level+1}},label);
    assert.equal(contact?.kind,'action',label);
    assert.equal(contact.verb,'remain',label);
    assert.equal(contact.state,'unconfirmed',label);
    const {location,...subject}=contact.subject;
    assert.deepEqual(subject,{kind:'noun',head:'contact',article:'the',modifier:'projected'},label);
    assert.equal(location.kind,'site',label);
    assert.ok(Number.isFinite(location.row)&&Number.isFinite(location.column),label);
    assert.equal(observed.text,resolutionSentence(finding,sample.palette,step.choice),label);
  } else assert.equal(observed.status,'prewritten',label);
  return 2;
}

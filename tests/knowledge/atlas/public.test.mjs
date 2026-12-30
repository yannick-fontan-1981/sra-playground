import assert from 'node:assert/strict';
import test from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {readOnly} from '../../../src/gsa/knowledge/atlas/episode.mjs';
import {historyReader,measurable,auditAssignments} from '../../../src/gsa/knowledge/atlas/readers.mjs';
import {contactAudit,assignmentAudit,historyAudit} from '../../../scripts/knowledge/atlas/public.mjs';
import {examine} from '../../../scripts/knowledge/atlas/examiner.mjs';

const book=compileAtlas();

test('M0R0 public selection is followed by eight precommitted predictions and two passive opportunities',()=>{
  const x=contactAudit(book);
  assert.deepEqual([x.commands,x.trials,x.free,x.direct,x.atlas],[407,8,6,8,8]);
  assert.deepEqual([x.passive,x.noContrast,x.withdrawnWithheld,x.maxBranches],[2,6,8,5]);
  assert.deepEqual(x.byRun.map(r=>r.diagnostic),[[170],[181]]);
});

test('HID public sign readings agree with the joint control and retain the abstentions',()=>{
  const a=assignmentAudit(book),w=assignmentAudit(book,'retainedWait');
  assert.deepEqual([a.commands,a.all.forecasts,a.all.measured,a.all.narrowed],[136,96,60,14]);
  assert.deepEqual([w.commands,w.all.forecasts,w.all.measured,w.all.narrowed],[234,136,38,12]);
  assert.deepEqual([w.outsideActivation.measured,w.outsideActivation.narrowed],[16,8]);
  assert.equal(w.outsideActivation.rejectedOnlyJointly,20);
  assert.equal(a.all.rejectedOnlyJointly+w.all.rejectedOnlyJointly,28);
  for(const s of [a,w]){
    assert.equal(s.all.budget,0);
    assert.equal(s.all.contrastAndNarrowed,s.all.narrowed);
    assert(s.maxBranches<=32&&s.maxChecksAfter<=32);
  }
});

test('marginal observations cannot be combined without an actual injective witness',()=>{
  const x={predictions:[{index:0,roles:[[0,1],[0,1]],vectors:[[0,1],[0,1]]}]};
  assert(measurable(book,x,readOnly,1).contrast);
  assert.equal(measurable(book,x,readOnly,0).status,'budget');
  const test=auditAssignments(book,x,[0,0],readOnly);
  assert.deepEqual(test.individual,[0]);assert.deepEqual(test.joint,[]);
  assert.deepEqual(auditAssignments(book,x,[1,0],readOnly).joint,[0]);
});

test('history can learn after a repeated exposure even when the frame alone is ambiguous',()=>{
  const reader=historyReader(book);
  const obs=n=>({rows:[[n]],menu:[1,2],state:'NOT_FINISHED'});
  const step=(id,b,d,a,credit=false)=>{
    const q=reader.choose({phase:'before',id,observation:obs(b),rights:readOnly},
      {phase:'chosen',id,command:{d}});
    assert.throws(()=>reader.choose({phase:'before',id},{phase:'chosen',id}));
    reader.observe({phase:'after',id,observation:obs(a),credit});
    return q;
  };
  assert.equal(step(0,0,1,0).context.status,'unseen');
  assert.equal(step(1,0,1,1).plain.value,0);
  step(2,1,2,0);
  const first=step(3,0,1,0);
  assert.equal(first.plain.status,'ambiguous');assert.equal(first.context.value,0);
  const second=step(4,0,1,1,true);
  assert.equal(second.context.value,1);assert.equal(second.plain.status,'ambiguous');
  assert.equal(step(5,0,1,0).plain.status,'unseen');
});

test('U601c history and stronger direct control tie; U601a/U602a/d stay at the examiner',()=>{
  const {records,summary:x}=historyAudit(book);
  assert.deepEqual([x.runs,x.commands,x.silent],[17,5438,22]);
  assert.deepEqual([x.plain.found,x.plain.correct,x.context.found],[1,0,0]);
  assert.deepEqual([x.commitmentWithheld,x.utilityWithheld],[5438,5438]);
  const audit=examine(records);
  assert.equal(audit.refuted,58);
  assert.equal(audit.counts.silent.omit.credit,20);
  assert.equal(audit.counts.visible.omit.credit,8);
  assert.equal(audit.counts.visible.omit.stopped,4);
  assert.equal(audit.work.length,1);
  assert.deepEqual(audit.work[0].counts,{omit:1,substitute:7,undo:7,reset:7});
  assert.equal(audit.repeat[0].priorSilent,1);
  assert.equal(audit.repeat[0].index,1);
});

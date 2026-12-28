import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {loadBook,compare} from '../../scripts/unified/teaching-cycle.mjs';

const get=(c,k='')=>read(evidence+'U211c/'+(k?'offers/':'decisions/')+c+(k==='routes'?'-routes':'')+'.json.gz');
const evidenceOf=(a,id)=>a.flatMap(t=>t.observation.returns.filter(q=>q.id.startsWith(id)));
for(const [code,count,tests] of [['HDL2',329,3740],['HDLE',888,10000]]){
  test(code+' covers every ordinary order and every observable release branch',()=>{
    const {head,events,summary}=get(code),book=loadBook(code);
    assert.equal(head.script,digest(book));
    assert.equal(events.length,count);
    assert.equal(summary.consultations,0);
    let index=0,n=0;
    for(const [k,line]of book.levels.entries())for(const tag of line.program.split(' ')){
      const {proposal:p,observation:o,assessment:r,acceptance:a}=events[index++];
      assert.equal(p.index,index);
      assert.equal(p.role,tag);
      assert.equal(p.level,k+1);
      assert.deepEqual(a.action,p.action);
      assert.deepEqual(a.scope,['proposal']);
      const scores=compare(p.proposals,o.returns);
      const controls=p.branches.map(q=>q.id);
      assert.deepEqual(controls,o.detail.measurements.map(t=>t.id));
      assert(controls.includes('direct/'+p.facts.u));
      assert.equal(controls.length,new Set(controls).size);
      assert(scores.filter(t=>controls.includes(t.id)).every(t=>t.status==='supported'));
      assert.deepEqual(scores.filter(t=>t.status==='refuted').map(t=>t.id),r.revise);
      n+=controls.length;
    }
    assert.equal(n,tests);assert.equal(index,count);
  });
  test(code+' counts predictions separately from distinct alternate paths',()=>{
    const a=get(code,'offers'),b=get(code,'routes');
    assert.equal(a.proof,digest(a.rows));
    assert.equal(a.summary.toGoal,count);
    assert.equal(a.summary.exact+b.branches.flatMap(t=>t.exact?t.forecasts:[]).length,count);
    assert.equal(b.branches.length,code==='HDL2'?3:0);
    assert.equal(new Set(b.branches.map(t=>digest([t.prefix,t.commands]))).size,b.branches.length);
  });
}
test('two supports are tested when uncovered, independently of the eventual credits',()=>{
  const {events}=get('HDLE'),v=evidenceOf(events,'hidden/');
  assert.deepEqual(v.map(t=>[t.id,t.actual]),[...Array(4).fill(['hidden/81',9]),...Array(4).fill(['hidden/104',9])]);
  const failures=events.filter(t=>t.assessment.revise.length||t.assessment.pending.length);
  assert.deepEqual(failures.map(t=>[t.proposal.level,t.proposal.step]),[[4,34],[5,47],[7,94]]);
  assert(failures.every(t=>t.assessment.retained.includes('pose')));
});
test('the successful route does not excuse the wrong assignment of a covered control',()=>{
  const {events}=get('HDL2');
  const failures=events.filter(t=>t.assessment.revise.length);
  assert.equal(failures.length,16);
  assert(failures.every(t=>t.proposal.level===6));
  assert.equal(failures.flatMap(t=>t.assessment.revise).length,63);
  assert.equal(failures.find(t=>t.proposal.step===27).assessment.revise.length,6);
});

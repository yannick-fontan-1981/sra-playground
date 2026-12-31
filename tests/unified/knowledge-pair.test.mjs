import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {merge,knowledgeRelease} from '../../scripts/unified/knowledge-pair.mjs';

const proof=()=>read('docs/unified/evidence/U629a-pair.json.gz');
test('Neither order of fallback exceeds the two isolated proposers on the authorized openings',()=>{
  const a=proof();
  const b=merge([a]);
  assert.deepEqual(b.total,a.total);
  assert.equal(a.knowledgeRelease,knowledgeRelease);
  assert.equal(b.checked,8501);
  assert.deepEqual(Object.values(a.total).map(t=>t.won),[29,30,30,30]);
  assert.equal(a.total.vacant.decisions,74);
  assert.equal(a.total.vacant.credits,1);
  const turn=a.records.flatMap(x=>x.vacant.turns).filter(t=>t.end);
  assert.equal(turn.length,1);
  assert.equal(turn[0].at,2);
  assert.equal(turn[0].end,59);
  for(const row of a.records){
    for(const [group,original] of [['vacant','reference'],['prefer','solo']]){
      const c=row[group],base=row[original];
      assert.equal(c.direct.identical,true);
      assert.equal(c.direct.steps,c.steps);
      assert.equal(c.direct.hash,c.hash);
      assert(c.won>=base.won);
      assert(c.won<=Math.max(row.solo.won,row.reference.won));
      if(c.first)assert.equal(c.first.at,base.steps+1);
    }
  }
});
test('Do not mix a different learner, a missing opening or an altered path',()=>{
  const a=proof();
  assert.throws(()=>merge([{...a,knowledgeSource:a.knowledgeRelease}]));
  assert.throws(()=>merge([{...a,records:a.records.slice(1)}]));
  assert.throws(()=>merge([{...a,settings:{}}]));
  a.records[0].vacant.hash='other';
  assert.throws(()=>merge([a]));
});

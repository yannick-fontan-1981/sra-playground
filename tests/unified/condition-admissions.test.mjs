import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregate,subset} from '../../scripts/unified/condition-admissions.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('Recorded chronological scores cover only the two preregistered development splits',()=>{
  const proof=read('docs/unified/evidence/U596e-admissions.json.gz');
  for(const [tag,part]of [['U597b','development'],['U597c','confirmation']]){
    const v=read('docs/unified/evidence/'+tag+'-conditions.json.gz');
    assert.deepEqual(v.part,part);
    assert.deepEqual(v.data.map(t=>t.code),subset(part));
    for(const t of v.data){
      const parent=proof.data.find(u=>u.code===t.code);
      assert.equal(t.hash,parent.hash);
      assert.equal(t.results.length,parent.paid);
      for(const x of t.results){
        if(!x.request)continue;
        assert.equal(x.answers.combined.last,x.last);
        assert.equal(x.answers.combined.majority,x.majority);
        for(const r of Object.values(x.answers)){
          assert(r.yes+r.no<=v.budget.history);
          assert(r.attempts<=v.budget.limit*2);
          if(r.value!=null)assert.equal(r.status,'fit');
          if(r.status==='limited')assert.equal(r.value,undefined);
        }
      }
    }
    assert.deepEqual(v.summary,aggregate(v.data));
    const {c,counts}=v.summary;
    assert.equal(c.commands,c.verified+c.host+c.credits);
    assert.equal(c.missing,0);
    assert.equal(c.asked,c.measurable+c.noAnswer);
    for(const n of Object.values(counts)){
      assert.equal(n.asked,n.sparse+n.unexplained+n.limited+n.fit);
      assert.equal(n.fit,n.ambiguous+n.answered);
      assert.equal(n.withFallback,c.last+n.repaired-n.damaged);
    }
    assert.equal(counts.combined.composed+counts.single.answered,counts.combined.answered);
    assert.equal(counts.combined.composedRight+counts.single.correct,counts.combined.correct);
  }
});

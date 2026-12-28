import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {summary} from '../../scripts/unified/teaching-views.mjs';
import {archive} from '../../scripts/unified/teaching-sources.mjs';
import {series,evaluate} from '../../scripts/unified/success-paired.mjs';
for(const tag of ['U211e','U211g']){
  test(tag+' comparisons retain the same memories, starts and complete routes',()=>{
    const recorded=read(evidence+tag+'-paired.json');
    const [name,cut,cohort]=series[tag],v='counted-'+name;
    const results=evaluate(read(evidence+tag+'-paired.json.gz'),[v+'without'+cut,v],cohort);
    assert.deepEqual(results,recorded);
    assert.equal(results.tests,cohort.length*6);
    assert.equal(results.finishes,results.tests);
    assert.equal(results.different,0);
    for(const t of results.results)assert.deepEqual(t.prior,{});
  });
}
test('a sighting after reset cannot verify a simulated return to the pre-reset position',()=>{
  for(const c of ['LS19','LS20']){
    const load=tag=>read(archive+'views/'+tag+'-'+c+'.json.gz');
    const a=load('U211e'),b=load('U211f');
    assert.equal(a.row.hash,b.row.hash);
    assert.equal(b.row.audit,digest(b.decisions));
    assert.deepEqual(a.trials.map(t=>t.i),b.trials.map(t=>t.i));
    const ref=summary(a),candidate=summary(b);
    assert.equal(candidate.effects,candidate.independent);
    assert.equal(candidate.effects,c==='LS19'?53:39);
    assert.equal(candidate.exactValue,c==='LS19'?42:28);
    assert.equal(candidate.visits,c==='LS19'?31:68);
    assert.equal(ref.visits,candidate.visits);
    assert.equal(a.trials.filter(t=>!t.exact||!t.seen).length,c==='LS19'?4:3);
    for(const t of b.trials){
      assert(t.exact&&t.seen);
      assert.equal(t.restoration,'undo');
      assert.equal(t.restored,t.i?b.row.steps[t.i-1].after:b.row.opening);
      assert.equal(t.returns.length,t.route.length);
      assert(t.returns.length<=t.budget);
    }
  }
});

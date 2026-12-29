import test from 'node:test';
import assert from 'node:assert/strict';
import {applyGuard,revise} from '../../src/gsa/factors/guard-revision.mjs';
import {EffectMemory} from '../../src/gsa/factors/effect-memory.mjs';
import {learn} from '../../src/gsa/factors/encounter-effects.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

const fields={mark:['solid','paired','other','outside']};
const w=(a,b)=>({mark:a,answer:b});
const testPlan=(history,queries,compose=true,parents={empty:()=>.4})=>
  revise({history,queries,parents,fields,compose,read:r=>r.answer});
test('one new exception can require two pieces of evidence without changing unrelated forecasts',()=>{
  const examples=Array.from({length:16},(_,i)=>w(i,(i&3)===3));
  const events=[w(1),w(2),w(3),w(0)];
  const single=testPlan(examples,events,false),both=testPlan(examples,events);
  assert.ok(both.minimum<single.minimum);
  assert.equal(both.summaries.length,1);
  const [{rule}]=both.summaries;
  assert.equal(rule.terms.length,2);
  assert.equal(rule.op,'enable');
  assert.deepEqual(events.map(q=>applyGuard(rule,q,false)),[false,false,true,false]);
  assert.equal(applyGuard(rule,{},false),false);
  assert.ok(both.forecast[2].revised>.5);
  assert.equal(both.forecast[0].revised<.5,true);
});
test('no conflation of alternatives which agree on the past and disagree on a future probe',()=>{
  const history=[w(0,false),w(4,false),w(8,false),w(3,true),w(7,true),w(11,true)];
  const t=testPlan(history,[w(1),w(2),w(3)]);
  assert.equal(t.summaries.length,2);
  assert.equal(t.forecast[0].split,true);
  assert.equal(t.forecast[0].fixed,t.forecast[0].revised);
  assert(t.forecast[2].revised>t.forecast[2].fixed);
  const other=testPlan(history,[w(1,true),w(2,true),w(3,false)]);
  assert.deepEqual(other,t);
  assert.equal(testPlan(history,[w(0),w(3)]).summaries.length,1);
});
test('a selective reversal needs agreement in both directions and can be replayed',()=>{
  const sample=Array.from({length:16},(_,i)=>w(i,!!(i&1)!==!!(i&2)));
  const t=testPlan(sample,sample.slice(0,4),true,{seed:q=>(q.mark&1)?.8:.2});
  const [{rule}]=t.summaries;
  assert.equal(rule.op,'reverse');
  assert(sample.every(q=>applyGuard(rule,q,!!(q.mark&1))===q.answer));
  assert.throws(()=>testPlan(sample,sample));
  assert.throws(()=>testPlan([],[],true,{}));
});
test('repeated and contradictory answers cannot masquerade as independent witnesses',()=>{
  const a=new EffectMemory(learn([]),5);
  const q={site:null,context:0,local:7,credit:false,observed:{inside:true}};
  for(let i=0;i<20;i++)a.observe(q);
  assert.equal(a.records.size,1);
  assert.equal(a.study([q],'credit').adapted,false);
  a.observe({...q,credit:true});
  assert.equal(a.study([q],'credit').pos,0);
  assert.equal(a.study([q],'credit').neg,0);
  assert.equal(a.study([q],'inside').pos,1);
  assert.equal(a.contradictions,1);
  for(let local=10;local<20;local++)a.observe({...q,local});
  assert.equal(a.records.size,5);
  assert.throws(()=>new EffectMemory(learn([]),-1));
});
test('a fully chronological replay preserves every fixed ranking including ties',()=>{
  const baseline=read(evidence+'U400b-transfer.json').groups.all.all;
  const report=read(evidence+'U400c-revision.json');
  const packet=read(evidence+'U400a-encounters.json.gz');
  assert.equal(report.real,packet.totals.any.measured);
  for(const [k,t]of Object.entries(report.totals)){
    assert.equal(t.ranking.fixed.total,baseline[k].mean.questions);
    assert.equal(t.ranking.fixed.units,baseline[k].mean.hits);
    for(const m of report.trials){
      const {won,lost,tied,total}=t.ranking[m];
      assert.equal(won+lost+tied,total);
      for(const r of t.override[m]){
        assert.equal(r.gains+r.losses+r.steady,r.replacements);
        assert(r.gains<=r.offered-r.executed);
        assert(r.losses<=r.executed);
      }
    }
  }
});
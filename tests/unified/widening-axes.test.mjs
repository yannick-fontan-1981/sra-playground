import test from 'node:test';
import assert from 'node:assert/strict';
import {examine} from '../../scripts/unified/widening-axes.mjs';
import {exercises} from '../../scripts/unified/widening-examples.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {transport,independent} from '../../src/gsa/factors/finite-transport.mjs';
import {applyRule,connect,start} from '../../src/gsa/factors/finite-handoff.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';

test('account for each pair including absent contrasts and refused connections',()=>{
  const all=exercises(),report=examine(all),s=report.stats;
  assert.equal(digest(report),digest(read(evidence+'U238b-questions.json.gz')));
  assert.equal(report.cases.length,207);assert.equal(Object.keys(s.methodChecks).length,14);
  const cross=all.flatMap(a=>all.filter(b=>a.source.code!==b.source.code));
  assert.equal(cross.length,s.pairs+s.rejectedValue+s.rejectedFormat+s.rejectedRole);
  assert(s.sensitivePairs<s.pairs&&s.participants<207);
  assert(s.asymmetric&&s.symmetric&&s.exchanges<207);
  for(const r of report.cases){
    assert.equal(Object.keys(r.methodChecks).length,14);
    assert(!Object.values(r.methodChecks).includes(false));
    if(!r.reciprocity.tested)assert.equal(r.methodChecks.reciprocity,null);
  }
});
test('new units and offsets preserve a contrast without consulting the answers',()=>{
  for(const c of exercises())for(const [i,t] of c.samples.entries()){
    const k=c.contract.formula;
    for(const unit of [8,11,17]){
      const u=transport(k,t,{offset:-241,orientation:-1,unit});
      assert.deepEqual(derive(k,u.values,u.law),u.encode(c.expected[i]));
    }
  }
  assert.throws(()=>transport('visible',{values:[],law:{layers:[]}},{orientation:0}));
  assert.equal(independent([{scope:1,input:null}],x=>x),undefined);
});
test('a matching value cannot supply a stale, wrong-role or wrong-unit premise',()=>{
  const rule={contract:{formula:'balance',from:'resource',to:'resource'},sample:{values:[4],law:{changes:[[-1]]}}};
  const receipt=start(rule,3);
  assert.equal(connect(rule,{contract:{from:'resource',formula:'collection'}}),'format');
  assert.deepEqual(applyRule(rule,receipt,3).values,[3]);
  for(const delta of [{port:'goal'},{format:'set'},{values:[3]},{since:4},{until:2}])
    assert.equal(applyRule(rule,{...receipt,...delta},3),undefined);
});

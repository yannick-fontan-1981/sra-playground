import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {audit} from '../../scripts/unified/relational/forecast-report.mjs';

const dir='docs/unified/evidence/U889b-';
const checked=audit();
test('a learned distinction changes the next decision at the same inquiry cost',()=>{
  const {report:r,comparisons:c,reality}=checked;
  assert.deepEqual(JSON.parse(JSON.stringify(checked)),read(dir+'transfer.json.gz'));
  assert.equal(reality.pre,4);
  assert.equal(reality.next,4);
  assert.equal(reality.prePairs,24);
  assert.equal(reality.prepared,408);
  assert.equal(reality.restarts,72);
  assert.equal(reality.decisions,1224);
  assert.deepEqual(r.restored.cost.spent,r.withoutLink.cost.spent);
  assert.equal(r.restored.probes,12);
  assert.equal(r.restored.unique,4);
  assert.equal(r.restored.otherAllocations,16);
  assert.deepEqual(c.later.withoutLink.up,[13,16,20,21]);
  assert.equal(c.later.withoutLink.otherInquiry.length,6);
  assert.deepEqual(c.later.withoutLink.down,[]);
  for(const k of ['paid','mixed','removed','cold','inherited','alwaysPaid'])
    assert.equal(r[k].outcomes.later,12);
  for(const k of ['order','withheldContext','plain']){
    assert.deepEqual(c.later[k],{up:[],down:[],otherInquiry:[]});
    assert.deepEqual(r[k].outcomes,r.restored.outcomes);
  }
});
test('two different violations of the learned convention can erase or reverse its advantage',()=>{
  assert.deepEqual(checked.interaction,{later:4,inverse:-4,other:-8});
  assert.deepEqual(checked.comparisons.inverse.withoutLink.down,[12,17,20,21]);
  assert.equal(checked.report.revised.probes,9);
  assert.deepEqual(checked.comparisons.later.revised.up,[2,6,10]);
  assert.equal(checked.report.always.probes,24);
  assert.equal(checked.report.always.outcomes.other,20);
});
test('a later test or an altered acquisition cannot substitute for the original record',()=>{
  const [a,b,c]=['classes','choices','future'].map(k=>read(dir+k+'.json.gz'));
  a.policies.full.version++;
  assert.throws(()=>audit(a,b,c),{code:'ERR_ASSERTION'});
  a.policies.full.version--;
  c.results.reverse();
  assert.throws(()=>audit(a,b,c),{code:'ERR_ASSERTION'});
});

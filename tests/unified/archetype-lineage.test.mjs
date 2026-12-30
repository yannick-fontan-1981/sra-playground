import test from 'node:test';
import assert from 'node:assert/strict';
import {audit} from '../../scripts/unified/archetype-lineage.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('The lineage ties distinct call addresses to checked pairs, separating the source and the transfers to study',()=>{
  const x=audit(),evidence=read('docs/unified/evidence/U576a-lineage.json.gz');
  assert.deepEqual(x,JSON.parse(JSON.stringify(evidence)));
  assert.equal(x.rows.length,226);
  assert.equal(Object.keys(x.formula).length,22);
  assert.equal(Object.keys(x.method).length,16);
  for(const r of x.rows){
    assert.equal(r.sameAddress,r.M.entry===r.P.entry);
    assert.equal(r.bothInOneTitle,r.bothOutsideSource+Number(r.M.calledAtSource&&r.P.calledAtSource));
    assert(r.bothOutsideSource<=Math.min(r.M.outsideSource,r.P.outsideSource));
    for(const k of ['M','P']){
      assert.equal(r[k].sourceInCohort,r.initial);
      if(!r.initial)assert.equal(r[k].calledAtSource,null);
      assert.equal(r[k].outsideSource,r[k].called-Number(r[k].calledAtSource));
      for(const alias of r[k].sharedWith){
        const target=x.rows.find(q=>q.id===alias.slice(0,-1));
        assert.equal(target[alias.at(-1)].entry,r[k].entry);
      }
    }
  }
});

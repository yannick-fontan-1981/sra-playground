import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest,sum} from '../../scripts/unified/harness.mjs';
import {combine} from '../../scripts/unified/access-observation.mjs';

test('A passive packet preserves each decision and both readers, through the last unissued choice',()=>{
  const prior=read('docs/unified/evidence/C2a-access.json.gz');
  const {base,rows}=read('docs/unified/evidence/C3b-access.json.gz');
  assert.equal(digest(prior),base);
  assert.equal(rows.length,prior.rows.length);
  assert.equal(sum(rows,x=>x.replay),6370);
  for(const [i,r]of rows.entries()){
    const {code,mode,elapsedMs,cpuUs,counters,hid,...sealed}=prior.rows[i];
    assert.equal(r.code,code);assert.equal(r.mode,mode);
    assert.equal(r.before,digest(sealed));assert.equal(r.hash,sealed.hash);
    assert.equal(r.replay,sealed.replay);assert.deepEqual(r.cost,sealed.cost);
    assert(r.time.maxBranches<=32);assert.equal(r.c.notVerified,0);
    assert.equal(r.c.verified,r.crossings.length);
    assert.equal(r.c.offers,sum(Object.values(r.states)));
    assert.equal(r.c.offers,sum(Object.values(r.responses)));
    for(const x of r.crossings){
      assert(x.matched);assert.deepEqual(x.via,x.from);assert.deepEqual(x.beyond,x.to);
      assert.equal(x.status,'crossed');
    }
  }
  const relay=rows.filter(x=>x.mode==='vacant');
  const log=combine(relay,'c');
  assert.equal(log.verified,66);assert.equal(log.conflict,12);assert.equal(log.shared,3);
  assert.equal(log.changed,0);
  assert.equal(sum(relay,r=>r.crossings.filter(q=>q.closure).length),3);
  assert.equal(combine(relay,'responses').lost,3);
  const items=relay.flatMap(r=>r.disputes.flatMap(q=>q.items??[]));
  assert.equal(items.length,3);assert(items.every(x=>x.state==='defer'));
});

test('Reviewing a masked mark keeps all the available traversals and no longer labels a lost opening',()=>{
  const before=read('docs/unified/evidence/C3b-access.json.gz');
  const corrected=read('docs/unified/evidence/C4c-access.json.gz');
  const shared=read('docs/unified/evidence/C4d-access.json.gz');
  assert.equal(before.base,corrected.base);
  for(const [i,r] of corrected.rows.entries()){
    assert.equal(r.before,before.rows[i].before);
    assert.equal(r.replay,before.rows[i].replay);
    assert.deepEqual(r.crossings,before.rows[i].crossings);
    assert.equal(r.responses.lost??0,0);
    assert.equal(r.responses.revised??0,(before.rows[i].responses.revised??0)+(before.rows[i].responses.lost??0));
  }
  assert.equal(shared.totals.probes,3);assert.equal(shared.totals.entered,3);
  assert.equal(shared.totals.changes,0);
});

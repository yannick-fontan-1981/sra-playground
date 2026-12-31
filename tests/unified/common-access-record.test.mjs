import assert from 'node:assert/strict';
import {test} from 'node:test';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {result} from '../../scripts/unified/verify-access-projects.mjs';

test('the projects, observations and withdrawals come from one sealed native prefix',()=>{
  const a=read('docs/unified/evidence/U734b-access.json.gz');
  const p=read('docs/unified/evidence/U723b-coexistence.json.gz');
  assert.equal(a.source,digest(p));
  assert.deepEqual(a.items.map(t=>t.proof.code),['DIM6','SS07','SS18']);
  assert.deepEqual(a.summary,result(a.items));
  for(const t of a.items){
    const r=p.items.find(u=>u.arm==='relay'&&u.origin.code===t.proof.code).result;
    assert.equal(r.hash,t.proof.hash);
    assert.equal(r.events.length,t.snapshots.length);
    assert.equal(r.steps.length,t.proof.count);
    assert.equal(t.windows.length,t.windows.filter(x=>x.observed.passage===x.direct).length);
    for(const x of t.windows){
      if(x.observed.passage==='crossed'){
        assert(x.movement.via&&x.movement.beyond);
        assert.equal(x.claim.knownBefore,x.old.status==='crossed');
        assert(x.claim.enteredAt<x.at);
        assert.equal(x.forget,'unproven');
      }
    }
  }
  const s=a.summary;
  assert.deepEqual([s.commands,s.offered,s.windows],[607,434,636]);
  assert.deepEqual([s.before,s.late,s.forget,s.withoutHistory],[40,9,0,52]);
  assert.deepEqual([s.closure,s.hidden],[1,1]);
  assert.deepEqual(s.measured,{same:630,unknown:4,different:2});
  const [layer,surface]=a.items;
  const revoked=layer.windows.filter(x=>x.fixed==='gap');
  assert.deepEqual(revoked.map(x=>x.command),[129,130,131]);
  const v=revoked.at(-1);
  assert.deepEqual(v.observed.replacements,[{at:11,site:25,previous:['agent/1'],next:['load/1'],verified:true}]);
  assert(v.movement.replacements[0]>0);
  const release=layer.windows.find(x=>x.command===145&&x.role.via===v.role.via);
  assert.equal(release.observed.passage,'crossed');
  assert.deepEqual(surface.windows.filter(x=>x.observed.physical==='different').map(x=>x.command),[162,162]);
});

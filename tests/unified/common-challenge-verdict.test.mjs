import assert from 'node:assert/strict';
import test from 'node:test';
import {archive,recheck} from '../../scripts/unified/guarantee-challenge.mjs';
import {archive as earlier,readData} from '../../scripts/unified/redistribution-results.mjs';
import {examine} from '../../scripts/unified/challenge-verdict.mjs';
const d=readData(archive);
const r=examine(d,readData(earlier));

test('U767 keeps the exact source, draws, costs and predictions of the frozen challenge',()=>{
  const q=recheck(d);
  assert.deepEqual(r.overlap,{shape:[],full:[]});
  assert.equal(r.episodes,23040);
  assert.equal(r.gestures,46213);
  assert.equal(q.relative.direct.changed+q.relative.permuted.changed,0);
  assert.equal(q.stats.model.command,2229);
  assert.equal(q.stats.model.robust,211);
  assert.equal(q.interaction.both,-4);
  assert.deepEqual([q.relative.prior.gains,q.relative.prior.losses,r.delta.prior.up,r.delta.prior.down],[13,0,2,0]);
});
test('individually possible, reachable by a common policy and invariant are different claims',()=>{
  const {detail,groups}=r;
  assert.deepEqual([detail.reach,detail.bound,...detail.views,detail.paired],[253,228,221,221,211]);
  for(const [n,available,paired]of [[3,36,26],[4,60,60]]){
    const s=groups['passage-'+n];
    assert.deepEqual([s.reach,s.bound,...s.views,s.paired],[60,available,available,available,paired]);
  }
  const split=r.routes.filter(t=>t.through[0]!==t.through[1]);
  assert.equal(split.length,5);
  assert.equal(split.filter(t=>t.automorphism).length,1);
  for(const t of r.routes)assert.equal(t.paired,t.through[0]===t.through[1]?3:1);
});
test('do not treat the cost of considering a law as a disproof of the law',()=>{
  assert.equal(r.cuts.length,18);
  assert(r.cuts.every(t=>t.id.startsWith('mixed/13/')&&t.first&&
    t.options.available===21&&t.options.fallback===[35,28][t.view]&&!t.options.unconditional));
  assert.equal(r.cuts.filter(t=>t.feasible).length,14);
  const {plus,minus,changes}=r.delta.replaceable;
  assert.deepEqual([plus,minus],[1,8]);
  assert(changes.every(t=>t.side==='model'?t.id==='mixed/16/2':t.reason==='capacity'));
});

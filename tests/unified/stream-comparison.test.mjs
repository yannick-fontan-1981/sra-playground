import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {verifyArchive} from '../../scripts/unified/stream-comparison.mjs';

const report=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U678b-recovery.json.gz')));

test('U678 reuses the same decisions as the native pilot and the equipped direct control',()=>{
  const s=verifyArchive(report);
  const {original,updated,recover,join,local,algebra,observe}=s.counts;
  for(const c of Object.values(s.counts)){
    assert.equal(c.opportunities,4231);
    assert(c.maximum<=32);
  }
  assert.deepEqual([original,updated,join,recover,local,algebra].map(c=>[c.reasons.offered,c.supported,c.used]),[
    [1384,1210,0],[1393,1214,0],[1393,1214,0],[1383,1205,18],[1407,1229,28],[1430,1251,11]]);
  assert.equal(observe.used,0);
  assert(observe.approved>0);
  assert.deepEqual(local.recovered,{independence:15,permutation:13});
  assert.deepEqual(algebra.recovered,{independence:11});
  assert(local.budgets.edges<updated.budgets.edges&&algebra.budgets.edges>updated.budgets.edges);
});

test('U678 accounts for lost, revised and added suffixes compared to the remaining pilot trajectory',()=>{
  const {summary:s,secondary:u,sources}=report;
  assert.deepEqual([s.changes,s.episodes,s.trials,s.returns],[34,7,39,14328]);
  assert.deepEqual(s.sides.local.all,{longer:13,unfinished:13,terminal:1});
  assert.deepEqual(s.sides.updated.all,{shorter:2,longer:2,equal:8});
  assert.deepEqual([u.changes,u.episodes,u.trials,u.returns],[38,3,39,7576]);
  assert.deepEqual(u.sides.algebra.unpaired,{longer:18,unfinished:19});
  assert.deepEqual(u.sides.updated.unpaired,{});
  const lost=sources.flatMap(r=>r.trials.filter(v=>v.status==='shorter').map(v=>{
    const {prior,at,reference}=v;
    assert.equal(v.both,false);
    assert.equal(v.profile,'updated');
    assert.deepEqual(r.profiles.algebra.observations[at-1].commands,prior.commands);
    return [r.code,at,prior.commands.length,reference];
  }));
  assert.deepEqual(lost.sort(),[['SS03',288,48,54],['SS04',8,31,33]]);
});

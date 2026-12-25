import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {address,checkIdentity} from '../../src/gsa/factors/tracking.mjs';
import {identify} from '../../src/gsa/factors/marks.mjs';
import {fit,validate} from '../../scripts/unified/teach-tracking.mjs';
import {variants} from '../../scripts/unified/contact-evaluation.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

const model=read(evidence+'U120-identity.json.gz').folds.at(-1).models.identity;
function translated(p){
  const a=Array.from({length:30},()=>Array(30).fill(2));
  for(const [x,y]of [[1,0],[1,1],[1,2],[0,1]])a[y+12][x+p]=7;
  return scan(a);
}
test('a large translated piece of floor and a small marker support competing references',()=>{
  const z=identify(translated(6),translated(9),{d:4}).find(t=>t.d===3);
  assert(z);
  const old=address(z);
  const selected=address(z,model);
  assert.equal(selected.comparison.candidates.length,2);
  assert.notEqual(old.tag,selected.tag);
  assert.equal(+old.tag.split('/')[0],2);
  assert.equal(+selected.tag.split('/')[0],7);
  const flat={belief:.5,yes:0,no:0};
  assert.equal(address(z,flat).tag,old.tag);
  assert.throws(()=>checkIdentity({...model,code:'foo'}));
  assert.throws(()=>checkIdentity({...model,test:'ink'}));
});

test('whole-world exclusions and sign of evidence govern the choice',()=>{
  const a=read(evidence+'U120-tracking.json.gz');
  validate(a);
  const {before,after,gained,lost}=a.summary.totals;
  assert.equal(before+gained-lost,after);
  for(const f of a.folds)assert(f.donors.every(c=>!f.test.includes(c)));
  // An intervention on the observations can reverse the induced preference.
  for(const rows of Object.values(a.records))for(const r of rows)r.response.reverse();
  for(const f of fit(a.records)){
    const m=f.models.identity;
    assert(m.then.belief<m.else.belief);
  }
});

test('removing the new lesson restores the previous packet and leaves a fixed controller',async()=>{
  const c=read(evidence+'U28-bank.json.gz').cohorts[0].test[0];
  const [a]=await trainingPacket('factoredtracking',c);
  const [b]=await trainingPacket('factoredtrackingwithoutidentity',c);
  const [previous]=await trainingPacket('factoredconditions',c);
  assert.deepEqual(b,previous);
  const {identity,...older}=a;
  assert.deepEqual(older,b);
  assert.equal(digest(identity),digest(read(evidence+'U120-identity.json.gz').folds[0].models.identity));
  const four=await variants('identity');
  assert(four.every(t=>t.open().options.dependent));
  assert.equal(new Set(four.map(t=>t.settings)).size,1);
  assert.equal(new Set(four.map(t=>t.memory)).size,4);
});

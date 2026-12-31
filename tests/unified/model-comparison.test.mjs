import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {cohort} from '../../scripts/unified/coupling-comparison.mjs';
import {trials,verifyAdvice} from '../../scripts/unified/model-comparison.mjs';

function archive(tag){
  const data=read('docs/unified/evidence/'+tag+'-model.json.gz');
  const {name,source,runs,pairs}=data;
  assert.deepEqual(runs.map(r=>r.tag),Object.keys(trials[name]));
  assert.equal(pairs.length,runs.length*(runs.length-1)/2);
  for(const r of runs){
    assert.equal(r.policy,'counted-factored'+trials[name][r.tag]);
    assert.equal(r.source,source);
    assert.match(r.proof,/^[a-f0-9]{64}$/);
    assert.deepEqual(r.code.literalMatches,[]);
    assert.deepEqual(r.records.map(t=>t.code).sort(),cohort);
    if(r.counts)verifyAdvice(r.counts,r.gestures,r.won);
    for(const t of r.records){
      assert.equal(t.input,runs[0].records.find(c=>c.code===t.code).input);
      if(!t.counts)continue;
      verifyAdvice(t.counts,t.gestures,t.won);
      assert.equal(t.selected.length,t.counts.issued);
    }
  }
  for(const p of pairs){
    const a=runs.find(r=>r.tag===p.left),b=runs.find(r=>r.tag===p.right);
    assert.equal(p.gains-p.losses,b.won-a.won);
    for(const k of ['decisions','questions','physical'])
      assert.deepEqual(p[k],a.records.filter(r=>r[k]!==b.records.find(s=>s.code===r.code)[k]).map(r=>r.code));
  }
  return data;
}

test('Public advisory runs preserve all ten trajectories in the first four intact conditions',()=>{
  const {runs,pairs}=archive('U641i');
  assert.equal(runs[0].won,80);
  assert.equal(runs[0].gestures,4231);
  for(const p of pairs)for(const k of ['changes','questions','physical','decisions'])assert.deepEqual(p[k],[]);
  for(const {counts:t}of runs.slice(1)){
    assert.equal(t.issued,0);
    assert.equal(t.offers,t.agreements+t.protected);
    assert.equal(t.confirmed,503);
    assert.equal(t.nominations,0);
    assert.equal(t.limited,2358);
  }
});

test('One decision after removal of a proposer changes the trajectory without earning a level',()=>{
  const {runs,pairs}=archive('U641j');
  for(const r of runs)assert.equal(r.won,29);
  assert.deepEqual(pairs[0].changes.map(v=>[v.code,v.first,v.delta]),[['SS09',2,0]]);
  assert.deepEqual(pairs[2].changes,[]);
  assert.deepEqual(pairs[2].questions,[]);
  assert.equal(runs[1].counts.issued,1);
  assert.equal(runs[1].counts.own,0);
});

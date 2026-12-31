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

test('An indiscriminate measurement loses three levels even when the direct copy agrees',()=>{
  const a=archive('U642n');
  assert.deepEqual(a.runs.map(r=>r.won),[80,77,77]);
  assert.deepEqual(a.pairs[0].changes.map(x=>[x.code,x.first,x.delta]),[['SS09',178,-3]]);
  assert.deepEqual(a.pairs.at(-1).changes,[]);
  const b=archive('U642o');
  assert.deepEqual(b.runs.map(r=>r.won),[29,36,38,38,38,35]);
  const p=b.pairs.find(x=>x.left==='U642k'&&x.right==='U642i');
  assert.deepEqual(p.changes.map(x=>[x.code,x.first,x.gestures,x.delta]),[['SS07',15,-6,0]]);
});

test('Only the stripped controls gain with the grounded question and a supported continuation',()=>{
  const a=archive('U644k'),base=archive('U641i').runs[0];
  for(const k of ['hash','input','decisions','questions']){
    for(const t of a.runs[0].records)assert.equal(t[k],base.records.find(x=>x.code===t.code)[k]);
  }
  assert(a.runs.every(r=>r.won===80&&r.counts.issued===0));
  const b=archive('U644l');
  assert.deepEqual(b.runs.map(r=>r.won),[39,39,39,39,39,38]);
  const qty=tag=>b.runs.find(r=>r.tag===tag);
  assert.equal(qty('U644d').counts.issued,234);
  assert.deepEqual(b.pairs.find(x=>x.left==='U644d'&&x.right==='U644e').changes,[]);
  assert.deepEqual(b.pairs.find(x=>x.left==='U644g'&&x.right==='U644j').changes
    .map(x=>[x.code,x.first,x.delta]),[['DIM6',244,-1]]);
  const answer=(code,at)=>qty('U644b').records.find(t=>t.code===code).answered.find(d=>d.at===at);
  const relation=answer('SS07',14);
  assert.deepEqual(relation.answer.links,[{condition:0,receiver:153,reversed:true}]);
  assert.equal(relation.answer.check[0].verdict,'confirmed');
  assert.equal(relation.answer.explained,false);
  assert.equal(answer('DIM6',244).prior.incumbent.d,3);
  assert.deepEqual(answer('DIM6',244).prior.proposed,{d:6,p:[45,18]});
  for(const i of [250,274])assert.equal(answer('DIM6',i).answer.revision.kind,'borrow');
});

test('Masked evaluation records two real displacements and zero change in score',()=>{
  const v=read('docs/unified/evidence/U644z-verdict.json');
  assert.equal(v.source,archive('U644k').source);
  assert.equal(v.baseline.key,'U447z');
  assert.deepEqual([v.examined,v.totals.finished,v.totals.won,v.totals.gestures],[138,62,455,16476]);
  assert.equal(v.baseline.unchanged,138);
  assert.equal(v.modelAdvice.issued,2);
  assert.equal(v.modelAdvice.displaced,2);
  assert.notEqual(v.trajectory,read('docs/unified/evidence/U641z-verdict.json').trajectory);
  assert(v.replay.length);
  verifyAdvice(v.modelAdvice,v.totals.gestures,v.totals.won);
});

test('The new observer and the no-retention control leave every intact act, decision and question unchanged',()=>{
  const x=archive('U667v');
  assert.deepEqual(x.runs.map(t=>[t.won,t.gestures]),Array(4).fill([80,4231]));
  assert(x.pairs.every(p=>!(p.changes.length+p.decisions.length+p.questions.length+p.physical.length)));
  const summaries=x.runs.slice(1).map(({counts:c})=>[c.observations,c.absent,c.limited,c.offers,c.complete,c.issued]);
  assert.deepEqual(summaries,[[4231,54,2358,1289,1169,0],[4231,5,2368,1380,1213,0],
    [4231,491,3388,260,174,0]]);
});

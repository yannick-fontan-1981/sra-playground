import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {pairs} from '../../scripts/unified/denial-comparison.mjs';

test('The seven development trials separate overlapping recoveries and compare complete trajectories',()=>{
  const v=read('docs/unified/evidence/U599k-scope.json.gz');
  const ref=read('docs/unified/evidence/U596e-admissions.json.gz').data;
  assert.equal(v.summaries.length,pairs.length);
  const all=v.summaries;
  assert.equal(all.reduce((a,s)=>a+s.gestures,0),631);
  for(const [j,t]of all.entries()){
    assert.equal(t.policy,'counted-factored'+pairs[j][0]);
    assert.equal(t.results.reduce((s,r)=>s+r.steps,0),t.gestures);
    assert.equal(t.results.reduce((s,r)=>s+r.won,0),t.won);
    assert.equal(t.marks.total,t.gestures);
    assert.equal(t.marks.diverted,t.marks.invoked);
    assert.equal(t.marks.total,t.marks.issued);
    assert.equal(t.undo+t.reset,0);
    for(const r of t.results){
      const base=all[0].results.find(c=>c.code===r.code);
      assert.equal(r.input,base.input);
      assert.equal(ref.find(x=>x.code===r.code).hash,base.hash);
      for(const x of r.tests){
        assert.equal(x.claim.witnesses.length,new Set(x.indices).size);
        assert(x.indices.every(i=>i>=0&&i<x.i));
        assert(x.answer.issued);
      }
    }
  }
  const [control,short,local,other,both,early,wide]=all;
  assert.equal(control.marks.avoided,0);
  assert.equal(both.won-local.won-other.won+short.won,v.factorial.levels);
  assert.equal(v.factorial.levels,-5);
  assert.equal(v.factorial.perGame.flatMap(x=>x.crossings).filter(t=>t.common).length,1);
  assert.equal(v.factorial.jointWins,0);
  assert.equal(early.won,control.won);assert.equal(early.gestures,87);
  assert(wide.gestures>early.gestures);
});

test('Every development command and proposition is counted on its own trajectory',()=>{
  const v=read('docs/unified/evidence/U599p-development.json.gz');
  const dev=read('docs/unified/evidence/U596e-admissions.json.gz').data;
  const [p,a]=v.summaries;
  assert.equal(dev.length,60);
  for(const arm of [p,a]){
    assert.equal(arm.results.length,dev.length);
    assert.equal(arm.finished,dev.length);assert.equal(arm.won,400);
    assert.equal(arm.marks.total+arm.undo+arm.reset,arm.gestures);
    assert.equal(arm.marks.issued,arm.marks.total);
  }
  let changed=0;
  for(const prior of dev){
    const l=p.results.find(t=>t.code===prior.code);
    const r=a.results.find(t=>t.code===prior.code);
    assert.equal(l.hash,prior.hash);assert.equal(l.input,r.input);
    if(l.hash!==r.hash){
      changed++;
      const first=a.changes.find(t=>t.code===prior.code);
      assert(first.right.intent.denial.active);assert.equal(first.net,0);
      assert.equal(first.cost,r.steps-l.steps);
    }
  }
  assert.equal(changed,2);assert.equal(a.changes.length,changed);
  assert.equal(p.gestures-a.gestures,17);
  assert.equal(a.marks.avoided,36);
});

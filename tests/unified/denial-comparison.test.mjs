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

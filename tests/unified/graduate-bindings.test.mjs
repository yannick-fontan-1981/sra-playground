import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {alternativesFor} from '../../scripts/unified/graduate-bindings.mjs';
import {assignments,match} from '../../src/gsa/factors/bindings.mjs';
import {Sequences} from '../../src/gsa/factors/sequences.mjs';

function fixture(reverse){
  const band=(y,inks)=>({row:inks.map((color,x)=>({color,p:[x,y],bbox:[x,y,x,y]}))});
  const seq=new Sequences([]);
  const stock=[2,4,9],domain=[[9,4,2],[9,4,9]];
  const source=band(0,stock),target=band(2,[8,8,8]);
  seq.draft={stock,source,target,reverse,k:1,guess:domain[0],history:[{}],domain};
  const sample=v=>({rows:[stock,[],reverse?v.toReversed():v]});
  return {seq,domain,sample};
}
test('an injected entry can be revised in either direction without erasing constraints',()=>{
  for(const mirrored of [true,false]){
    const {seq,domain,sample}=fixture(mirrored);
    const s=sample([9,8,8]),n=sample([9,2,8]);
    const answer=seq.observe(s,n,{d:6,p:[0,0]},false,false);
    assert.deepEqual(answer.correction,{kind:'substitution',retained:1});
    assert.equal(seq.propose(n,[6],3),undefined);
    const trial=seq.propose(n,[6],4);
    assert.deepEqual(trial.command,{d:6,p:[1,2]});
    assert.equal(seq.effect(sample([2,8,8]),trial),false);
    assert.equal(seq.effect(s,trial),true);
    assert.equal(seq.observe(n,s,trial.command,false,true).correction.retained,1);
    assert.equal(seq.draft.history.length,1);
    assert.equal(seq.draft.domain,domain);
    assert.deepEqual(seq.propose(s,[6],3).command.p,[1,0]);
    const more=sample([9,4,8]),third=sample([9,4,9]);
    seq.observe(s,more,{d:6,p:[1,0]},false,true);
    seq.observe(more,third,{d:6,p:[2,0]},false,false);
    const fix=seq.propose(third,[6],3);
    assert.deepEqual(fix.command.p,[mirrored?0:2,2]);
    assert.equal(seq.observe(third,more,fix.command,false,true).correction.retained,2);
    assert.equal(seq.draft.domain.length,2);
  }
});
test('a new ordering or an unrelated change cannot establish prefix erasure',()=>{
  const {seq,sample}=fixture(false);
  const a=sample([9,8,8]),b=sample([8,9,8]);
  assert.equal(seq.observe(a,b,{d:6,p:[0,2]},false,false).ok,false);
  assert.equal(seq.propose(b,[6],10),undefined);
});
test('an occurrence is consumed first at its own position and then at most once elsewhere',()=>{
  assert.deepEqual(match([2,1,3,1],[1,1,1,7]),[1,2,0,0]);
  assert.deepEqual(match([7,1,1,7],[1,7,1,7]),[1,1,2,2]);
});
test('native interventions distinguish query, evidence and prediction under alternative replies',()=>{
  const a=read(evidence+'U148l-bindings.json.gz');
  const sheet=read('docs/unified/distillation/graduates/'+a.code+'.json');
  assert.equal(sheet.source,a.source);
  assert.equal(digest(a.levels),a.proof);
  let exact=0,naive=0,comparisons=0,erased=0;
  for(const l of a.levels){
    const {stock,length,reusable,size}=l.structure;
    const domain=assignments(stock,length,reusable);
    assert.equal(domain.length,size);
    assert.equal(l.erasures.length,length);
    assert.equal(new Set(l.erasures.map(t=>t.restored)).size,1);
    erased+=length;
    assert(l.repair.priorReplies>0&&l.repair.remaining===l.queries[1].prior);
    for(const q of l.extra){
      assert.deepEqual(q.response.evidence,q.marks);
      comparisons+=q.available;
      exact+=q.correct;naive+=q.naiveCorrect;
    }
    for(const r of Object.values(l.conditional))
      assert.equal(r.histogram.reduce((a,b)=>a+b),size);
    if(size<100)assert.deepEqual(alternativesFor(domain,l.queries[0].guess),l.conditional.split);
  }
  assert.deepEqual([erased,comparisons,exact,naive],[24,150,150,76]);
  const last=a.levels.at(-1);
  assert.equal(last.queries.at(-1).prior,16);
  assert.equal(last.conditional.split.histogram.length,6);
  assert.equal(last.conditional.first.histogram.length,9);
});

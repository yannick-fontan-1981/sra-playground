import test from 'node:test';
import assert from 'node:assert/strict';
import {compile,language,ranks} from '../../src/gsa/factors/priority-votes.mjs';
import {fitChoices} from '../../scripts/unified/fit-choices.mjs';
import {assess} from '../../scripts/unified/teach-choice-history.mjs';
import {ChoiceHistory,names} from '../../src/gsa/factors/choice-history.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

test('a portable preference can be induced from other fields of choice without naming an item',()=>{
  const terms=[['fits','weatherproof','delay']];
  const cases=[{terms:[[0],[1]],target:1},{terms:[[4],[0]],target:1},{terms:[[7],[3]],target:1}];
  const inverted=cases.map(q=>({target:1-q.target,terms:q.terms.toReversed()}));
  const fit=fitChoices([cases,inverted,cases],terms);
  const f=compile(fit.votes,language(terms));
  const decision=ranks([[0],[5],[3],[4],[3]],f);
  assert.deepEqual(decision.map(t=>t.best),[false,false,true,false,true]);
  assert.equal(decision[2].relative,decision[4].relative);
  assert(fit.path.every(t=>t.support===3));
  assert(!fit.votes.some(t=>t[0]==='weatherproof'));
  assert.equal(fitChoices([cases,cases],terms).votes.length,0);
});
test('no packet can name an item, use arbitrary weight or put the same term in twice',()=>{
  const fields=language([['loaded','costly']]);
  assert.throws(()=>language([['steady'],['steady']]));
  for(const bad of [[['item',1]],[['costly',65]],[['costly',.25]],
    [['loaded',1],['loaded',-1]],[['costly',1,22]],[['loaded',0]]])assert.throws(()=>compile(bad,fields));
  const rules=compile([['costly',-2],['loaded',1]],fields),proof=[];
  assert.equal(rules([3],proof),-1);assert.deepEqual(proof,[['costly',-2],['loaded',1]]);
  assert.deepEqual(ranks([[1],[3]],rules).map(t=>t.relative),[.8,.2]);
});
test('ties and an absent representative never create a free success',()=>{
  const fields=names.map(()=>0);
  const q={terms:Array(10).fill(fields),target:7};
  const scores=assess([q,{...q,target:-1}],[]).all;
  assert.deepEqual(scores,{n:2,top:.1,near:.5,bits:0,exact:.1});
});
test('an interrupted trial clears a temporal link and a new layout discards absolute locations',()=>{
  const paint=scan(['0000000','0100010','0000000','0020000','0000000'].map(t=>Array.from(t,Number)));
  const h=new ChoiceHistory(),values=()=>h.candidates(paint).find(t=>t.p.join()==='1,1').terms;
  const first=values();
  assert.equal(first[4],0);
  h.observe(paint,[1,1],true,true);
  assert.notEqual(values()[3],0);assert.notEqual(values()[4],0);
  h.interrupt();assert.equal(values()[3],0);
  h.boundary();
  const now=values();
  assert(now[4]&1);assert.equal(now[4]>>>18,0);
  const unseen=new ChoiceHistory().candidates(paint);
  assert(unseen.every(t=>!t.terms[3]&&!t.terms[4]));
});

import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
test('model selection covers every demonstrated point even when it is missing, and no held-out source trains itself',()=>{
  const bank=read(evidence+'U221b-priorities.json.gz');
  assert.equal(bank.rows.length,46);
  for(const fold of bank.folds){
    assert.equal(fold.hash,digest(fold.models));
    assert(fold.donors.every(c=>!fold.test.includes(c)));
    for(const [name,list]of Object.entries(fold.models)){
      compile(list,language(names));
      const path=fold.paths[name];
      assert(path.every(r=>r.advantage>0&&r.support>=3));
      for(const [key,n]of list)assert.equal(path.filter(t=>t.name===key).reduce((s,t)=>s+t.sign,0),n);
    }
  }
  const k=bank.summary.all;
  assert.equal(k.experience.n,2442);
  assert(k.experience.top>k.image.top&&k.experience.near>k.image.near);
  assert(k.previous.top<k.image.top);
});

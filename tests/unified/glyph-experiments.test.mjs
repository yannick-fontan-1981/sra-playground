import test from 'node:test';
import assert from 'node:assert/strict';
import {EffectBasis} from '../../src/gsa/factors/effect-basis.mjs';
import {glyph} from '../../src/gsa/factors/glyph-effects.mjs';
import {meanings,investigate,judge,partition,constraints} from '../../src/gsa/factors/glyph-experiments.mjs';
import {Rates,Reserves,quantityModel} from '../../src/gsa/factors/rates.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decode} from '../../scripts/unified/distill-records.mjs';
import {observations} from '../../scripts/unified/glyph-forks.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('the same total permits opposed roles without assigning either of their individual effects',()=>{
  const b=new EffectBasis();
  b.observe(['a','b','c'],8,1);
  b.observe(['c'],8,2);
  const original=structuredClone(b.equations);
  assert.equal(b.query(['a']),undefined);
  assert.equal(b.query(['b']),undefined);
  assert.deepEqual(b.describe(['a']).free,[['b',-1]]);
  assert.equal(b.query(['b','a']).value,0);
  assert.equal(b.compatible([['a',4.25],['b',-4.25]]),true);
  assert.equal(b.compatible([['b',-4.25],['a',4.75]]),false);
  assert.equal(b.compatible([['a',8],['a',9]]),false);
  assert.equal(b.compatible([['unseen',1]]),true);
  assert.deepEqual(b.equations,original);
  b.observe(['a','a','b'],27,3);
  assert.equal(b.query(['b']).value,-27);
  assert.equal(b.query(['a']).value,27);
  b.observe(['a'],10,4);
  assert.equal(b.describe(['a','b']),undefined);
  assert.equal(b.compatible([['a',10]]),undefined);
  assert.equal(b.compatible([['unseen',-2]]),true);
});
const mark=points=>{
  const t={points},sign=glyph(t);
  return {...t,form:sign.shape,roles:sign.slots.map(v=>v.address)};
};
function confounded(amount){
  const book=new Rates({enabled:true,experiments:true,stableOnly:true});
  const lesson=mark([[0,0,0],[0,1,0],[1,1,0]]);
  const send=mark([[0,0,0],[1,0,1]]),back=mark([[0,0,1],[1,0,0]]);
  const {study}=book;
  study.install(lesson,false,1);
  study.effects.teach([lesson],[[0,amount]],1);
  study.install(send,true,2);
  study.effects.teach([send,back],[[0,0],[1,0]],2);
  const g={values:[100,100],limits:[[20,180],[20,180]],stock:[send,back],
    choices:[[[send,back],[back]],[[lesson],[lesson]]]};
  return {book,g,send,back};
}
test('choose the action that separates the remaining signs without treating the sample as exhaustive',()=>{
  for(const n of [1,5,12]){
    const {book,g,send,back}=confounded(n);
    const compose=resolve=>quantityModel(g,book,{resolve});
    const a=investigate(book,g,[{i:0},{i:1}],6,compose);
    assert.equal(a.alternatives.length,3);
    assert.equal(a.preferred,1);
    assert.deepEqual(a.choices.map(t=>[t.i,t.groups,t.separated]),[[1,3,3],[0,1,0]]);
    assert.deepEqual(meanings(book,g,{noEquations:true}).alternatives.length,9);
    assert.equal(meanings(book,g,{limit:2}),undefined);
    assert.equal(book.law(send),undefined);
    const retained=g.stock.concat(back);
    const one=judge(a,1,true,[100+n,100-n],retained);
    assert.equal(one.consistent.length,1);
    assert.equal(book.law(send),undefined);
    assert.equal(judge(a,1,true,[101+n,99-n],retained).uncovered,true);
    assert.equal(judge(a,1,true,[100+n,100-n],g.stock).uncovered,true);
    const [before]=constraints(book.study,a);
    assert.equal(before.joint.offset,0);
    assert.equal(before.joint.free.length,0);
    assert(before.individual.every(t=>t.free.length===1));
    // Direct evidence of a magnitude outside the initial sample wins.
    book.study.effects.teach([back],[[0,n+1],[1,-n-1]],3);
    assert.deepEqual(book.law(send).effect,[-n-1,n+1]);
    assert.equal(meanings(book,g),undefined);
    assert(constraints(book.study,a)[0].individual.every(t=>!t.free.length));
  }
});
test('distinct missed endpoints are not discriminating evidence if they lead to the same visible reset',()=>{
  const a=partition([2,11,4].map((v,id)=>({id,values:[v],observation:{safe:false}})));
  assert.deepEqual(a,{groups:1,pairs:3,separated:0,worst:3});
});
test('seven stable observations separate a profile conjecture, an aggregate and two measured roles',()=>{
  const data=read(observations),prior=read(evidence+'U179-predictions.json.gz');
  const study=new Reserves({enabled:true,stableOnly:true,morphology:true,experiments:true});
  const claims=[];
  const scene=entry=>scan(decode(entry.visible,entry.width));
  for(const k of prior.calibration){
    const row=data.rows[k],p=data.states[row.before];
    if(!row.route.length)study.boundary();
    const s=scene(p),q=study.propose(s,p.menu,32-row.route.length);
    assert.equal(q.command.d,row.action);
    const after=data.states[row.after];
    const v=study.observe(s,scene(after),q.command,after.completed>p.completed,q);
    claims.push({q:q.proof,v});
  }
  assert.equal(claims[2].v.analysis.readings[0].verified,true);
  const [a,b]=claims.slice(-2);
  assert.equal(a.q.experiment.alternatives.length,18);
  assert.equal(a.v.discrimination.consistent.length,3);
  const [partial]=a.v.discrimination.constraints;
  assert.equal(partial.joint.offset,0);
  assert.equal(partial.joint.free.length,0);
  assert(partial.individual.every(t=>t.free.length>0));
  assert.equal(b.q.experiment.alternatives.length,3);
  assert.equal(b.v.discrimination.consistent.length,1);
  const [bound]=b.v.discrimination.constraints;
  assert(bound.individual.every(t=>!t.free.length&&t.proof.length));
  assert.deepEqual(bound.individual.map(t=>t.offset),[-6,6]);
  assert.deepEqual(bound.retained,[true]);
});

test('the availability of an animation is not assumed when choosing a probe',()=>{
  const {book,g}=confounded(9);
  for(const stableOnly of [undefined,false,true]){
    book.stableOnly=stableOnly;
    g.limits=[[99,101],[99,101]];
    const x=investigate(book,g,[{i:1}],6,resolve=>quantityModel(g,book,{resolve}));
    const [choice]=x.choices;
    assert.equal(choice.groups,2);
    assert.equal(choice.worst,2);
    assert.equal(choice.separated,2);
    for(const t of choice.outcomes)if(!t.safe)assert.equal(t.observation.values,undefined);
    assert.equal(judge(x,1,false).consistent.length,2);
    // An animation, if actually supplied, can still resolve the ambiguity.
    assert.equal(judge(x,1,false,[109,91]).consistent.length,1);
    const last={...g,choices:g.choices.slice(0,1),limits:[[20,180],[20,180]]};
    const y=investigate(book,last,[{i:1}],6,resolve=>quantityModel(last,book,{resolve}));
    assert.equal(y.choices[0].groups,1);
  }
});

test('a successful stroke analogy cannot certify two cancelling contributions',()=>{
  for(const sign of [1,-1]){
    const {book,g,send}=confounded(4);
    const reported=book.law.bind(book);
    book.law=t=>reported(t)??{
      kept:true,effect:[4*sign,-4*sign],
      causes:[0,1].map(()=>({name:'strokes',tested:3,errors:0}))
    };
    assert.equal(meanings(book,g),undefined);
    book.experiments.separate=true;
    const test=investigate(book,g,[{i:0},{i:1}],6,resolve=>quantityModel(g,book,{resolve}));
    assert.equal(test.preferred,1);
    assert.equal(test.alternatives.length,3);
    const proposed=test.symbols[0].rival;
    assert.deepEqual(proposed.unresolved,[0,1]);
    assert.deepEqual(proposed.effect,[4*sign,-4*sign]);
    assert.equal(constraints(book.study,test)[0].extrapolation.verified,undefined);
    book.study.effects.teach([send],[[0,4],[1,-4]],3);
    assert.equal(constraints(book.study,test)[0].extrapolation.verified,sign===1);
    assert.deepEqual(book.law(send).effect,[4,-4]);
    assert.equal(meanings(book,g),undefined);
  }
});

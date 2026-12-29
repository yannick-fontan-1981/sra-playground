import test from 'node:test';
import assert from 'node:assert/strict';
import {conditions} from '../../src/gsa/factors/conditional-worlds.mjs';
import {EffectScope,testsAt,projected} from '../../src/gsa/factors/effect-scope.mjs';

const bits=['present','matched','luminous'];
const testFor=x=>Object.fromEntries(bits.map((k,i)=>[k,!!(x>>i&1)]));
test('unknowns agree exactly with enumerating all hidden completions',()=>{
  const all=conditions(3);
  for(let mask=0;mask<8;mask++)for(let x=0;x<8;x++){
    const facts=testFor(x);
    for(let i=0;i<3;i++)if(!(mask&(1<<i)))delete facts[bits[i]];
    const cell=testsAt(bits,facts);
    for(const law of all){
      const answers=new Set();
      for(let i=0;i<8;i++)if((i&mask)===(x&mask))answers.add(!!law.output[i]);
      assert.equal(projected(law,cell),answers.size===1?[...answers][0]:undefined);
    }
  }
});
test('one visual coincidence need not be a requirement, even if it held on every earlier success',()=>{
  const a=new EffectScope(bits);
  a.witness(testFor(7),true,'first');
  assert.equal(a.requirement({present:true,luminous:true},'matched'),undefined);
  assert.equal(a.witness(testFor(7),undefined),undefined);
  for(let x=0;x<8;x++)a.witness(testFor(x),!!(x&1),x);
  assert.equal(a.possible.length,1);
  assert.equal(a.forecast({present:true}).value,true);
  assert.equal(a.requirement({present:true},'matched'),undefined);
  assert.equal(a.requirement({},'present'),true);
  const last=a.witness(testFor(7),false,'inconsistent');
  assert.equal(last.conflict,true);assert.equal(a.excluded.at(-1).proof.ref,'inconsistent');
  assert.equal(a.requirement({},'present'),undefined);
  a.reset();assert.equal(a.forecast({present:true}).value,undefined);
});
test('a discriminating intervention needs enough budget for the return and the subsequent choice',()=>{
  const a=new EffectScope(bits,{single:true});
  a.witness(testFor(0),false);a.witness(testFor(3),true);a.witness(testFor(4),false);
  const options=[1,2].map(x=>({facts:testFor(x)}));
  const probes=[{facts:testFor(4),cost:1},{facts:testFor(5),cost:2,restore:2}];
  assert.equal(a.advise({menus:[options],probes,remaining:5,reserve:2}).best,undefined);
  const info=a.advise({menus:[options],probes,remaining:6,reserve:2});
  assert.equal(info.best.probe,probes[1]);assert.equal(info.best.cost,4);
  assert.deepEqual(info.base.calls,[[0,1]]);
  a.witness(probes[1].facts,false,'trial');
  assert.deepEqual(a.advise({menus:[options],probes}).base.calls,[[1]]);
  assert.equal(a.requirement({},'matched'),true);
  assert.equal(a.requirement({},'matched',false),false);
});
test('agreement, disagreement, both, either and parity are separate possible conditions',()=>{
  for(const fn of [f=>f.matched,f=>!f.matched,f=>f.present&&f.matched,
    f=>f.present||f.matched,f=>f.present!==f.matched]){
    const a=new EffectScope(bits);
    for(let i=0;i<8;i++)a.witness(testFor(i),fn(testFor(i)));
    assert.equal(a.possible.length,1);
    for(let i=0;i<4;i++){
      const {present,matched}=testFor(i);
      assert.equal(a.forecast({present,matched}).value,fn({present,matched}));
    }
  }
  assert.throws(()=>new EffectScope(['a','a']));
  assert.throws(()=>testsAt(bits,{matched:'unknown'}));
});

import {valueOfTests} from '../../src/gsa/factors/decision-value.mjs';
import {consult} from '../../scripts/unified/scope-intervention.mjs';
import {mechanisms,response} from '../../src/gsa/factors/variation-programs.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
test('a pair can be useful even when no one experiment resolves any decision',()=>{
  const left={id:0,cost:1,restore:1},right={id:1,cost:1,restore:1};
  const problem={hypotheses:[0,1,2,3],targets:[[true,false]],probes:[left,right],
    observe:(h,q)=>h>>q.id&1,achieves:(h,t)=>(h===0||h===3)===t,reserve:1,remaining:5};
  const joint={follow:(a,b)=>a===right&&b===left};
  assert.equal(valueOfTests(problem).best,undefined);
  assert.equal(valueOfTests({...problem,joint,remaining:4}).best,undefined);
  const result=valueOfTests({...problem,joint});
  assert.equal(result.best.probe,right);assert.equal(result.best.next,left);
  assert.equal(result.best.cost,4);assert.equal(result.best.gain,2);
  const short=valueOfTests({...problem,joint:{...joint,limit:1}});
  assert.deepEqual(short.joint,{examined:1,truncated:true});assert.equal(short.best,undefined);
  const missing=valueOfTests({...problem,joint,observe:(h,q)=>q===left?undefined:problem.observe(h,q)});
  assert.equal(missing.best,undefined);
  assert.throws(()=>valueOfTests({...problem,joint:{}}));
});
test('all paired responses retain their ambiguity under an unobservable joint exception',()=>{
  for(const bits of Object.keys(mechanisms))for(let mask=0;mask<4;mask++){
    const examine=alter=>consult(t=>{
      const answer=!!response(bits,mask&1?t.otherFirst:t.first,mask&2?t.otherSecond:t.second);
      return answer!==(alter&&t.first!==t.otherFirst&&t.second!==t.otherSecond);
    },'paired');
    const original=examine(false);
    assert.deepEqual(examine(true),original);
    assert.equal(original.paid,4);assert.equal(original.remaining,1);
  }
});
test('paired scope changes the eligible predictions, never the untested control arms',()=>{
  const a=read(evidence+'U404a-conditions.json'),b=read(evidence+'U404b-conditions.json');
  assert.equal(a.source,b.source);
  assert.equal(a.signatures,b.signatures);assert.equal(a.bindings,b.bindings);
  for(const key of ['prior','first'])assert.deepEqual(a.summary[key],b.summary[key]);
  assert.equal(a.programs.length,207);assert.equal((b.calls-a.calls)*4,b.programs.length*(a.summary.active.attempts-a.summary.active.identified));
  assert.equal(b.summary.paired.correct,b.summary.paired.eligible);
  assert.equal(b.summary.outside.failed,b.summary.paired.correct);
  assert.ok(b.programs.every(t=>t.calls===b.ideas&&t.calls===t.correct));
});

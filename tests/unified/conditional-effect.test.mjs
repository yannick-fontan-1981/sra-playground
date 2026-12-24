import assert from 'node:assert/strict';
import test from 'node:test';
import { EffectInquiry,conditions,discriminateEffects,appliesToEffect } from '../../src/gsa/conditional-effect.mjs';
import { testGame } from '../../scripts/unified/conditional-effects.mjs';

function prompt(at,x,other={}){
  return {at,frame:'image/'+at,track:'s/a',law:['move',1,'origin'],claim:'indicator',coherence:'C11',
    schema:{path:['expect','C11','alone','key','change'],coherence:'C11',
      indicator:'réponseLiée',families:['cause'],when:{probe:'répéter'}},
    facts:{x},...other};
}
const response=(n,match)=>({match,proof:'return/'+n});
function observe(engine,n,x,value,other){
  const proposal=engine.propose(prompt(n,x,other));
  const change=engine.record(response(n,value));
  return {proposal,change};
}

test('a movement law, prior proof and real investigative relation are necessary',()=>{
  for(const payload of [{law:['move',2,'later']},{law:['move',1]},{claim:null},{schema:{}},{track:null}])
    assert.throws(()=>new EffectInquiry().propose(prompt(2,1,payload)));
  const study=new EffectInquiry();
  assert.equal(study.propose(prompt(2,1,{coherence:'C15'})).status,'inapplicable');
  study.record(response(2,false));
  assert.equal(observe(study,3,0,true).change.created,undefined);
  assert.throws(()=>study.propose(prompt(3,1)));
  assert.throws(()=>study.record(response(5,true)));
  study.propose(prompt(4,1));
  assert.throws(()=>study.propose(prompt(5,0)));
  assert.throws(()=>study.record(response(3,false)));
});

test('two rival explanations remain live until a distinguishing contrast arrives',()=>{
  const q=new EffectInquiry();
  observe(q,2,0,true,{facts:{x:0,y:0}});
  const b=observe(q,3,1,false,{facts:{x:1,y:1}});
  assert.equal(b.change.created.rules.length,2);
  const c=observe(q,4,1,false,{facts:{x:1,y:0}});
  assert.equal(c.proposal.status,'disagreement');
  assert.equal(c.change.created.rules.length,1);
  assert.equal(c.change.retired,b.change.created.id);
  const d=observe(q,5,0,true,{facts:{x:0,y:1}});
  assert.equal(d.proposal.expected,true);
  assert.equal(d.change.matched,true);
  const f=observe(q,6,0,false,{facts:{x:0,y:1}});
  assert.equal(f.change.matched,false);
  assert.equal(f.change.retired,c.change.created.id);
  assert.equal(observe(q,7,1,false).proposal.status,'absent');
});

test('composed conditions need counterexamples for both parts and true unknowns abstain',()=>{
  const trials=[[1,1,true],[1,0,false],[0,1,false],[0,0,false]].map(([x,y,value])=>({facts:{x,y},value}));
  assert.equal(conditions(trials,false).length,0);
  const [q]=conditions(trials);
  assert.equal(q.terms.length,2);
  for(const t of trials)assert.equal(appliesToEffect(q,t.facts),t.value);
  assert.equal(discriminateEffects([q],{x:1}).status,'missing');
  assert.equal(discriminateEffects([q],{x:0}).expected,false);
  assert.throws(()=>conditions([...trials,{facts:{x:0},value:null}]));
});

test('a new direction needs an independent test and can contradict the analogy alone',()=>{
  const q=new EffectInquiry(),other={law:['parallel',1,'prior']};
  observe(q,2,0,true);
  const lesson=observe(q,3,1,false);
  assert.equal(lesson.proposal.status,'absent');
  assert.equal(q.propose(prompt(4,0,other)).status,'absent');
  q.record(null);
  observe(q,5,0,true,{frame:'image/2'});
  assert.equal(q.propose(prompt(6,0,other)).status,'absent');
  q.record(null);
  observe(q,7,0,true);
  const transfer=observe(q,8,1,true,other);
  assert.equal(transfer.proposal.transfer,true);
  assert.equal(transfer.proposal.expected,false);
  assert.equal(transfer.change.matched,false);
  assert.equal(observe(q,9,1,true,other).proposal.status,'absent');
  assert.equal(observe(q,10,1,false).proposal.expected,false);
  const different={...other,law:['new',9,'foreign'],track:'s/other'};
  assert.equal(observe(q,11,0,true,different).proposal.status,'absent');
});

test('the experiment learner cannot see the comparator, a future row or a rotation control',()=>{
  const records=[0,1,0,1].map((v,i)=>({
    basis:{...prompt(i+2,v),counts:[9,2],previous:false,facts:[{x:v},{secret:1},{},{}]},
    return:response(i+2,v===0),
  }));
  function observed(options){
    const inquiry=new EffectInquiry(options);
    return {propose:p=>{
      assert.deepEqual(Object.keys(p.facts),['x']);
      for(const k of ['return','code','counts','previous','visual'])assert(!Object.hasOwn(p,k));
      return inquiry.propose(p);
    },record:m=>inquiry.record(m)};
  }
  const out=testGame({code:'sample',observations:records},[true,true,0],observed);
  assert.deepEqual(out.events.map(q=>q.expected),[undefined,undefined,true,false]);
  assert.equal(out.counts.formed,1);
});

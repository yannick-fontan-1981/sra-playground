import test from 'node:test';
import assert from 'node:assert/strict';
import {verify,totals} from '../../scripts/unified/accord-results.mjs';
const shape=(id,relation,expect)=>({id,relation,expect});
function episode({exploring=false,diversion=false}={}){
  const log={steps:[4,1,diversion?3:2].map(action=>({action,level:1})),won:1};
  const learned=[{law:'shared',ref:'first',from:'a',to:'b',agrees:true,op:[]}];
  const decisions=[{after:'first',modelReceipt:{accord:{learned}}}];
  for(const i of [1,2]){
    const last=i===2;
    const calculation={kind:'arrival',aligned:true,law:'shared',ref:'first',before:'b',want:'b',
      length:last?1:2,contacts:[],provisions:[],shifts:[],speculative:exploring,unresolved:exploring};
    const hypotheses=[shape('a','transformation','b')],observed=[{id:'a',actual:last?null:'b',matched:last?null:true}];
    if(last){
      hypotheses.push(shape('goal','entryWithAgreement',true));
      observed.push({id:'goal',actual:true,matched:true});
    }
    const steps=last?[diversion?3:2]:[1,2];
    decisions.push({after:'s'+i,modeling:{question:{relation:'transformation',calculation,steps,hypotheses}},
      modelReceipt:{observed,accord:last?{granted:['first']}:undefined}});
  }
  return [log,decisions];
}
test('an exploratory or abandoned route is not counted as a verified multi-step prediction',()=>{
  const read=opts=>totals([verify(...episode(opts))]);
  assert.equal(read().ahead,1);
  assert.equal(read({exploring:true}).verified,0);
  assert.equal(read({diversion:true}).ahead,0);
  assert.equal(read({diversion:true}).diverged,1);
});
test('a later result cannot serve as the basis for an earlier plan',()=>{
  const [log,decisions]=episode();
  decisions[1].modeling.question.calculation.ref='s2';
  assert.throws(()=>verify(log,decisions));
  const [row,other]=episode();
  other[2].modelReceipt.observed[1].matched=false;
  assert.throws(()=>verify(row,other));
});
test('a transported effect needs a preceding observation of the actual relation',()=>{
  const [log,decisions]=episode();
  const r=decisions[1].modeling.question.calculation;
  const step={after:2,method:'analogy',ref:'first',law:'shared',effect:['b'],role:'rewrite',related:['first']};
  r.contacts.push(step);
  assert(verify(log,decisions));
  step.related=['s1'];
  assert.throws(()=>verify(log,decisions));
  step.method='test';step.assumed=true;delete step.ref;delete step.related;
  assert.throws(()=>verify(log,decisions));
  step.effect=[];r.unresolved=true;r.speculative=true;
  assert(verify(log,decisions));
});

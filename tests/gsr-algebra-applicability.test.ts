import test from 'node:test';
import assert from 'node:assert/strict';
import { learnApplicability, applyApplicability, type Lesson, type Option } from '../src/sic/algebra/applicability.ts';

const limits={tests:2,candidates:100,penalty:4};
const option=(source:string,a:boolean,b:boolean,value:boolean):Option=>({
  source,facts:{a,b},values:{use:value,distractor:!value},
});
const lessons:Lesson[]=[true,false].map((outcome,i)=>({
  source:'case'+i,outcome,options:[
    option('one',true,false,outcome),
    option('two',true,true,!outcome),
    option('three',false,false,!outcome),
    option('four',false,true,outcome),
  ],
}));
// Distinguish the two useful inputs by an independent observation.
lessons.push({source:'other',outcome:false,options:[
  {source:'w',facts:{a:true,b:false},values:{use:false,distractor:false}},
]});

test('find both guard signs and the binding without assuming column order',()=>{
  for(const data of [lessons,[...lessons].reverse()]){
    const model=learnApplicability(data,limits);
    assert.equal(model.status,'complete');
    assert.equal(model.rules.length,1);
    assert.equal(model.rules[0]!.binding,'use');
    assert.deepEqual(model.rules[0]!.when,[['a',true],['b',false]]);
    assert.deepEqual(applyApplicability(model,lessons[1]!.options),{value:false,sources:['one']});
    assert.equal(applyApplicability(model,[{source:'x',facts:{a:true},values:{use:true}}]),undefined);
    assert.equal(applyApplicability(model,[{source:'x',facts:{b:false},values:{use:true}}]),undefined);
  }
});

test('all matching episodes and all tied rules must agree, including on unseen data',()=>{
  const model=learnApplicability(lessons,limits);
  const left=option('a',true,false,false), right=option('b',true,false,true);
  assert.equal(applyApplicability(model,[left,right]),undefined);
  assert.equal(applyApplicability(model,[left,{...right,values:{}}]),undefined);
  const ties=learnApplicability(lessons.slice(0,2),limits);
  assert.equal(ties.status,'complete');
  assert.ok(ties.rules.length>1);
  assert.equal(applyApplicability(ties,[left]),undefined);
  assert.equal(applyApplicability(ties,[...lessons[0]!.options.slice(0,3),
    option('four',false,true,false)]),undefined);
});

test('truncation discards provisional winners and duplicate sources cannot increase support',()=>{
  const model=learnApplicability(lessons,{...limits,candidates:17});
  assert.deepEqual(model,{status:'incomplete',reason:'budget',visited:17});
  assert.equal(applyApplicability(model,lessons[0]!.options),undefined);
  const a=lessons[0]!;
  assert.equal(learnApplicability([a,a],limits).status,'incomplete');
  assert.throws(()=>learnApplicability([a,{...a,outcome:false}],limits),/Conflicting source/);
  assert.equal(learnApplicability([a,...lessons],limits).rules?.[0]?.support.length,3);
});

test('a rule with insufficient gain stays silent and exceptions remain visible',()=>{
  const data=Array.from({length:4},(_,i)=>({
    source:String(i),outcome:i===3,options:[{source:'p',facts:{},values:{value:false}}],
  }));
  assert.equal(applyApplicability(learnApplicability(data,limits),data[0]!.options),undefined);
  const model=learnApplicability(data,{...limits,penalty:2});
  assert.equal(model.status,'complete');
  assert.deepEqual(model.rules[0]!.exceptions,['3']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {reasonToTest,answerToTest} from '../../src/gsa/knowledge/atlas/project-evidence.mjs';

const p={intent:'expose',conditions:[6],priority:[6],
  readout:[{index:6,sites:[4,5],from:false,to:true}],
  support:{required:3,available:2,to:10,premise:'one support per crossing'}};
const goal={missing:[10]},subject={i:6,from:false,sites:[5,4],receivers:[]};

test('A live shortage grounds an inquiry only if its destination and condition are still relevant',()=>{
  const result=reasonToTest(p,goal,[subject]);
  assert.deepEqual(result,[{kind:'shortfall',subject:6,target:10,gap:1,premise:p.support.premise}]);
  for(const patch of [{required:2},{available:4},{available:-1},{to:9},{required:NaN}])
    assert(!reasonToTest({...p,support:{...p.support,...patch}},goal,[subject]));
  for(const patch of [{intent:'complete'},{readout:[]},{priority:[3]},{conditions:[9]}])
    assert(!reasonToTest({...p,...patch},goal,[subject]));
  for(const patch of [{receivers:[9]},{sites:[4,6]},{from:true},{i:9}])
    assert(!reasonToTest(p,goal,[{...subject,...patch}]));
  assert(!reasonToTest(p,{missing:[]},[subject]));
});

test('A known sole exit supplies a distinct reason and expires when the exit opens',()=>{
  const exit={condition:6,through:7,access:false,role:1};
  const ask=(trap,link=7,to=10)=>reasonToTest({...p,support:null,
    phases:{gate:{target:to},inspect:[6],traps:[{...exit,...trap}]}},goal,[{...subject,receivers:[link]}]);
  assert.equal(ask({})[0].kind,'confined');
  assert(!ask({access:true}));
  assert(!ask({access:null}));
  assert(!ask({condition:5}));
  assert(!ask({},1));
  assert(!ask({},7,11));
});

test('Question timing, observed signal and actual disclosed relations are separate',()=>{
  const reply={aligned:true,changed:[6],newLinks:[{condition:1},{condition:6}]};
  const answer=(n,r)=>answerToTest({...p,horizon:n},r)[0];
  assert.deepEqual(answer(1,reply),{index:6,horizon:1,verdict:'confirmed',linked:1});
  assert.equal(answer(2,reply).verdict,'early');
  for(const [steps,expected]of [[2,'pending'],[1,'refuted']])
    assert.equal(answer(steps,{...reply,changed:[2]}).verdict,expected);
  for(const patch of [{scope:true},{status:'reference'},{aligned:false},{changed:undefined}])
    assert.equal(answer(1,{...reply,...patch}).verdict,'unmeasured');
  assert.equal(answer(1,{status:'credit'}).verdict,'unmeasured');
  assert(!answerToTest({intent:'complete'},reply));
});

test('A real model can be created both with and without the disclosure',async()=>{
  const {ModelAdvisor}=await import('../../src/gsa/factors/model-advisor.mjs');
  for(const groundInquiry of [true,false]){
    const a=new ModelAdvisor({explainProbe:true,groundInquiry});
    const o={available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4'],levels_completed:0};
    a.before({o,rows:Array.from({length:64},()=>Array(64).fill(0)),left:4});
    assert.equal(a.stats.offers,0);
    assert.equal(a.stats.observations,1);
  }
});

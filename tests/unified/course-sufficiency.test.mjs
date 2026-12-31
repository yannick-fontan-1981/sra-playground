import test from 'node:test';
import assert from 'node:assert/strict';
import {coverSequence,translateSequence,checkCourse,chooseCourse} from '../../src/gsa/factors/course-sufficiency.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {indexWorld} from '../../src/gsa/factors/processes.mjs';

function arithmetic(ops,goal,domains=[[1,-1]],role=()=>0){
  return {ops,domains,goal,start:{value:0,n:0},key:s=>s.value,read:role,
    apply:(s,d,law)=>({value:s.value+d*law,n:s.n+1})};
}
test('A single participant cannot change laws in the middle of the hypothetical sequence',()=>{
  const target=s=>s.n===2&&s.value===0;
  const a=coverSequence(arithmetic([1,1],target));
  assert.deepEqual([a.status,a.split,a.meter.transitions,a.missed],['miss',1,4,2]);
  const independent=coverSequence(arithmetic([1,1],target,[[1,-1],[1,-1]],s=>s.n));
  assert.deepEqual([independent.status,independent.won,independent.missed],['conditional',2,2]);
  const b=coverSequence(arithmetic([1,-1],target));
  assert.deepEqual([b.status,b.first,b.last,b.won],['common',2,2,2]);
});
test('Do not materialise unrelated products, silently prune inconvenient laws or cross a credit',()=>{
  const many=Array.from({length:100},()=>[1,-1]);
  const puzzle=arithmetic([0,0,1,1],s=>s.value===1,many);
  const all=coverSequence(puzzle);
  assert.equal(all.status,'conditional');
  assert.equal(all.meter.joined,2);
  assert.equal(all.meter.transitions,7);
  assert.equal(all.first,3);
  assert.equal(all.meter.branches,2);
  assert.equal(coverSequence(puzzle,{branches:1}).status,'limited');
  const small=coverSequence(puzzle,{transitions:5});
  assert.equal(small.status,'limited');
  assert.equal(small.meter.transitions,4);
  assert.equal(coverSequence(puzzle,{commands:2}).status,'limited');
  assert.throws(()=>coverSequence(puzzle,{commands:257}));
});
test('Translation of a future selection needs a unique observed identity for every participant',()=>{
  const a={agents:[0,1],centers:[[8,8],[11,9]],ops:[4,-2,2],turn:0};
  const m={state:{agents:[1,0],turn:1},g:{cells:a.centers.map(source=>({source}))}};
  assert.deepEqual(translateSequence(a,m),[4,-1,2]);
  assert.equal(translateSequence({...a,turn:1},m),undefined);
  assert.equal(translateSequence({...a,agents:[1,1]},m),undefined);
  assert.equal(translateSequence({...a,ops:[0]},m),undefined);
  assert.equal(translateSequence({...a,ops:[-3]},m),undefined);
  assert.equal(translateSequence({...a,centers:[[7,8],[11,9]]},m),undefined);
});
function situation(){
  const count=7;
  const g=indexWorld({base:{turn:0,agents:[2],crates:[],threats:[],mirrors:[],bridges:[]},
    w:count,h:1,tones:[1],count,sites:[5],water:Array(count).fill(0),wall:Array(count).fill(0),
    conditions:[],gates:[],reflectors:[],step:[0,0,0,-1,1].map((d,i)=>
      Array.from({length:count},(_,j)=>i<3||j+d<0||j+d>=count?-1:j+d))});
  const model={g,state:g.base,live:[[{},{from:[1,0],to:[2,0],translation:true}]]};
  return {ordinary:{command:{d:3},proof:{phase:'approach'}},
    candidate:{command:{d:4},proof:{project:{intent:'complete'},trajectory:{ops:[4,4,4]}}},
    menu:[1,2,3,4],remaining:8,path:[3,4,4,4,4],model,allowance:128};
}
test('An inquiry can wait when all law choices admit a shorter completion',()=>{
  const x=situation();
  const r=chooseCourse(x,'certified');
  assert.equal(r.status,'shorter');
  assert.equal(r.prefer,true);
  assert.equal(r.cost,16);
  assert.equal(chooseCourse(x,'stronger').prefer,false);
  assert.equal(chooseCourse(x,'observe').prefer,false);
  assert.equal(chooseCourse({...x,path:[3,3]},'stronger').prefer,true);
  assert.equal(chooseCourse({...x,allowance:2},'certified').prefer,false);
  assert.equal(chooseCourse({...x,remaining:1},'certified').prefer,false);
  assert.equal(checkCourse(x.model,[5],x.menu,3).status,'outside');
  assert.equal(checkCourse(x.model,[4,4,4],x.menu,2).status,'overlong');
});

test('All certified plans and the separate declared-purpose control replay from the same opening',()=>{
  const data=read('docs/unified/evidence/U632a-courses.json.gz');
  const prior=read('docs/unified/evidence/U629a-pair.json.gz');
  assert.equal(data.checked,5702);
  assert.equal(data.identities.length,10);
  for(const before of prior.records){
    const check=data.identities.find(t=>t.code===before.code);
    assert.equal(check.hash,before.solo.hash);
    const row=data.records.find(t=>t.code===before.code);
    assert.equal(before.vacant.hash,row.observe.hash);
    assert.equal(row.certified.hash,row.observe.hash);
    for(const arm of [row.observe,row.certified,row.declared]){
      assert.equal(arm.won,before.vacant.won);
      assert.equal(arm.proof.hash,arm.hash);
    }
  }
  const trials=data.records.flatMap(x=>x.certified.conflicts.map(t=>t.comparison));
  assert.equal(trials.length,12);
  assert.equal(trials.filter(c=>c.alternative.status==='miss').length,11);
  assert.equal(trials.filter(c=>c.alternative.status==='limited').length,1);
  assert.equal(trials.filter(c=>c.incumbent.status==='common').length,5);
  assert.equal(trials.filter(c=>c.inquiry).length,6);
  const {declared,observe,certified}=data.total;
  assert.equal(certified.projections,1505);
  assert.equal(declared.offered,4);
  assert.equal(declared.steps-observe.steps,-5);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {induceCases,infer,describe,apply} from '../../src/gsa/factors/cases.mjs';
import {Experiments} from '../../src/gsa/factors/case-evidence.mjs';
import {prefer,checkJudges} from '../../src/gsa/factors/case-judgment.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {verifySeries} from '../../scripts/unified/teach-cases.mjs';

const row=(s,label)=>({fields:{items:[...s]},label});
const words=(symbols,n)=>{
  const list=[''];
  for(const s of list)if(s.length<n)for(const letter of symbols)list.push(s+letter);
  return list.slice(1);
};
test('a linear order, a diversity count and a bag describe different relations',()=>{
  const x=describe([2,3,3,2]);
  assert.equal(x.distinct,2);assert.equal(x.size,4);assert.equal(x.groups,3);
  assert(x.reflection&&x.adjacent.has(3));
  const related=s=>s[0]===s.at(-1);
  const cases=words('ab',4).map(s=>row(s,related(s)));
  const p=induceCases(cases);
  assert.equal(infer(p,row('xyzx').fields).label,true);
  assert.equal(infer(p,row('xyzy').fields).label,false);
  assert.equal(infer(p,{}),undefined);
  assert.equal(induceCases(cases,{bags:['items']}),undefined);
  assert.equal(induceCases([...cases,row('a',false)]),undefined);
});
test('a conjunction excluded from the input vocabulary is constructed from examples',()=>{
  const actual=s=>s.startsWith('a')&&s.length===3;
  const cases=words('abc',3).map(s=>row(s,actual(s)));
  const model=induceCases(cases);
  assert(model.solutions[0].join);
  assert(!induceCases(cases,{noJoin:true}));
  for(const s of ['acc','bzx','ab','axx']){
    const f=row(s).fields;
    const q=infer(model,f);
    assert.equal(q.label,actual(s));
    assert.equal(apply(JSON.parse(JSON.stringify(q.program)),f),q.label);
  }
});
test('equivalent observed partitions can disagree about an unseen case',()=>{
  const examples=[row('a',0),row('b',1),row('aa',0),row('bb',1)];
  const x=infer(induceCases(examples),row('ab').fields);
  assert(x.rival&&x.rival.label!==x.label);
  assert(x.dissent>0&&x.ties>1);
});
test('the same quantity test can compare fields in a neighborhood or an action log',()=>{
  for(const field of ['history','occupants']){
    const example=(x,y)=>({fields:{[field]:x,expected:y},label:x.length===y.length});
    const cases=[example([],[]),example([3],[2]),example([1,2],[9]),example([],[2]),
      example([2,2],[3,6]),example([1],[]),example([2,3],[4,5]),example([6],[7,8])];
    const model=induceCases(cases);
    assert.equal(infer(model,example([0,0,3],[5,6,7]).fields).label,true);
    assert.equal(infer(model,example([0,0,3],[5,6]).fields).label,false);
  }
});
test('a prediction from copies of one action cannot count them as distinct experiments',()=>{
  const e=new Experiments();
  e.memory.set('pointEffect',Array.from({length:16},(_,i)=>({...row(i%2?'a':'b',i%2===0),ref:i})));
  assert.deepEqual(e.fit('pointEffect'),[]);
  e.memory.set('ahead',[row('a',true),row('b',false),row('aa',true),row('bb',false)]);
  assert(e.fit('ahead').length);
  e.history.push({d:1});e.boundary();
  assert.equal(e.history.length,0);
  assert(e.fit('ahead').length);
});
test('a single favorable source cannot authorize a change of forecast',()=>{
  const leaf=belief=>({belief,yes:4,no:3});
  const judges=checkJudges({chosen:leaf(.9),competing:leaf(.3)});
  const x={answer:{label:true,program:{tests:[]},refs:[1,2,3,4]},prior:.1};
  assert.equal(prefer(judges,x).least,.3);
  assert.equal(prefer(judges,{...x,prior:.6}),undefined);
  assert.throws(()=>checkJudges({chosen:leaf(.9)}));
  assert.throws(()=>checkJudges({...judges,trajectories:[]}));
});
test('an intervention cannot cite a later event even with a recomputed checksum',()=>{
  const examples=[row('ab',true),row('ba',true),row('aa',false),row('bb',false)];
  const model=induceCases(examples);
  const observations=examples.concat(row('cc',false)).map(({fields,label},i)=>({fields,i,j:i,
    sample:['a','b'].map(name=>({name,label,prior:.5,...i===4&&{answer:{...infer(model,fields),refs:[0,1,2,3]}}}))}));
  const check=()=>verifySeries({rows:observations,proof:digest(observations)});
  check();
  observations[4].sample[0].answer.refs[3]=4;
  assert.throws(check);
});

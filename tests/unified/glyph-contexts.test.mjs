import assert from 'node:assert/strict';
import test from 'node:test';
import {ContextReadings,assignment,readings} from '../../src/gsa/factors/glyph-contexts.mjs';

const signal=(src,changes,term='unit')=>({terms:new Map([[src,[term]]]),
  delta:new Map(changes.map((v,i)=>[i,v]))});
const batch=(start,...rows)=>({start,rows});
const solve=(contexts,options)=>readings([7,8],[0,1],contexts,options);

test('a translation can change and revert without changing the measured law',()=>{
  const red=signal(7,[2,0]),blue=signal(7,[0,2]);
  const solution=solve([batch(1,red),batch(5,blue),batch(8,blue),batch(12,red)]);
  assert(solution.decided&&solution.split);
  assert.equal(solution.cost,2);
  const [row]=solution.answers;
  assert.deepEqual(row.path.map(t=>t.start),[1,5,12]);
  assert.deepEqual([1,4,5,11,12].map(j=>new Map(assignment(row,j)).get(7)),[0,0,1,1,0]);
  assert.equal(row.basis.query(['unit']).value,2);
});
test('an altered magnitude or a contradiction within a context is not evidence of reassignment',()=>{
  const a=signal(7,[2,0]),b=signal(7,[0,5]);
  const result=solve([batch(1,a),batch(2,b)]);
  assert(!result.decided&&!result.answers.length);
  const incompatible=solve([batch(1,a,signal(7,[0,2]))]);
  assert(!incompatible.decided&&!incompatible.answers.length);
  assert.equal(solve([batch(2,a),batch(1,a)]),undefined);
});
test('a missing plan can request a rival but never erase a stationary explanation',()=>{
  const history=new ContextReadings([7,8],[0,1]);
  const both={terms:new Map([[7,['a']],[8,['b']]]),delta:new Map([[0,3],[1,3]])};
  history.consider([signal(7,[3,0],'a')],{turn:1});
  history.boundary();
  assert.equal(history.consider([both],{turn:3}),undefined);
  const question=history.question();
  assert.equal(question.result.answers.length,2);
  assert.equal(question.result.cost,0);
  assert(!question.result.decided&&!history.active);
  const actual=history.consider([signal(7,[0,3],'a')],{turn:4});
  assert(actual.matched&&actual.changed);
  assert.equal(new Map(actual.links).get(7),1);
  const repeated=history.consider([signal(7,[0,3],'a')],{turn:5});
  assert(!repeated.changed&&!repeated.links);
  assert.deepEqual(repeated.maintained,actual.links);
});
test('partial history search cannot settle a dictionary by order of enumeration',()=>{
  const contexts=[batch(1,signal(7,[2,0])),batch(3,signal(7,[0,2]))];
  for(const budget of [{nodes:1},{epochs:1}]){
    const result=solve(contexts,budget);
    assert(result.truncated);
    assert(!result.decided&&!result.answers.length);
  }
});
test('a later observation can disambiguate the present and leave the past unresolved',()=>{
  const r=readings([7,8,9],[0,1,2],[batch(1,signal(7,[2,0,0])),batch(3,
    signal(7,[0,2,0]),signal(9,[0,0,2]))]);
  assert(r.decided);
  assert.equal(r.answers.length,2);
  assert.deepEqual(r.answers[0].links,r.answers[1].links);
  assert.notDeepEqual(assignment(r.answers[0],1),assignment(r.answers[1],1));
});

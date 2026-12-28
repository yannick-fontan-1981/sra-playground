import {test} from 'node:test';
import assert from 'node:assert/strict';
import {signature,status,bind,initialExperiment,summarize,overlaps,dimensions} from '../../scripts/unified/codex-review.mjs';
import {interaction,factorial,crosses} from '../../scripts/unified/codex-crosses.mjs';

test('only compare response shapes up to positive unit, offset and proposal order',()=>{
  const a=[[1,2,4],[0,1,2]],b=[[2,4,6],[4,6,10]];
  assert.equal(signature(a),signature(b));
  assert.notEqual(signature(a,false),signature(b,false));
  assert.notEqual(signature(a),signature([a[0],[0,1,3]]));
  assert.notEqual(signature(a),signature([a[0],[[0,1,2]]]));
  assert.notEqual(signature(a),signature(a.map(t=>t.map(x=>-x))));
  assert.equal(signature([[0],[0,0]]),signature([[4,4],[4]]));
  assert.throws(()=>signature([[1],[null]]));
});

test('missing comparison, ambiguity and absence of a contrast are not refutations',()=>{
  assert.equal(status(undefined,null),'no-pair');
  assert.equal(status([[1],null],null),'unreadable');
  assert.equal(status([[1],[1]],null),'same');
  assert.equal(status([[1],[2]],true),'separated');
  assert.throws(()=>status([[1],[2]],null));
  assert.throws(()=>status([[1],[1]],true));
});
test('bind each review to one observed function in the right test, keeping unreviewed pairs open',()=>{
  const pairs=[{id:'W010'},{id:'W011'}];
  const reviews={W010:{M:{entry:'source#interpret',axes:['scale']},P:{entry:'source#plan',axes:['inversion']}}};
  const m={name:'W010 M · grows',methods:['source#interpret@9']};
  const p={name:'W010 P · regresses',methods:['source#plan@11']};
  const rows=bind(pairs,reviews,[m,p]);
  assert.equal(rows[0].paths.M.call,m.methods[0]);
  assert.deepEqual(rows[1].paths,{});
  assert.throws(()=>bind(pairs,reviews,[m,p,m]),/Duplicate/);
  assert.throws(()=>bind(pairs,reviews,[p]),/Unexercised/);
  assert.throws(()=>bind(pairs,reviews,[m,{...p,methods:m.methods}]),/Missing/);
  assert.throws(()=>bind(pairs,reviews,[m,{...p,methods:[...p.methods,'source#plan@25']}]),/ambiguous/);
  assert.throws(()=>bind(pairs,{},[m,p]),/Unclassified/);
});
test('contrast grammar is frozen, pending and overlapping cases remain explicit',()=>{
  const rows=[...initialExperiment().values()].map(symbolic=>({initial:true,symbolic,paths:{}}));
  rows.push({initial:false,paths:{}});
  const report=Object.values(summarize(rows,[])),sum=k=>report.reduce((a,t)=>a+t[k],0);
  assert.equal(report.length,14);assert.equal(sum('separated'),2051);
  assert.equal(sum('noPair'),635);assert.equal(sum('same'),212);
  assert(report.every(t=>t.beyondInitial===1&&t.unindexed===208&&t.blindContribution===null));
  assert.equal(report[8].challenge.pairsTested,50);
  assert.equal(report[8].challenge.pairsRefuted,41);
  const joint=overlaps(rows);
  assert.equal(joint.length,dimensions.length*(dimensions.length-1)/2);
  assert.equal(joint.find(r=>r.a==='abstraction'&&r.b==='transposition').sameShape,201);
});
test('crossed contrasts are signed and refuse absent measurements or false positives',()=>{
  assert.equal(interaction([2,3,2,6]),3);
  assert.equal(interaction([1,2,2,1]),-2);
  assert.equal(interaction([1,2,2,3]),0);
  assert.throws(()=>factorial({run:()=>undefined}),/unobserved/);
  assert.throws(()=>factorial({run:(a,b)=>a&&b}),/control/);
  const experiments=crosses();
  assert(experiments.filter(t=>t.kind==='fixture').length>=6);
  assert.equal(experiments.find(t=>t.kind==='admitted-game').interaction,3);
});

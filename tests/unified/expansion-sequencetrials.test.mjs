import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {conclusion} from '../../src/gsa/factors/phrases.mjs';
import {commonContinuation} from '../../src/gsa/factors/series-study.mjs';
import {wrapped,reserveSeam,edgeLaws,endpoints,strands,compareStrands,differences,reconstruct,
  agreement,newDeparture,clocks,nextChange} from '../../src/gsa/factors/clock-trials.mjs';
import {placements,suffixChecks,front,contourGrowth,axes,recombine,balances,redistribute,
  images,preimages,collision,returned} from '../../src/gsa/factors/sequence-trials.mjs';

const gap=[1,2,undefined,4,5];
const step=word=>word.length===2?[3,7]:[word.at(-1)+1];
const xs=['000100000','001110000','011111000',undefined],options=['111111100','111111001'];
const bits=s=>s?.split('').map(Number);
test('W152 M · preserve both admissible options and the time of the later samples',()=>{
  const r=placements(gap,[3,6,7],2,step);
  assert.deepEqual(r.map(t=>t.i),[0,2]);assert.deepEqual(r[1].word,[1,2,7,4,5]);
  assert.equal(gap[2],undefined);
});
test('W152 P · a valid local answer can contradict an observation after the gap',()=>{
  const r=suffixChecks(placements(gap,[3,6,7],2,step),2,step);
  assert.equal(r[1].failure,3);assert(r[0].accepted);
});
test('W153 M · a simultaneous growth front has several new positions and an invariant core',()=>{
  assert.deepEqual(front(bits(xs[0]),bits(xs[1]),9),{core:1,lost:[],added:[2,4],outside:[]});
  assert.deepEqual(front([0,1,0,0],[0,1,1,0],2).outside,[2]);
});
test('W153 P · equal size cannot rescue a moved addition or a damaged interior',()=>{
  const c=contourGrowth(xs.map(bits),options.map(bits).concat([bits('111011110')]),3,9);
  assert.deepEqual(c.allowed,[0]);assert.equal(c.size,2);assert.deepEqual(c.trials[1].change.outside,[8]);
  assert.equal(c.trials[2].change.lost.length,1);
});
test('W154 M · a signed jump and an apparent reversal encode a fixed cyclic step',()=>{
  const h=wrapped([1,3,5,0,2],[6,7,8]);
  assert.deepEqual(h.map(t=>[t.step,t.period,t.read(5)]),[[2,7,4]]);
});
test('W154 P · fit before observing the crossing, then reserve the crossing to eliminate aliases',()=>{
  const h=reserveSeam([1,3,5,0,2],[6,7,8]);
  assert.equal(h.k,3);assert.equal(h.forecasts.length,3);
  assert.deepEqual(h.forecasts.filter(t=>t.hit).map(t=>t.period),[7]);
});
test('W155 M · phase pairs and marginal observations retain different supports',()=>{
  const s=axes([1,0,1,0,1],[4,5,6,4,5]);
  assert.equal(s.rows.length,5);assert.equal(s.first.length*s.second.length,6);
});
test('W155 P · hold out a novel joint observation, keep a never seen component separate',()=>{
  const r=recombine(axes([1,0,1,0,1],[4,5,6,4,5]),[[0,6],[1,6],[0,7]]);
  assert.deepEqual(r.map(t=>t.novel),[true,false,false]);
  assert(!r[2].represented);assert(r[1].shared);
});
test('W156 M · retain the incoming direction when two equal positions predict different continuations',()=>{
  const a=edgeLaws(1,5,3,1),b=edgeLaws(1,5,3,-1);
  assert.equal(a[0].read(0),b[0].read(0));assert.notEqual(a[0].read(1),b[0].read(1));
  assert.deepEqual(a.map(t=>t.read(3)),[4,5,1]);
});
test('W156 P · contrast reflection, saturation and wrap at two distinct encounters',()=>{
  const t=endpoints(edgeLaws(1,5,3,1),9);
  assert.deepEqual(t.map(v=>[v.t,v.direction]),[[2,1],[6,-1]]);
  assert.deepEqual(t[1].forecasts.map(v=>v[1]),[2,5,5]);
});
const multiplex=[1,20,4,18,7,16,10,undefined];
test('W157 M · the interleaved processes have distinct local velocities',()=>{
  const t=strands(multiplex,2);assert.deepEqual(t.rates,[3,-2]);assert.equal(t.read(7),14);
  assert(!strands(multiplex.with(2,5),2));
});
test('W157 P · the first separating rank already contradicts uniform evolution',()=>{
  assert.deepEqual(compareStrands(multiplex,strands(multiplex,2)),{i:2,local:4,global:39,observed:4});
});
test('W158 M · take the first and second differences on the measured orbit',()=>{
  const t=differences([0,1,3,1,0],5);
  assert.deepEqual(t.first,[1,2,3,4]);assert.deepEqual(t.second,[1,1,1]);
});
test('W158 P · a middle sample can be unique even with no visible triple, or leave several rates open',()=>{
  const t=reconstruct([0,1,undefined,1,0],5,2);
  assert.deepEqual(t,[{a:1,v:1,start:0,value:3}]);
  assert.deepEqual(reconstruct([0,1,undefined,0,4],6,2).map(t=>t.value),[3,5,1]);
});
test('W159 M · agreement on accessible times is indexed by the initial state',()=>{
  const t=agreement(edgeLaws(0,5,1,1),[0,1,2,3,4,5]);
  assert.deepEqual(t.map(v=>v.unique),[true,true,true,true,true,false]);
});
test('W159 P · changing only the initial condition separates laws that currently agree',()=>{
  const models=edgeLaws(0,5,1,1);
  assert.equal(newDeparture(models,[1],[1,2,3]),undefined);
  assert.deepEqual(newDeparture(models,[1,5],[1,2,3]),{start:5,t:1,values:[4,5,0]});
  assert.equal(commonContinuation({offers:[{allowed:[0]},{allowed:[1]}]}),undefined);
});
const clock=['a','b','b','c','c','a','a'];
test('W160 M · infer a shifted hold without resetting its phase at the first visible symbol',()=>{
  assert.deepEqual(clocks(clock).map(t=>[t.width,t.phase]),[[2,1]]);
  assert.deepEqual(clocks(['a','a','b','b','c','c']).map(t=>[t.width,t.phase]),[[2,0]]);
});
test('W160 P · test the first expected change after a stationary stretch',()=>{
  assert.deepEqual(nextChange(clocks(clock),3),[{width:2,phase:1,expected:5,held:'c',next:'a'}]);
  assert.equal(nextChange(clocks(clock),6)[0].expected,7);
});
const stocks=[[12,0,0],[9,1,2],undefined,[3,3,6]];
test('W161 M · preservation of the total does not imply a uniform two-way rate',()=>{
  const h=balances(stocks);assert.deepEqual(h.rate,[-3,1,2]);
  assert(!balances(stocks.with(3,[3,4,5])));
});
test('W161 P · at equal totals distinguish insufficient funds, a saturated sink and a feasible flow',()=>{
  const h=balances(stocks),cap=[12,4,8];
  assert.deepEqual(redistribute(h,[2,4,6],cap).debit,[0]);
  assert.deepEqual(redistribute(h,[4,1,7],cap).full,[2]);
  assert.deepEqual(redistribute(h,[6,2,4],cap).wanted,[3,3,6]);
  assert(redistribute(h,[6,2,4],cap).allowed);
});
const positions=[0,1,3,0,2,4,0,undefined,4];
test('W162 M · record competing transitions at a shared predecessor, keeping sample addresses intact',()=>{
  const h=images(positions,[0,1,2,3,4]);assert.deepEqual(h.next(0),[1,2]);assert.deepEqual(h.next(1),[3]);
  assert(!h.edges.get(0).has(4));
});
test('W162 P · intersect forward candidates and preimages without sliding the suffix',()=>{
  const r=preimages(positions,7,images(positions,[0,1,2,3,4]));
  assert.deepEqual(r.forward,[1,2]);assert.deepEqual(r.possible,[2]);assert(!r.back.includes(1));
});
test('W163 M · a common contact site permits persistent identities, exchange or fusion',()=>{
  const h=collision([0,4],[1,3],2,8,1);
  assert.deepEqual(h.map(t=>t.points),[[3,1],[1,3],[1,3],[2]]);
  assert.deepEqual(collision([0,4],[1,3],3,8,1),[]);
});
test('W163 P · an unlabelled return and a labelled return carry different evidence',()=>{
  const h=collision([0,4],[1,3],2,8,1);
  const r=returned(h,[3,1]);assert.equal(r.unlabelled.length,3);assert.deepEqual(r.labelled,['pass']);
  assert.deepEqual(returned(h,[1,3]).labelled,['reverse','exchange']);
});
test('a multi-site growth front selects an offered patch only when the stricter reader abstains',()=>{
  const patch=s=>s&&({patch:{a:s.length,b:1,tokens:bits(s)},mass:bits(s).filter(Boolean).length,colors:[1]});
  const g=xs.map(patch),offered=options.map(patch);
  const setup=configuration('factoredsequencetrials');
  const base=configuration('factoredsequencetrialswithoutsequencetrials');
  assert.deepEqual(base,configuration('factoredscopedprograms'));
  assert.equal(conclusion(g,offered,base),undefined);
  const answer=conclusion(g,offered,setup);
  assert.equal(answer.index,0);assert(answer.extended);
  assert.equal(conclusion(g,offered.slice().reverse(),setup).index,1);
  assert(!conclusion(g,[offered[0],offered[0]],setup));
});

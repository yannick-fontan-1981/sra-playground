import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionBy,separation,weightedSeparation} from '../../src/gsa/factors/opportunity.mjs';
import {division} from '../../src/gsa/factors/response-domains.mjs';
import {partition} from '../../src/gsa/factors/glyph-experiments.mjs';

test('only distinct observable replies count and an incomplete comparison cannot win',()=>{
  const rows=[{secret:1,seen:null},{secret:2,seen:null},{secret:3,seen:0},{secret:4,seen:false}];
  const report=partitionBy(rows,r=>r.seen,{members:true});
  assert.deepEqual(report.buckets.get(null),rows.slice(0,2));
  assert.equal(report.groups,3);
  assert.equal(report.worst,2);
  assert.equal(report.pairs,6);
  assert.equal(report.separated,5);
  assert.equal(report.gain,2.5);
  assert.equal(partitionBy(rows,r=>r.seen,{ceiling:1}),undefined);
  assert.equal(partitionBy([]).separation,0);
  assert.equal(weightedSeparation([0,0],0),0);
});
test('uniform, repeated and weighted hypotheses agree with independent pairwise comparisons',()=>{
  let checks=0;
  for(let n=1;n<=7;n++)for(let v=0;v<3**n;v++){
    const tokens=Array.from({length:n},(_,i)=>Math.floor(v/3**i)%3);
    const q=partitionBy(tokens);
    const w=division(tokens,x=>x);
    const r=partition(tokens.map((observation,id)=>({id,observation})));
    const diff=tokens.reduce((n,t)=>n+tokens.filter(u=>u!==t).length,0);
    const estimates=tokens.map((_,i)=>1+i%3);
    const mass=estimates.reduce((a,b)=>a+b);
    let expected=0;
    for(const [i,t]of tokens.entries())for(const [j,u]of tokens.entries())if(t!==u)expected+=estimates[i]*estimates[j];
    const weights=[0,1,2].map(k=>tokens.reduce((s,t,i)=>t===k?s+estimates[i]:s,0));
    assert.equal(q.separated,diff/2);
    assert.deepEqual(r,{groups:q.groups,pairs:q.pairs,separated:q.separated,worst:q.worst});
    assert.equal(q.worst,w.worst);
    assert.equal(q.gain,w.gain);
    assert(Math.abs(q.separation-diff/(n*n))<1e-12);
    assert(Math.abs(separation(tokens)-q.separation)<1e-12);
    assert(Math.abs(weightedSeparation(weights,mass)-expected/(mass*mass))<1e-12);
    checks++;
  }
  assert.equal(checks,3279);
});

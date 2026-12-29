import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {systems,trial} from '../../src/gsa/factors/variations/compound.mjs';
import {signature} from '../../scripts/unified/variation-screen.mjs';
import {study,forecast} from '../../scripts/unified/variation-experiments.mjs';
import {library} from '../../src/gsa/factors/variations/analogy.mjs';

const report=study();
const entries=Object.values(systems).flatMap(t=>Object.entries(t));
const byName=new Map(entries);
const readings=(name,n)=>[0,1,2,3].map(i=>trial(byName.get(name),i,n).actual);
test('Separate the empirical effects of the experiments from the selected logical handoffs',()=>{
  const expected=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U297a-experiments.json.gz')));
  assert.equal(signature(report),signature(expected));
  assert.equal(report.rows.length,byName.size);
  assert.equal(report.rows.length,100);
  assert.deepEqual(report.totals.byType,{conditional:71,variable:8,invariant:4,same:12,reversal:5});
  assert.equal(report.totals.scaled,47);
  assert.equal(report.totals.interactions,588);
  assert.equal(report.counts.correct,1450);
  assert.equal(report.counts.baseline,1617);
  assert.equal(report.counts.covered,2203);
  assert.equal(report.counts.novel,875);
  assert.equal(report.counts.novelCorrect,102);
});
test('An unread fourth response is inaccessible to both the similarity ranker and the controls',()=>{
  const v=[-3,null,0,9];
  Object.defineProperty(v,1,{get(){throw Error('The unknown reading was inspected')}});
  const r=forecast(library(4),v,1,new Set(['Q01','Q12']));
  assert.equal(r.additive,6);
  assert.equal(r.simple,6);
  const omitAll=new Set(Array.from({length:14},(_,j)=>'Q'+String(j+1).padStart(2,'0')));
  assert.deepEqual(forecast(library(4),v,1,omitAll),{simple:6,additive:6,ranked:6,possible:[]});
});
test('Independent measurements at scale n retain their geometric and resource units',()=>{
  for(let n=2;n<=8;n++){
    assert.deepEqual(readings('movingAddress',n),[0,0,2*n,0]);
    assert.deepEqual(readings('worldDirection',n),[0,0,0,2*n]);
    assert.deepEqual(readings('quantizedArrival',n),[1,0,0,0]);
    assert.deepEqual(readings('freeOrKnown',n),[1,1,n+1,1]);
    assert.deepEqual(readings('boundaryBilling',n),[1,0,1,1]);
    assert.deepEqual(readings('restoredLiability',n),[n,n,n,n-1]);
    assert.deepEqual(readings('originOfCredit',n),[n,0,0,n]);
    assert.deepEqual(readings('sampleGap',n),[0,0,0,1]);
    assert.deepEqual(readings('meansFailure',n),[1,1,0,1]);
    assert.deepEqual(readings('sharedEntrance',n),[2,0,3,1]);
    assert.deepEqual(readings('rateComponents',n),[2*n,n,4*n,2*n]);
    assert.deepEqual(readings('nonLocalNeighbor',n),[1,0,0,1]);
    assert.deepEqual(readings('coupledRepair',n),[0,0,0,n]);
    assert.deepEqual(readings('restoredExpiry',n),[n,n,0,0]);
    assert.deepEqual(readings('alignedHeight',n),[1,1,0,1]);
  }
});
test('Unknown, invalid and absent information remain distinct from zero',()=>{
  assert.equal(trial(systems.frame.movingAddress,0).actual,0);
  assert.equal(trial(systems.frame.movingAddress,0,3,{unread:true}),undefined);
  assert.equal(trial(systems.frame.movingAddress,0,3,{clamp:null}),undefined);
  assert.throws(()=>trial(systems.frame.movingAddress,4),/Invalid/);
  assert.throws(()=>trial(systems.frame.movingAddress,1,1),/Invalid/);
});
for(const row of report.rows)test(row.id+' · '+row.system+' has four separate actions and true masking',()=>{
  const q=byName.get(row.system);
  assert.equal(row.results.length,7);
  assert.equal(new Set(row.a).size,2);
  assert.equal(new Set(row.b).size,2);
  assert(row.via&&row.quantity&&q);
  for(const t of row.results){
    const [x,y,u,v]=t.rows.map(r=>r.actual);
    assert.equal(t.interaction,x-y-u+v);
    assert.deepEqual(t.fixed,[x,x,u,u]);
    for(let i=0;i<4;i++){
      const c=t.rows[i],base=t.rows[i&2];
      assert.deepEqual(c,trial(q,i,t.n));
      assert.equal(t.forecasts[i].actual,c.actual);
      if(c.actual!==base.actual)assert.notDeepEqual(c.message,base.message);
      assert.equal(trial(q,i,t.n,{clamp:base.message}).actual,base.actual);
    }
    assert.notDeepEqual([t.rows[0].message,t.rows[2].message],[t.rows[1].message,t.rows[3].message]);
    assert.equal(new Set([x,y,u,v]).size>=2,true);
  }
});

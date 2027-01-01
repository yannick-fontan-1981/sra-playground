import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readData,report,pairs,inspect,canonicalBase} from '../../scripts/unified/redistribution-results.mjs';
import {audit} from '../../scripts/unified/redistribution-study.mjs';
const data=readData(),r=report(data),ps=pairs(data);
const get=id=>ps.find(v=>v.id===id);
const routes=v=>v.map(t=>t.log.filter(k=>k.command).map(k=>k.op));

test('all successes and failures are accounted for under both presentations',()=>{
  assert.deepEqual([data.sha,r.bases,r.total,r.solvable,r.feasible,r.compatible,r.infeasible],
    ['3095a8c1dddf19690eea002c785add0640cc12a4',72,504,257,256,256,3]);
  for(const batch of Object.values(data.runs))
    for(const [i,q]of data.groups.entries())audit(q,batch.rows[i]);
  assert.equal(r.overlap.shape.unique,70);
  assert.equal(r.overlap.full.unique,72);
  assert.deepEqual(r.overlap.shape.fixed,[]);
  const sample=data.groups[0].world;
  const other={...sample,groups:sample.groups.toReversed().map(t=>t.slice(1).concat(t[0]))};
  assert.deepEqual(canonicalBase(other),canonicalBase(sample));
});
test('results remain mixed and the direct and permutation witnesses match K',()=>{
  assert.deepEqual([r.arms.model.wins,r.arms.model.robust,r.arms.model.allBase],[502,250,67]);
  assert.equal(r.against.direct.changed,0);
  assert.equal(r.against.permuted.changed,0);
  assert.deepEqual([r.against.point.gains,r.against.point.losses],[13,3]);
  assert.equal(r.arms.replaceable.robust,251);
  assert.equal(r.arms.single.wins,505);
  assert.deepEqual(r.interaction,{paired:15,episodes:24,requires:[]});
  assert.equal(r.arms.model.misclick,0);
  for(const {y} of ps){
    assert.deepEqual(routes(y.model),routes(y.direct));
    assert.deepEqual(routes(y.static),routes(y.withdraw));
  }
});
test('a refused vacancy and an accepted immediate replacement distinguish different laws',async()=>{
  const t=get('Z/22/1');
  for(const run of t.y.model){
    const [a,b]=run.log;
    assert(a.blocked&&!b.blocked&&run.won);
    assert.equal(a.excluded.length,3);
    assert(a.excluded.every(label=>label.endsWith('/point')));
    assert.equal(b.excluded.length,4);
    assert(b.excluded.every(label=>label.includes('personal')));
    assert.deepEqual(b.guards,[2,2]);
  }
  assert(t.y.point.every(v=>!v.won));
  const example=await inspect(data,t.id);
  assert.deepEqual(example.log[0].command,[34,29]);
  assert.equal(example.full[0].proof.project.evidence.tree.kept.length,4);
  for(const v of get('Z/21/2').y.model){
    assert.equal(v.log[1].blocked,true);
    assert.deepEqual(v.log.at(-1).beliefs,['personal']);
  }
});
test('two contacts require independent durations, local revision changes an outcome',()=>{
  const t=get('X/23/1');
  for(const r of t.y.model){
    assert(r.won);
    const retry=r.log.findIndex((v,i)=>i>3&&v.op===r.log[3].op);
    assert(r.log[3].blocked&&retry>4&&!r.log[retry].blocked);
    assert(r.log.slice(4,retry).some(t=>t.guards[0]===-1));
    assert.equal(r.log[retry].guards[1],2);
    assert.deepEqual(r.log.at(-1).beliefs,['point/continuous']);
  }
  assert(t.y.tied.every(v=>!v.won));
  assert(t.y.withdraw.every(v=>!v.won));
  assert(t.y.point.every(v=>v.won));
});
test('the ten avoidable failures all start with an exhausted comparison',()=>{
  const lost=ps.filter(t=>t.feasible).flatMap(t=>t.y.model.filter(r=>!r.won));
  assert.equal(lost.length,10);
  assert(lost.every(t=>t.log.length===1&&t.log[0].abstain&&t.log[0].branches===32));
  assert.deepEqual(ps.filter(t=>t.feasible&&t.y.model.some(z=>!z.won)).map(t=>t.id),
    ['X/5/0','X/5/3','Z/23/0','Z/23/1','Z/23/3','Z/23/4']);
});

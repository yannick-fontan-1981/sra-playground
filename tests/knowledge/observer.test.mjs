import test from 'node:test';
import assert from 'node:assert/strict';
import {compile,forms} from '../../src/gsa/knowledge/catalog.mjs';
import {observer} from '../../src/gsa/knowledge/observer.mjs';
import {compare,samples,fixture} from '../../scripts/knowledge/replay.mjs';

const path=process.env.AC_TRACE??fixture;
test('closed declarations and index equivalence',()=>{
  const catalog=compile();
  for(const r of forms){
    for(const axis of ['question','family','effect'])
      assert.deepEqual(catalog.find(axis,r[axis]),forms.filter(x=>x[axis]===r[axis]));
    for(const key of [...r.roles,...r.guards])
      assert.deepEqual(catalog.find('condition',key),forms.filter(x=>[...x.roles,...x.guards].includes(key)));
  }
  for(const invalid of [{version:2},{scope:'always'},{operator:'constructor'},{guards:[]},
      {roles:['unbound']},{effect:'check'},{guard:'ignore'},{guards:['observe','act']}])
    assert.throws(()=>compile([{...forms[0],...invalid}]));
  assert.throws(()=>compile([...forms,forms[0]]));
  assert.equal(catalog.query('check',{},{}).status,'missing');
  assert.equal(catalog.query('check',{observe:false},{}).status,'incompatible');
  for(const n of [0,10,100,1000]){
    const menu=Array(n).fill(99);
    assert.equal(catalog.query('check',{observe:true,predict:true,disjoint:false,menu},{}).reason,'disjoint');
    assert.equal(catalog.size,4);
  }
});

test('phase, rights, budget, and changed declaration without a calculator change',()=>{
  const [a,b,c]=samples(path)[1].events;
  const watch=observer();
  assert.throws(()=>watch.chosen(b));
  watch.before(a);
  assert.throws(()=>watch.after(c));
  const predicted=watch.chosen(b);
  assert.throws(()=>watch.chosen(b));
  assert.equal(predicted.readings[0].status,'found');
  predicted.readings[0].predictions[0].roles.length=0;
  assert.equal(watch.after(c)[0].status,'compatible');
  assert.throws(()=>watch.before(a));
  const guarded=structuredClone(forms);
  guarded[1].guards.push('measured');
  const wait=observer({catalog:compile(guarded)});
  wait.before(a);
  assert.equal(wait.chosen(b).readings[0].reason,'measured');
  const capped=observer({limit:1});
  capped.before(a);
  assert.equal(capped.chosen(b).readings[0].status,'budget');
  for(const key of ['observe','predict']){
    const off=observer();
    off.before({...a,rights:{...a.rights,[key]:false}});
    assert.equal(off.chosen(b).cost.branches,0);
    assert.deepEqual(off.after(c),[]);
  }
});

test('replay, withdrawals and a single replicated counterexample',()=>{
  const {reports:r}=compare(path);
  const total=(arm,key)=>r[arm].runs.reduce((n,t)=>n+t.summary[key],0);
  assert.deepEqual(['steps','active','forecasts','measurable','narrowed','removed','peer','capped',
    'historyChangedProjection'].map(k=>total('C',k)),[136,96,96,60,14,56,0,0,66]);
  assert.equal(total('noMatch','forecasts'),0);
  assert.equal(total('wait','forecasts'),66);
  assert.equal(total('small','capped'),76);
  assert.equal(total('E','narrowed'),12);
  for(const [i,run] of r.C.runs.entries()){
    if(run.summary.palette==='native')
      assert(run.rows.every(t=>t.query.readings[0].reason==='disjoint'));
    assert.deepEqual(r.E.runs[i].rows.map(t=>t.results),r.independent.runs[i].rows.map(t=>t.results));
    for(const row of run.rows){
      assert(row.query.cost.branches<=32);
      assert.equal(row.activated,!!row.results.length);
    }
  }
  for(const i of [1,2]){
    assert.deepEqual(r.C.runs[i].rows[17].results[0].surviving,[0,1]);
    assert.deepEqual(r.E.runs[i].rows[17].results[0].surviving,[0,1,2,3]);
    assert.equal(r.C.runs[i].rows[3].results[0].status,'unmeasurable');
  }
});

test('waiting is not a ban on measuring a fixed command',()=>{
  const {reports:r}=compare('retainedWait');
  const totals=key=>r.C.runs.reduce((n,t)=>n+t.summary[key],0);
  assert.deepEqual(['steps','active','peerMeasured','peerNarrowed','measurable','saturationChanged'].map(totals),
    [234,58,16,8,38,12]);
  for(const [i,run] of r.C.runs.entries()){
    for(const t of run.rows.filter(t=>!t.activated&&t.results.some(v=>v.values))){
      const next=run.rows[t.id+1];
      assert(next.activated&&next.historyChangedProjection&&!next.saturationChanged);
      assert(next.query.readings.some(x=>x.reading===t.results[0].reading&&x.samples===1));
      assert.equal(r.wait.runs[i].rows[t.id].results.length,0);
    }
    if(i>=2){
      assert.equal(r.restore.runs[i].stats.restored,31);
      assert.equal(r.restore.runs[i].rows[14].query.readings[0].samples,1);
      assert.equal(run.rows[14].query.readings.at(-1).samples,0);
    }
  }
});

test('two-command feasibility changes after one peer measurement, with a separate budget outcome',async()=>{
  const {examine}=await import('../../scripts/knowledge/horizon.mjs');
  const {observations,summary}=examine('retainedWait');
  assert.equal(summary.peer,16);
  assert.equal(summary.unresolved,4);
  assert.equal(summary.feasibility,2);
  assert.deepEqual(observations.filter(t=>t.feasibility).map(t=>[t.code,t.id,t.peer,t.with,t.without]),
    Array(2).fill(['RLAI',16,true,'refused','within-two']));
  assert.equal(observations.filter(t=>t.peer&&!t.comparable).length,2);
});

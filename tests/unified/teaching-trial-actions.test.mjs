import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {stress} from '../../scripts/unified/trial-actions.mjs';
import {series,evaluate} from '../../scripts/unified/success-paired.mjs';

test('a successful local revision can still fail an independent withdrawal',()=>{
  const {scores}=stress();
  assert.deepEqual(scores.map(t=>[t.finished,t.levels,t.steps]),[[1,12,1012],[1,8,802],[0,6,858]]);
  assert.equal(scores[1].gains.length,1);assert.equal(scores[2].losses.length,1);
});
test('the complete pilot recovers all twelve original trajectories after revision',()=>{
  const [initial,adjusted]=['U216b','U216c'].map(tag=>{
    const rows=read(evidence+tag+'-paired.json.gz'),summary=read(evidence+tag+'-paired.json');
    assert.deepEqual(evaluate(rows,summary.policies,series[tag][2]),summary);
    return rows;
  });
  const controls=initial.filter(t=>t.row.policy.endsWith('withoutlearnedinputs'));
  const revised=adjusted.filter(t=>t.row.policy.endsWith('testedlessons'));
  assert.equal(controls.length,12);assert.equal(revised.length,12);
  for(const {row}of controls){
    const active=revised.find(t=>t.row.code===row.code&&t.row.view===row.view);
    assert.equal(active.row.hash,row.hash);
    assert(active.decisions.some(t=>t.modeling?.question?.anticipatedChange));
  }
});

test('class transfer is measured under both normal planning and independent withdrawal',()=>{
  const {rows,scores}=stress(undefined,'U216f');
  assert.equal(scores[0].source,scores[1].source);
  assert.deepEqual(scores.map(t=>[t.finished,t.levels,t.steps]),[[1,12,1012],[0,7,886]]);
  assert.equal(rows.reduce((n,t)=>n+t.tests[1].changes,0),131);
  const result=read(evidence+'U216f-paired.json');
  assert.deepEqual(evaluate(read(evidence+'U216f-paired.json.gz'),result.policies,series.U216f[2]),result);
  assert.equal(result.finishes,24);assert.equal(result.different,0);
  assert.equal(result.results.reduce((n,r)=>n+r.active.classRevisions,0),0);
  assert.equal(result.results.reduce((n,r)=>n+r.active.classTested,0),1020);
  assert.equal(result.results.reduce((n,r)=>n+r.active.classSupported,0),960);
});

test('new interventions agree on every action they share with the original measurement',()=>{
  const previous=read(evidence+'U216d-physical.json.gz');
  const data=read(evidence+'U216e-physical.json.gz');
  let common=0,probes=0,tested=0;
  assert.deepEqual(data.map(t=>t.code),previous.map(t=>t.code));
  for(const [i,t]of data.entries()){
    const old=previous[i];
    assert.equal(t.source,old.source);assert.equal(t.events.length,old.events.length);
    for(const [k,r]of t.events.entries()){
      const parent=old.events[k];
      for(const key of ['i','original','base','won','prior'])assert.equal(r[key],parent[key]);
      for(const a of r.controls){
        const other=parent.controls.find(v=>v.p.join()===a.p.join());
        probes++;tested+=+(a.result.from==='trial');
        if(!other)continue;
        assert.equal(other.result.hash,a.result.hash);
        assert.equal(other.result.won,a.result.won);
        common++;
      }
    }
  }
  assert.deepEqual([common,probes,tested],[1845,4768,4129]);
});

test('a new eligibility bonus changes two trajectories without buying any credit',()=>{
  const {rows,scores}=stress(undefined,'U218d');
  assert.equal(scores[0].source,scores[1].source);
  assert.deepEqual(scores.map(t=>[t.finished,t.levels,t.steps]),[[1,12,1012],[1,12,1034]]);
  assert.deepEqual(rows.filter(t=>!t.tests[1].identical).map(t=>t.code),['GLOB','REWI']);
  assert.deepEqual(['compared','changes','observed','supported'].map(k=>
    rows.reduce((n,t)=>n+t.tests[1][k],0)),[331,39,331,298]);
  const result=read(evidence+'U218d-paired.json');
  assert.deepEqual(evaluate(read(evidence+'U218d-paired.json.gz'),result.policies,series.U218d[2]),result);
  assert.equal(result.source,scores[0].source);
  assert.equal(result.finishes,24);assert.equal(result.different,0);
  assert.deepEqual(['observed','confirmed','tested','reopened','dependent'].map(k=>
    result.results.reduce((n,r)=>n+(r.active.availability?.[k]??0),0)),[420,414,148,0,0]);
});

test('click access is available but not selected on nine separate withdrawals',()=>{
  const {rows,scores}=stress(undefined,'U220a');
  assert.equal(scores[0].source,scores[1].source);
  assert.deepEqual(scores.map(t=>[t.finished,t.levels,t.steps]),[[1,12,1012],[1,12,1012]]);
  assert(rows.every(t=>t.tests.every(u=>u.identical&&!u.access)));
  const result=read(evidence+'U220a-paired.json');
  assert.deepEqual(evaluate(read(evidence+'U220a-paired.json.gz'),result.policies,series.U220a[2]),result);
  assert.equal(result.source,scores[0].source);
  assert.equal(result.finishes,24);assert.equal(result.different,0);
});

test('local and transferred responses must agree before an experiment changes',()=>{
  const {rows,scores}=stress(undefined,'U220e');
  assert.equal(scores[0].source,scores[1].source);
  assert.deepEqual(scores.map(t=>[t.finished,t.levels,t.steps]),[[1,12,1012],[1,12,1017]]);
  assert.deepEqual(rows.filter(t=>!t.tests[1].identical).map(t=>t.code),['GLOB','LOGI','REWI','ZIPP']);
  assert.deepEqual(['compared','changes','observed','supported','reacted','fresh'].map(k=>
    rows.reduce((n,r)=>n+r.tests[1][k],0)),[542,66,542,477,182,163]);
  const result=read(evidence+'U220e-paired.json');
  assert.deepEqual(evaluate(read(evidence+'U220e-paired.json.gz'),result.policies,series.U220e[2]),result);
  assert.equal(result.source,scores[0].source);
  assert.equal(result.finishes,24);assert.equal(result.different,0);
  assert.deepEqual(['forecasts','revised','checked','confirmed','novelConfirmed'].map(k=>
    result.results.reduce((n,r)=>n+(r.active.siblings?.[k]??0),0)),[3,0,3,3,0]);
});

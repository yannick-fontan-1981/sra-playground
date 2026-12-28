import assert from 'node:assert/strict';
import test from 'node:test';
import {compareLaws,comparePositions,families,incidence,project} from '../../src/gsa/factors/conditional-motion.mjs';
import {archive,forecast,outcome} from '../../scripts/unified/widening-combinations.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

test('each law is distinct and separates response incidence from inhibition',()=>{
  const model=incidence({vertices:[0,1,2,3,4],edges:[[0,1],[1,2],[4,3],[3,2]],initial:[0,4],former:[2],
    commands:new Map([['a',[1,-1]],['b',[0,-1]]])});
  assert.equal(new Set(families(2).map(t=>JSON.stringify(t))).size,96);
  assert.equal(families(1).length,16);
  const local={copy:null,scope:'local',law:12};
  assert.deepEqual(project(model,local,[3],['a','a']),[[1,4],[2,4]]);
  assert.deepEqual(project(model,{...local,scope:'whole'},[3],['a','a']),[[0,4],[0,4]]);
  assert.deepEqual(project(model,{...local,scope:'whole'},[2],['b']),[[0,3]]);
  assert.deepEqual(project(model,{...local,law:8},[3],['a']),[[1,3]]);
  assert.throws(()=>project(model,local,[3],['c']));
  assert.throws(()=>project(model,local,[9],['a']));
  assert.deepEqual(model.initial,[0,4]);
  assert.deepEqual(comparePositions([[0,1],[0,2],[0,1]],[[1,0],[2,1],[1,0]]),{total:3,correct:2,first:2});
  assert.throws(()=>comparePositions([],[[]]));
});

test('the forecast reproduces exactly, has no training dispositions and never consumes intermediate answers',()=>{
  const data=archive();
  const declared=read(evidence+'U253b-forecast.json.gz');
  assert.deepEqual(forecast(data),declared);
  const {records,rows,trials}=declared.plan;
  assert.equal(rows[0].correct,286);assert.equal(rows[1].correct,245);
  assert.equal(rows[0].total,286);assert.equal(rows[0].complete,11);
  assert.equal(new Set([...records,...trials].map(t=>t.marks.slice().sort().join('/'))).size,64);
  assert.equal(new Set(trials.map(t=>t.word.length)).size,1);
  assert.equal(trials.filter(t=>t.method==='mixed').length,16);
  assert.equal(trials.filter(t=>t.method==='further').length,37);
  const first=data.known[0],altered=structuredClone(first);
  altered.seen[0]=[];
  const check=compareLaws(data.model,[altered]);
  assert.equal(check.find(t=>digest(t.setting)===digest(rows[0].setting)).correct,25);
});

test('the retained and shortened preparations are scored against the predeclared forecasts',()=>{
  const declared=read(evidence+'U253b-forecast.json.gz');
  const {experiment,findings,proof}=read(evidence+'U253c-outcome.json.gz');
  assert.equal(proof,digest([experiment,findings]));
  assert.deepEqual(outcome(archive(),declared,experiment),findings);
  const {n,prepared,retained,selected,rival,exact}=findings.metrics.at(-1);
  assert.equal(n,53);assert.equal(prepared,n);assert.equal(retained,n);
  assert.equal(selected.correct,1378);assert.equal(selected.complete,n);
  assert.equal(rival.correct,577);assert.equal(rival.complete,4);
  assert.deepEqual(exact,[declared.plan.selected]);
  assert.equal(experiment.costs.undo,2544);
  assert.equal(experiment.costs.undo,experiment.costs.attempted);
  assert.equal(experiment.costs.rebuild,0);
});

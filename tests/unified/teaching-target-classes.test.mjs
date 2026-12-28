import test from 'node:test';
import assert from 'node:assert/strict';
import {targetClasses,vocabularies,scoreClasses,validateClasses} from '../../src/gsa/factors/target-classes.mjs';
import {teaching,eligible,labelCandidates} from '../../scripts/unified/teach-target-classes.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const little=(value=.5)=>({yes:4,no:3,belief:value});
const projected=a=>Object.fromEntries(Object.keys(vocabularies).map((key,i)=>[key,a+i]));
test('only intervened target classes may have a causal label and probe selection cannot leak through the comparator',()=>{
  const before={before:{hash:'before'},after:{hash:'same',won:0},forks:[]};
  const events=[{i:0,base:'before',original:'same',prior:false,won:0,controls:[
    {p:[2,2],names:['prior','change','choice','chain'],result:{hash:'same',won:0}},
    {p:[3,3],names:['return','prior'],result:{hash:'different',won:0}},
    {p:[4,4],names:['representative'],result:{hash:'same',won:0}},
    {p:[5,5],names:['sample'],result:{hash:'before',won:0}}
  ]}];
  const a={source:'trace',code:'input',events,proof:digest(events)};
  const views={source:'trace',items:[{i:0,afterTap:false,visible:[1,2,3,4,5].map(n=>[[n,n].join(),projected(n)])}]};
  const ref={source:{hash:'trace'},audit:{rows:[before]},trace:{events:[{xy:[1,1]}]}};
  const row=labelCandidates(a,views,ref);
  assert(!eligible(events[0].controls[0]));
  assert.deepEqual(teaching(row,'match').shape,[{yes:[1,4],no:[3,5]}]);
  assert.deepEqual(teaching(row,'changed').shape,[{yes:[1,3,4],no:[5]}]);
  assert.deepEqual(teaching(row,'preference').shape,[{yes:[1,4],no:[2,3,5]}]);
});
test('an unobserved past cannot be treated as negative evidence',()=>{
  const scene=scan([[0,0,0,0],[1,0,0,0],[0,0,0,0],[0,0,0,0]]);
  const first=targetClasses(scene).get('0,1');
  const second=targetClasses(scene,{scene,p:[0,1]}).get('0,1');
  const model=validateClasses({structure:little(),point:little(),shape:little(),chain:little(.9)});
  assert.equal(scoreClasses(first,model),.5);
  const proof=[];
  assert.equal(scoreClasses(second,model,proof),.6);
  assert.equal(proof.length,4);
  assert.throws(()=>validateClasses({...model,point:{...little(),commands:[]}}));
});

import {read,evidence} from '../../scripts/unified/harness.mjs';
import {cohort} from '../../scripts/unified/test-natural-actions.mjs';
import {bank,propose} from '../../scripts/unified/test-target-classes.mjs';
test('all folds exclude the receiver and all candidates are independently visible',()=>{
  const result=read(evidence+'U216e-classes.json.gz');
  const source=read(evidence+'U28-bank.json.gz');
  assert.equal(result.boundary,digest(source.identities));
  for(const [i,{test,donors}]of result.folds.entries()){
    assert.deepEqual(test,source.cohorts[i].test);
    assert(donors.every(c=>cohort.includes(c)&&source.cohorts[i].train.includes(c)&&!test.includes(c)));
  }
  const scene=scan(['000000','020310','000010','004000','000000'].map(r=>[...r].map(Number)));
  for(const code of cohort){
    const {probes,size}=propose(scene,undefined,bank(code),0);
    assert.equal(size,scene.objects.length);
    for(const {p}of probes.values())assert.equal(scene.objects.some(t=>t.point.join()===p.join()),true);
  }
  assert.equal(result.metrics.coverage.trials,1900);
  assert(result.metrics.coverage.top<1);
  assert(result.metrics.combined.top>result.metrics.combined.chance);
});
test('admitting a demonstrated point and ranking the ordinary slate use the same frames but distinct candidate sets',()=>{
  const {evaluation,stats}=read(evidence+'U216d-chains.json.gz');
  assert.equal(stats.visits,1641);
  assert.equal(evaluation.visible.trials,evaluation.chain.trials);
  assert(evaluation.chain.top>evaluation.visible.top);
  const data=read(evidence+'U216d-physical.json.gz');
  assert.deepEqual(data.map(t=>t.code),cohort);
  const cases=data.flatMap(t=>t.events);
  assert.equal(cases.filter(t=>t.prior).length,1641);
  assert.equal(cases.flatMap(t=>t.controls).filter(t=>t.result.from==='trial').length,8286);
});

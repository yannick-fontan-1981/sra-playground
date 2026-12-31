// Historical observer control (HR) and common passive state (HP). The
// observer and the native issuer never share a mutable decision object.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {distribution} from './project-occasions.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {digest,check,read,save,sum} from './harness.mjs';
import {agrees} from '../../src/gsa/factors/public-learner.mjs';
import {intact,verifyIntact} from './intact-seals.mjs';

const count=(a,f)=>a.filter(f).length;
export function passiveStats(rows,arm){
  const watched=rows.flatMap(r=>r.events);
  const observed=watched.filter(e=>!e.host),eligible=observed.filter(e=>e.winner);
  const base={games:rows.length,won:sum(rows,t=>t.won),finished:count(rows,t=>t.finished),
    commands:sum(rows,r=>r.steps.length),restored:count(watched,e=>e.host),observed:observed.length,
    timings:distribution(rows.flatMap(r=>r.times)),pilotCPU:sum(rows,t=>t.cpuUs),
    peak:Math.max(...rows.map(t=>t.data.peak)),memoryKiB:Math.max(...rows.map(t=>t.peakKiB))};
  if(arm==='watch')return {...base,offers:eligible.length,multiple:count(eligible,e=>Object.keys(e.offered).length>1),
    aligned:count(eligible,e=>agrees(e.offered[e.winner],e.actual)),
    different:count(eligible,e=>!agrees(e.offered[e.winner],e.actual))};
  const answers=observed.filter(e=>e.prediction!==null);
  return {...base,context:count(observed,e=>e.branches>0),predictions:answers.length,
    compatible:count(observed,e=>e.comparison==='compatible'),
    contradicted:count(observed,e=>e.comparison==='contradicted'),matched:count(answers,e=>e.comparison==='matched'),
    unmatched:count(answers,e=>e.comparison==='contradicted'),
    unmeasured:count(observed,e=>e.comparison==='unmeasured'),unpredicted:count(observed,e=>e.comparison==='unpredicted'),
    warnings:count(observed,e=>e.revised>0)};
}
export function verify({index,items}){
  const [arm]=index.arms;
  assert(['passive','watch'].includes(arm)&&index.arms.length===1);
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  verifyIntact(h);
  assert.equal(items.length,registry.length);
  assert.deepEqual(items.map(t=>t.origin.code).sort(),registry.map(t=>t.code).sort());
  const differences=[];
  for(const [i,t]of items.entries()){
    const r=t.result;
    assert.deepEqual(openCode(r.code),t.origin);
    assert.equal(t.source,index.source);assert.equal(r.source,index.source);
    assert.equal(t.node,index.node);assert.equal(t.policy,index.policy);
    assert.equal(t.arm,arm);assert.deepEqual(index.plan[i],{arm,code:r.code});
    assert.equal(index.receipts[i],t.seal);assert.equal(t.seal,digest(r));
    assert.equal(r.policy,intact);assert.equal(r.view,'native');
    check(r);
    const seal=h.seals.find(t=>t.code===r.code),prior=h.run.records.find(t=>t.code===r.code);
    assert.equal(r.audit===seal.decisions,r.tests.decisions);
    assert.equal(r.questions===seal.questions,r.tests.questions);
    assert.equal(r.hash===prior.hash&&r.opening===prior.opening,r.tests.commands);
    assert.equal(r.proof.physical===prior.physical,r.tests.physical);
    assert.equal(r.counts.selected,0);assert.equal(r.counts.observed,r.counts.committed);
    assert.equal(r.counts.committed+count(r.steps,t=>typeof t.action==='string'),r.steps.length);
    assert.equal(r.data.events,r.events.length);
    assert.equal(r.proof.hash,r.hash);assert.equal(r.proof.count,r.steps.length);
    assert.equal(r.data[arm==='watch'?'decisions':'all'],digest(r.events));
    assert.equal(r.events.length,r.steps.length);
    for(const [j,s]of r.steps.entries()){
      const e=r.events[j];
      if(typeof s.action==='string'){assert.equal(e.host,s.action);continue}
      const c={d:s.action,...s.point&&{p:[s.point.x,s.point.y]}};
      if(arm==='watch')assert.deepEqual(c,e.actual);
      else{
        assert.equal(e.action,digest({command:c}));
        assert.equal(e.credit,e.measurement==='credit');
        if(e.credit)assert.equal(e.comparison,'unmeasured');
      }
      assert.equal(e.credit,r.proof.reached.includes(j+1));
      assert(e.branches<=32);
    }
    if(!Object.values(r.tests).every(Boolean))differences.push({code:r.code,tests:r.tests});
  }
  return {arm,source:index.source,elapsedMs:index.elapsedMs,workers:index.count,differences,
    examinerCPU:sum(items,t=>t.cpuUs),
    ...Object.fromEntries(['A','B','both'].map(k=>[k,passiveStats(items.filter(t=>
      k==='both'||t.origin.population===k).map(t=>t.result),arm)]))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dest,root,arm]=process.argv.slice(2);
  if(root){
    const blob=frozenBatch(root,[arm]);verify(blob);save(dest,blob);
  }
  const {A,B,...report}=verify(read(dest));console.log(report);
}

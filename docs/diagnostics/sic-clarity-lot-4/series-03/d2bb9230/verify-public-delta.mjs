import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Read-only inspection of archived frames, not a new game execution.
// node --experimental-strip-types verify-public-delta.mjs <extracted-dir> <repository-root>
const dir=resolve(process.argv[2]??'.'), repository=resolve(process.argv[3]??'.');
const {measureReceptionLayout,receptionServiceCarriers}=await import(pathToFileURL(join(repository,'src/logos-engine/v6-reception-service-observation.ts')).href);
const rows=gunzipSync(readFileSync(`${dir}/FOGW-selected-native.jsonl.gz`)).toString().trim().split('\n').map(JSON.parse);
const indexed=new Map(rows.map(r=>[r.sequence,r]));
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const distance=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const delta={ACTION1:[0,-4],ACTION2:[0,4],ACTION3:[-4,0],ACTION4:[4,0]};
const proof=[];
for(const r of rows){
  const f=r.choice.facts, scene=measureReceptionLayout(r.publicBefore.frame);
  assert.ok(scene,`layout A${r.sequence}`);
  const current=receptionServiceCarriers(r.publicBefore.frame,scene).filter(p=>equal(p.anchor,f.from));
  if(current.length===1&&f.controlledInk!==undefined)assert.equal(f.controlledInk,current[0].color,`current color A${r.sequence}`);
  const p={sequence:r.sequence,criterion:r.criterion,beforeRef:r.decisionRef,afterRef:r.receipt.nativeCheck.observationRef,
    sourceLocation:r.location,from:f.from,to:f.to,target:f.target,controlledInk:f.controlledInk??null,
    measuredCarrier:current.length===1?current[0]:null};
  if(r.criterion==='support.nominal_direction_toward_receiver'){
    const d=delta[f.command], minimum=Math.min(...f.alternatives.map(a=>a.distance));
    const chosen=f.alternatives.find(a=>a.command===f.command);assert.ok(chosen);
    assert.equal(chosen.distance,minimum);
    for(const a of f.alternatives){
      assert.ok(!(a.command in f.controls));
      const step=delta[a.command];assert.equal(a.distance,distance([f.from[0]+step[0],f.from[1]+step[1]],f.target));
    }
    p.comparison={unmeasured:f.alternatives,selected:f.command,currentDistance:distance(f.from,f.target),nominalDistance:minimum,
      allCandidatesUnmeasured:true,selectedHasMinimum:true};
    if([9,11].includes(r.sequence))assert.ok(minimum>p.comparison.currentDistance,'measurement may deliberately move away');
  }
  if(r.criterion==='support.closest_measured_frontier'){
    p.frontier={routeEnd:f.routeEnd,target:f.target,routeLength:f.routeLength,knownTarget:f.knownTarget};
    assert.notDeepEqual(f.routeEnd,f.target);assert.equal(f.knownTarget,false);
  }
  if(f.kind==='activation'&&['route','hold'].includes(f.stage)){
    assert.equal(f.activeColor,9);
    assert.ok(r.choice.evidence.includes(f.activationEvidence));
    const activation=[...indexed.values()].find(x=>x.decisionRef===f.activationEvidence);
    assert.ok(activation,`retained activation A${r.sequence}`);
    const activationScene=measureReceptionLayout(activation.publicBefore.frame);
    assert.ok(activationScene.support_candidates.some(s=>equal(s.anchor,f.target)&&s.color===f.activeColor));
    p.activation={evidence:f.activationEvidence,establishedBefore:activation.sequence,activeColor:f.activeColor,
      publicMarkVerified:true,timing:f.timing};
    for(const old of f.timing.excluded){
      assert.ok(r.choice.evidence.includes(old.evidence));
      const prior=[...indexed.values()].find(x=>x.decisionRef===old.evidence);assert.ok(prior);
      const crossing=indexed.get(prior.sequence-1);assert.ok(crossing);
      assert.equal(crossing.receipt.nativeCheck.observationRef,old.evidence);
      assert.equal(crossing.receipt.nativeCheck.matched,false);
    }
  }
  if([70,71,72].includes(r.sequence)){
    assert.equal(current.length,1);assert.equal(current[0].color,0);assert.equal(f.controlledInk,0);
    assert.deepEqual(f.from,[50,10]);assert.deepEqual(f.to,f.from);
    p.currentWhiteCorners=true;
  }
  if(r.sequence===58){assert.deepEqual(f.from,f.to);assert.equal(f.timing.excluded.length,2);p.stationaryChangesArrivalTiming=true;}
  proof.push(p);
}
writeFileSync(`${dir}/public-proof-delta.json`,JSON.stringify({sourceSha:'d2bb9230ca263f06a019e71bf52acae5dee4c097',
  kind:'archived-public-observation-verification',assertionsPassed:true,rows:proof},null,2)+'\n');
console.log(JSON.stringify({rows:proof.length,unmeasuredTrials:proof.filter(p=>p.comparison).length,
  currentWhiteCorners:proof.filter(p=>p.currentWhiteCorners).map(p=>p.sequence),assertionsPassed:true}));

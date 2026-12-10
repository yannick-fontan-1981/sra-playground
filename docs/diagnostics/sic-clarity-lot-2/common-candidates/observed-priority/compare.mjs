// Run on the two unmodified, extracted GitHub artifacts. Emits a comparison,
// never a registry. Redirect stdout to regenerate candidate-review.json.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {candidate,digest} from './candidate.mjs';

const [s17,s18]=process.argv.slice(2);
assert.ok(s17 && s18,'Usage: node compare.mjs <series17> <series18>');
const first='4373f85f21e7e3b9359c5aad32abb1598c49d92a';
const last='cb1edceabd04ab5cf431d932367d3a9a02271fd6';
const json=(dir,file)=>JSON.parse(readFileSync(join(dir,file)));
const kind='sic_resolution_observation';
const keys=['R11L42','R11L43','R11L44','UPST28','CATR44','CATR45','CATR49','CATR111'];
const examples=[],cases=new Map(),verified=[],totals={};
const rows=new Map();
for (const [game,n,root,source] of [['R11L',73,s17,first],['UPST',1,s17,first],['CATR',36,s18,last]]) {
  const report=json(root,'report.json');
  const result=report.results.find(row=>row.code===game);
  assert.ok(result.sameFTrace && result.status==='verified' && report.sourceSha===source);
  const review=json(root,'review-rows.json').filter(row=>row.game===game);
  const lines=gunzipSync(readFileSync(join(root,game,'native.jsonl.audit.jsonl.gz'))).toString().trim().split('\n');
  const agg=totals[game]={actions:0,eligible:0,source,run:report.runId};
  for(const line of lines) {
    const x=JSON.parse(line);
    if(x.kind!=='action') continue;
    const row=review[agg.actions++], c=x.receipt.nativeCheck, f=c?.observationFacts;
    assert.equal(row.sequence,agg.actions);
    assert.equal(x.sequence,row.sequence);
    const key=game+x.sequence;
    if(keys.includes(key)){cases.set(key,x);rows.set(key,row)}
    const z=candidate(x,row);
    if(!f || !['sic.linked-group-return.v1','sic.shared-relation-return.v1','sic.growth-access-return.v1'].includes(f.schema)){
      assert.equal(z,undefined,key);
      continue;
    }
    assert.ok(z,key);
    assert.ok(!row.composed.observed.includes(z.english) && row.inherited.observed!==z.english);
    assert.deepEqual(z.proof,[row.decisionRef,c.observationRef]);
    assert.doesNotMatch(z.english,/undefined|NaN|\[object|\bunknown\b|;|  /);
    ++agg.eligible;
    verified.push([game,x.sequence,digest([row.composed.observed,row.inherited.observed,z.english,z.proof,f])]);
    if(f.kind==='selected') {
      assert.doesNotMatch(z.english,/selected piece|piece became active/i);
      assert.match(z.english,/mark at pixel .* became active\./);
      assert.match(z.english,/central piece at pixel .* stayed in place\./);
    }
    if(keys.includes(key))examples.push({game,level:x.level,sequence:x.sequence,criterion:row.criterion,
      inherited:row.inherited.observed,activeAlternatives:row.composed.observed,candidate:z.english,
      before:z.proof[0],after:z.proof[1],decisionSha256:row.factsSha256,returnSha256:digest(f)});
  }
  assert.equal(agg.actions,result.actions);
  assert.equal(agg.eligible,n);
}
assert.equal(examples.length,keys.length);
let negatives=0;
function reject(key,change) {
  const x=structuredClone(cases.get(key));
  const row=structuredClone(rows.get(key));
  const c=x.receipt.nativeCheck;
  change(x,c.observationFacts,c,row);
  assert.equal(candidate(x,row),undefined,key+' accepted an invalid join');
  negatives++;
}
// Alter *both* copies to challenge the physical checks, not just event equality.
function mutate(key,change) {
  reject(key,(x,f,c)=>{
    change(f);
    x.acquiredState.trace.find(e=>e.kind===kind&&e.observation_ref===c.observationRef).facts=structuredClone(f);
  });
}
for (const key of keys) {
  reject(key,x=>x.receipt.toLevel++);
  reject(key,x=>x.receipt.clickPosition[0]++);
  reject(key,x=>x.publicAfter.frame[0][0]++);
  reject(key,x=>x.publicBefore.frame[0][0]++);
  reject(key,x=>x.decision.resolutionEvidence.choice.capturedAt.sequence++);
  reject(key,x=>x.acquiredState.trace=x.acquiredState.trace.filter(e=>e.kind!==kind));
  reject(key,(x,f,c)=>c.matched=!c.matched);
  reject(key,(x,f,c)=>delete c.observationFacts);
  mutate(key,f=>f.beforeObservationRef=f.afterObservationRef);
  mutate(key,f=>f.afterObservationRef=f.beforeObservationRef);
  mutate(key,f=>f.schema='sic.configuration-return.v1');
}
reject('R11L43',x=>x.receipt=cases.get('R11L44').receipt);
mutate('R11L42',f=>f.excluded=false);
mutate('R11L42',f=>f.testedCenter=f.plannedPlacement);
mutate('R11L43',f=>f.stationaryCenters.pop());
mutate('R11L43',f=>f.activeMarker=f.plannedPlacement);
mutate('R11L44',f=>f.actual=f.from);
mutate('UPST28',f=>f.targetRooms.push(f.targetRooms[0]));
mutate('UPST28',f=>f.targetsBefore.pop());
mutate('UPST28',f=>f.turnsAfter=f.turnsBefore);
mutate('CATR44',f=>{const [a,b]=f.positions.filter(p=>p.targetBefore&&String(p.to)!==String(p.targetBefore));
  [a.targetBefore,b.targetBefore]=[b.targetBefore,a.targetBefore]});
mutate('CATR45',f=>f.targets++);
mutate('CATR49',f=>f.seated++);
mutate('CATR111',f=>f.samplesAfter.reverse());
mutate('CATR111',f=>f.samplesAfter=f.samplesBefore);
mutate('CATR111',f=>f.positions[0].to[0]++);
console.log(JSON.stringify({schema:'sic.lot2.isolated-observed.v1',activeAdmissionChanged:false,
  totals,negativeCasesRejected:negatives,orderedComparisonsSha256:digest(verified),examples},null,2));

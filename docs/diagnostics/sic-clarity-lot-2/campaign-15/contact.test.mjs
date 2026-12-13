import { createReadStream, readFileSync as read } from 'node:fs';
import { gunzipSync, createGunzip } from 'node:zlib';
import { createInterface } from 'node:readline';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captureContact, contactCandidate } from '../../../../src/sic/contact-observation.ts';
const json = name => JSON.parse(read(new URL(name,import.meta.url)));
const records = json('./verdicts.json');
const signed = json('../../../../src/sic/contact-observation-reviews.json');
const directory = process.env.CONTACT_ARCHIVES;
const timeline = JSON.parse(gunzipSync(read(directory+'/field-review-viewer/SK48.json.gz')));
const items = timeline.levels.flatMap(l=>l.timeline);
const before = JSON.parse(read(directory+'/SK48-ordinary.json'));
const selected = new Set(before.rows.filter(r=>r.fields[2].orange).map(r=>r.sequence));
const evidence = new Map();
for await (const line of createInterface({input:createReadStream(directory+'/SK48/native.jsonl.audit.jsonl.gz').pipe(createGunzip())})){
  const a = JSON.parse(line);
  if(a.kind!=='action'||!selected.has(a.sequence))continue;
  const {sequence:n, publicBefore:b, publicAfter:t, receipt:r}=a;
  assert.ok(!evidence.has(n));
  const x=items[n-1], c=x.choice;
  const receipt={...r,publicBoundary:{fromState:b.state,state:t.state,completed:b.levelsCompleted,total:t.levelsCompleted}};
  const prior={status:'prewritten',text:x.result};
  const input={choice:c,field:'result',palette:timeline.palette,legacy:x.result,returnedRef:r.nativeCheck.observationRef,
    knownEvidence:new Set([...x.evidence.map(e=>e.observationRef),r.nativeCheck.observationRef])};
  evidence.set(n,{receipt,input,prior,b,t,level:a.level});
}
function derive(n,mutate=()=>{}){
  const d=structuredClone(evidence.get(n));
  mutate(d);
  const {input,prior,receipt,b,t}=d;
  const proof=captureContact(input.choice,receipt,b.frame,t.frame,t.frames);
  return proof&&contactCandidate(input,proof,prior);
}
test('Check all prior orange observations against independent native boards and the captured decision',()=>{
  assert.equal(evidence.size,100);
  const proposals=[];
  for(const [n,{level,prior}] of evidence){
    const proposed=derive(n);
    if(!proposed)continue;
    const previous=before.rows[n-1].fields[2].text;
    assert.equal(previous,'Prewritten explanation · '+prior.text);
    assert.notEqual(proposed.text,prior.text);
    proposals.push({sequence:n,level,field:'result',previous,...proposed});
  }
  assert.deepEqual(proposals,records);
  assert.equal(new Set(signed).size,35);
  assert.deepEqual(proposals.map(r=>r.digest),signed);
  for(const n of [124,157,158,205,261,285,291,302,337])assert.equal(derive(n),undefined);
});
test('Fail closed on missing or conflicting proof, wrong field, stale return or ambiguous material',()=>{
  const negatives=[
    d=>d.input.field='expectation',d=>d.input.field='reason',d=>d.input.criteria={},
    d=>d.prior.status='composed_qualified',d=>d.input.knownEvidence.delete(d.input.returnedRef),
    d=>d.input.knownEvidence.delete(d.input.choice.evidence[0]),d=>d.input.returnedRef+='x',
    d=>d.input.choice.capturedAt.sequence++,d=>d.receipt.command++,d=>d.receipt.toLevel++,
    d=>d.receipt.publicBoundary.total++,d=>d.receipt.nativeCheck.matched=false,
    d=>d.receipt.nativeCheck.matched=null,d=>d.receipt.nativeCheck.reason='contact_projection_contradicted',
    d=>d.receipt.nativeCheck.boardFingerprint='bad',d=>d.receipt.nativeCheck.family='other',
    d=>d.t.frames.pop(),d=>d.b.frame[0][0]^=1,d=>d.t.frame[0][0]^=1,
    d=>d.input.choice.facts.display.landings.push(d.input.choice.facts.display.landings[0]),
    d=>d.input.choice.facts.display.landings[0].ink=999,
    d=>d.input.choice.facts.display.receivers[0].pieces[0].ink=d.input.choice.facts.display.receivers[1].pieces[0].ink,
    d=>d.input.choice.facts.display.receivers[0].complete=true
  ];
  for(const [i,mutate] of negatives.entries())assert.equal(derive(105,mutate),undefined,String(i));
  assert.equal(derive(178,d=>d.input.choice.facts.crossed.progressAfter[0].matched++),undefined);
  assert.equal(derive(178,d=>d.input.choice.facts.crossed.knownSelection=false),undefined);
  const revised=derive(112,d=>d.input.choice.facts.remaining++);
  assert.ok(!revised||!signed.includes(revised.digest));
  assert.match(derive(112).text,/now shows blue above green/);
  assert.match(derive(113).text,/still shows blue above green/);
  assert.match(derive(118).text,/orange piece stayed put/);
});

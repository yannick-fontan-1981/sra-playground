import { createReadStream, readFileSync as read } from 'node:fs';
import { gunzipSync, createGunzip } from 'node:zlib';
import { createInterface } from 'node:readline';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captureRails, railCandidate } from '../../../../src/sic/rail-reading.ts';
const json = name => JSON.parse(read(new URL(name,import.meta.url)));
const records = json('./verdicts.json');
const signed = json('../../../../src/sic/rail-reading-reviews.json');
const directory = process.env.CONTACT_ARCHIVES;
const timeline = JSON.parse(gunzipSync(read(directory+'/field-review-viewer/SK48.json.gz')));
const items = timeline.levels.flatMap(l=>l.timeline);
const before = JSON.parse(read(directory+'/C15-ordinary.json'));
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
  const proof=captureRails(input.choice,receipt,b.frame,t.frame,t.frames);
  return proof&&railCandidate(input,proof,prior);
}
const proposals=[];
for(const [n,{level,prior}] of evidence) {
  const proposed=derive(n);
  if(!proposed) continue;
  const previous=before.rows[n-1].fields[2].text;
  assert.equal(previous,'Prewritten explanation · '+prior.text);
  proposals.push({sequence:n,level,field:'result',previous,...proposed});
}
test('Two series, one proof mechanism and only reviewed Observed fields',()=>{
  assert.equal(evidence.size,65);
  const first=[311,312,318,319,320,321];
  const second=[323,324,325,326,327,328,329,330,331,334,335,336,339,341,342,343,344,345,346,347];
  assert.deepEqual(proposals.map(x=>x.sequence),[...first,...second]);
  assert.deepEqual(proposals,records);
  assert.deepEqual(proposals.map(r=>r.digest),signed);
  assert.equal(new Set(signed).size,26);
  for(const n of [124,157,158,261,322,340])assert.equal(derive(n),undefined);
  assert.equal(before.rows[332].fields[2].variant,'reading-'+json('../campaign-15/verdicts.json').find(r=>r.sequence===333).digest);
  const withText=re=>records.filter(x=>re.test(x.text)).map(x=>x.sequence);
  assert.deepEqual(withText(/handle now covers/),[311,318,324,334,339,346]);
  assert.deepEqual(withText(/no rail mark remained/),[331,341]);
  assert.equal(withText(/rail marks stayed the same/).length,18);
  assert.match(derive(312).text,/tip moved from \(38, 17\) to \(38, 23\)/);
  assert.match(derive(318).text,/blue cube landed at \(14, 35\)/);
  assert.match(derive(347).text,/blue at \(14, 35\), green at \(20, 35\), and orange at \(38, 35\)/);
});
test('Reject stale frames, changed claims, unsupported selection and contradictory returns',()=>{
  const negatives=[
    d=>d.input.field='expectation',d=>d.input.field='reason',d=>d.input.criteria={},
    d=>d.prior.status='composed_qualified',d=>d.input.knownEvidence.delete(d.input.returnedRef),
    d=>d.input.knownEvidence.delete(d.input.choice.evidence[0]),d=>d.input.returnedRef+='x',
    d=>d.input.choice.capturedAt.sequence++,d=>d.receipt.command++,d=>d.receipt.toLevel++,
    d=>d.receipt.publicBoundary.total++,d=>d.receipt.nativeCheck.matched=false,
    d=>d.receipt.nativeCheck.matched=null,d=>d.receipt.nativeCheck.reason='crossed_support_projection_contradicted',
    d=>d.receipt.nativeCheck.boardFingerprint='bad',d=>d.receipt.nativeCheck.family='other',
    d=>d.t.frames.pop(),d=>d.b.frame[0][0]^=1,d=>d.t.frame[0][0]^=1,
    d=>d.input.choice.facts.display.activeAfter=1,d=>d.input.choice.facts.display.landings[0].ink=999,
    d=>d.input.choice.facts.display.landings=[],d=>d.input.choice.facts.display.after[0].tip[1]++,
    d=>d.input.choice.facts.crossed.progressAfter[0].matched++,d=>d.input.choice.facts.crossed.select=true,
    d=>d.input.choice.facts.crossed.knownSelection=false,d=>d.input.choice.facts.display.crossesLink=false,
    d=>d.input.choice.facts.display.before[1].reference=null,d=>d.input.choice.facts.display.before[0].root[0]++
  ];
  for(const [i,mutate] of negatives.entries())assert.equal(derive(318,mutate),undefined,String(i));
  const revised=derive(311,d=>d.input.choice.facts.remaining++);
  assert.ok(!revised||!signed.includes(revised.digest));
});

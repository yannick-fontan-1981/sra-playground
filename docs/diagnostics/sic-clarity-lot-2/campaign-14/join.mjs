// Reconciliation is limited to fields already admitted on the historical branch.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {ordinaryPresentation} from '../../../../src/sic/decision-reading.ts';
import {gunzipSync} from 'node:zlib';
const file=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const signed=file('../../../../src/sic/load-join-reviews.json');
const reviewed=file('./synchronization.json');
const originals=file('../../../../src/sic/exact-field-reviews.json');
const normalize=s=>JSON.parse(JSON.stringify(s,(_,v)=>typeof v==='string'?v.replace(/^.+?:epoch:/,':epoch:'):v));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
let count=0;
for(const game of new Set(reviewed.map(r=>r.game))){
  const root=process.argv[2], viewer=process.argv[3];
  const misses=fs.readFileSync(root+'/'+game+'.miss','utf8').trim().split('\n').map(JSON.parse);
  const view=JSON.parse(gunzipSync(fs.readFileSync(viewer+'/'+game+'.json.gz')));
  const historical=view.levels.flatMap(l=>l.timeline);
  const baseline=JSON.parse(fs.readFileSync(root+'/'+game+'-ordinary.json'));
  for(const r of reviewed.filter(t=>t.game===game)){
    const {field,sequence:n}=r, at=game+'/'+n+'/'+field, old=historical[n-1];
    const d=baseline.delta.find(x=>x.at===at);
    assert.equal(d.before.status,'composed_qualified',at);
    assert.equal(d.after.status,'prewritten',at);
    const key=originals[game][field][n-1];
    assert.equal(d.before.variant,'exact-'+key,at);
    const next=signed[key];
    assert.equal(r.signature,next,at);
    assert.match(next,/^[a-f0-9]{64}$/);
    const sample=misses.find(m=>m.field===field&&m.n===n&&m.token===key&&(m.digest===next||m.plan?.signature===next));
    assert.ok(sample,at);
    const {choice:c,returnedRef}=sample;
    const a=normalize(old.choice), b=normalize(c);
    assert.equal(a.criterion,b.criterion,at);
    assert.deepEqual(a.capturedAt,b.capturedAt,at);
    assert.deepEqual(a.evidence,b.evidence,at);
    if(field==='result')assert.equal(normalize(returnedRef),normalize(old.reasoning.evidenceRef),at);
    // Authorize only the reviewed change to the typed projection.
    assert.equal(digest([a,b]),r.choices,at);
    const refs=new Set([...c.evidence,c.capturedAt.observationRef,returnedRef,c.continuation?.observationRef]);
    const input={...sample,gameCode:game,knownEvidence:refs,palette:view.palette,projectedPaths:old.projectedPaths};
    const current=ordinaryPresentation(input);
    assert.equal(current.variant,'exact-'+next,at);
    assert.equal(current.text,r.text??d.before.text,at);
    if(r.text)assert.equal(d.before.text,r.previous,at);
    assert.notEqual(ordinaryPresentation({...input,knownEvidence:new Set()}).status,'composed_qualified',at);
    assert.notEqual(ordinaryPresentation({...input,legacy:sample.legacy+'?'}).status,'composed_qualified',at);
    assert.notEqual(ordinaryPresentation({...input,choice:{...c,facts:{...c.facts,altered:true}}}).status,'composed_qualified',at);
    count++;
  }
}
assert.equal(count,Object.keys(signed).length);
console.log('Preserved in the ordinary Summary',count,'of which wording changes',reviewed.filter(r=>r.text).length);

// Offline compiler. The contracts are already anonymized by prior().
// Model variations, variations of the inquiry and evidence are separate.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {prior} from './widening-prior.mjs';
import {invent,higherOrder,certificates,distinguish} from '../../src/gsa/factors/contrast-laws.mjs';
import {bindings,lift,pairs,interfaces} from '../../src/gsa/factors/variable-arguments.mjs';
const digest=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');
const count=xs=>xs.reduce((a,b)=>(a[b]=(a[b]??0)+1,a),{});
const contains=(t,side)=>t.inquiries.some(k=>k.task===side);
function cross(contracts){
  const stock=bindings(contracts);
  const entries=stock.map(slot=>{
    const inquiries=pairs(slot).map(p=>({...p,contrast:lift(slot,p)}));
    return {...slot,inquiries};
  });
  const settings=entries.flatMap(t=>t.settings);
  const groups=count(entries.flatMap(t=>t.inquiries.map(p=>p.task)));
  const blocked=count(entries.filter(t=>!contains(t,'principle')).map(t=>t.contract.method));
  const roles=count(entries.flatMap(t=>t.inquiry.map(p=>p.kind)));
  const report={rows:entries.length,independentModel:entries.filter(t=>contains(t,'model')).length,
    independentMethod:entries.filter(t=>contains(t,'principle')).length,blocked,groups,roles,
    settings:settings.length,typed:settings.filter(p=>p.type).length,
    sources:settings.filter(p=>p.sources.length).length,
    withCandidate:entries.filter(t=>t.settings.some(p=>p.sources.length)).length};
  return {entries,report};
}
export function variations(contracts){
  const vocabulary=interfaces();
  const forms=invent(),questions=forms.map(form=>{
    const certificatesByProperty=Object.fromEntries(Object.keys(form.properties).map(k=>[k,certificates(form,k)]));
    const differs=forms.filter(t=>t.id!==form.id).map(t=>({alternative:t.id,by:distinguish(form,t)}));
    assert(differs.every(t=>t.by.length));
    return {...form,certificatesByProperty,differs};
  });
  const lifted=higherOrder();
  const report={ordered:forms.length,unordered:new Set(forms.map(t=>t.canonical)).size,
    secondOrder:lifted.length,changed:lifted.filter(t=>t.left!==t.right).length,
    assignments:lifted.reduce((n,t)=>n+t.realizations,0)};
  const all=cross(contracts);
  const masked=cross(contracts.filter(t=>t.from!=='goal'&&t.to!=='goal'));
  assert.deepEqual(invent(),forms);
  return {vocabulary,questions,report,lifted,all,masked:masked.report,
    fingerprint:digest([questions,lifted,all,masked])};
}
if(import.meta.main){
  const cmd=process.argv[2];
  const {contracts}=prior();
  const r=variations(contracts);
  const path='docs/unified/evidence/U248a-arguments.json.gz';
  if(cmd==='--write')writeFileSync(path,gzipSync(JSON.stringify(r)+'\n',{level:9}));
  else assert.equal(cmd,'--check');
  assert.deepEqual(r,JSON.parse(gunzipSync(readFileSync(path))));
  console.log(r.fingerprint,r.report,r.all.report,r.masked);
}

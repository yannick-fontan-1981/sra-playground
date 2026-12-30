// Development-only examination of forecasts made before a paid command.
// A failed peripheral prediction does not by itself call for another action.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {focus,secondary} from '../../src/gsa/factors/case-evidence.mjs';
import {admitted} from './observed-repertoire.mjs';
import {digest,read,save} from './harness.mjs';

export function assess(q){
  const counts={steps:0,decisions:0,observations:0,disproved:0,unopposed:0,unchanged:0,
    withoutChange:0,queries:0,available:0,emitted:0,contrary:0,tied:0,divided:0,chosenTied:0,
    aboutFocus:0,splitFocus:0,tiedFocus:0,eligible:0,eligibleFocus:0,eligibleTied:0,eligibleDifferent:0,
    focusTrue:0,focusFalse:0,focusUnknown:0};
  const effects={},labels={};
  for(const [i,d]of q.unified.decisions.entries()){
    const step=q.steps[i],p=d.modeling?.question;
    counts.steps++;
    if(!p)continue;
    counts.decisions++;
    const observations=d.modelReceipt?.observed??[];
    const some=observations.some(x=>x.matched===false);
    const only=some&&!observations.some(x=>x.matched===true);
    counts.observations+=observations.length;
    counts.disproved+=+some;counts.unopposed+=+only;
    counts.unchanged+=+!step.changed;counts.withoutChange+=+(only&&!step.changed);
    const name=p.condition?.name;
    if(!name)continue;
    const {action:d0,point}=step;
    const c={d:d0,...point&&{p:[point.x,point.y]}};
    const actual=d.modelReceipt?.effects?.conditional;
    if(actual)assert.equal(name,actual.property);
    counts[actual?.actual===true?'focusTrue':actual?.actual===false?'focusFalse':'focusUnknown']++;
    const option=!p.steps&&['response','responseTo','activation'].includes(p.relation);
    const offered=[focus(c),secondary(c)].includes(name),h=p.inferences??[];
    const tied=h.filter(t=>t.answer?.dissent);
    const interested=h.find(t=>t.name===name);
    const eligible=option&&h.length>0;
    counts.available+=+offered;
    counts.emitted+=+!!h.length;
    counts.queries+=h.length;
    counts.tied+=tied.length;
    counts.contrary+=h.filter(t=>t.answer?.other).length;
    counts.divided+=h.filter(t=>t.split).length;
    counts.chosenTied+=+!!tied.length;
    counts.aboutFocus+=+!!interested;
    counts.splitFocus+=+!!interested?.answer?.other;
    counts.tiedFocus+=+!!interested?.answer?.dissent;
    counts.eligible+=+eligible;
    counts.eligibleFocus+=+(option&&!!interested);
    counts.eligibleTied+=+(option&&!!interested?.answer?.dissent);
    counts.eligibleDifferent+=+(option&&!!interested?.answer?.other);
    (effects[name]??={requested:0,available:0,forecast:0}).requested++;
    effects[name].available+=+offered;effects[name].forecast+=+!!interested;
    for(const t of tied)labels[t.name]=(labels[t.name]??0)+1;
  }
  return {counts,effects,labels};
}
export function collectFacts(folder){
  const {manifest,rows,summary}=admitted(folder);
  const totals={},effects={},labels={},observations=[];
  const add=(a,b)=>{for(const [key,n] of Object.entries(b))a[key]=(a[key]??0)+n};
  for(const row of rows){
    const {receipt:q,sha256}=read(join(folder,row.code+'.json.gz'));
    assert.equal(sha256,digest(q));assert.equal(sha256,row.receipt);
    assert.equal(q.code,row.code);assert.equal(q.policy,manifest.policy);
    assert.equal(q.source,manifest.source);assert.equal(q.fingerprint,manifest.fingerprint);
    assert.equal(q.summary.mode,'gsa-only');assert.equal(q.summary.authority,0);
    assert.equal(row.audit,digest(q.unified.decisions));assert.equal(row.hash,digest(q.steps));
    assert.equal(q.steps.length,q.unified.decisions.length);
    const result=assess(q);
    add(totals,result.counts);add(labels,result.labels);
    for(const [k,v]of Object.entries(result.effects))add(effects[k]??={},v);
    observations.push({code:row.code,hash:row.hash,receipt:sha256,...result});
  }
  assert.equal(totals.steps,summary.gestures);
  return {source:manifest.source,policy:manifest.policy,summary,totals,effects,labels,observations};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const r=collectFacts(process.argv[2]);
  if(process.argv[3])save(process.argv[3],r);
  console.log(r.totals,r.effects,r.labels);
}

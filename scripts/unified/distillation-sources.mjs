// The examiner alone reads these historical decisions. Validate against
// the open roster and old full hashes before making any selection.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registry,openCode} from './discovery-roster.mjs';
import {intact,nativeDir,verifyIntact} from './intact-seals.mjs';
import {check,digest,read,save} from './harness.mjs';
export const reference='docs/unified/evidence/U722b-intact.json.gz';
export const ledger='docs/unified/evidence/U769a-sources.json.gz';
const sum=(xs,f)=>xs.reduce((s,t)=>s+f(t),0);
function decisions(receipt){
  const journey=receipt.unified.decisions;
  assert.equal(journey.length,receipt.steps.length);
  return journey.map((d,i)=>{
    const step=receipt.steps[i];
    const {outcome}=d;
    assert.equal(d.ticket,'solo/'+(i+1));
    const q=d.modeling?.question;
    if(!q){
      assert(['undo','reset'].includes(step.action));
      return {host:step.action,outcome,claims:[]};
    }
    const seen=new Map((d.modelReceipt?.observed??[]).map(t=>[t.id,t]));
    assert.equal(seen.size,q.hypotheses.length);
    assert.equal(seen.size,new Set(q.hypotheses.map(t=>t.id)).size);
    const claims=q.hypotheses.map(x=>{
      const t=seen.get(x.id);
      assert(t);
      assert.equal(t.matched,t.actual==null?null:JSON.stringify(x.expect)===JSON.stringify(t.actual));
      return {relation:x.relation,expect:x.expect,actual:t.actual,matched:t.matched,
        ...x.intended&&{intended:true},...x.projection&&{projection:true}};
    });
    assert.match(q.relation,/^[a-zA-Z]+$/);
    return {relation:q.relation,choices:q.alternatives,condition:q.condition?.name,outcome,claims};
  });
}
export function extract(root){
  const h=read(reference);
  verifyIntact(h);
  const rows=registry.map(({code})=>{
    const origin=openCode(code);
    assert.equal(origin.rights,'development-native');
    const r=h.run.records.find(t=>t.code===code);
    const seal=h.seals.find(t=>t.code===code);
    const {receipt,sha256}=read(join(nativeDir(root),code+'.json.gz'));
    assert.equal(sha256,digest(receipt));
    assert.equal(receipt.code,code);
    assert.equal(receipt.policy,intact);
    assert.equal(receipt.view,'native');
    assert.equal(receipt.source,r.source);
    assert.equal(digest(receipt.steps),r.hash);
    assert.equal(digest(receipt.unified.decisions),seal.decisions);
    assert.equal(digest(receipt.unified.decisions.map(d=>d.modeling?.question)),seal.questions);
    return {code,steps:r.hash,decisions:seal.decisions,events:decisions(receipt)};
  });
  return {version:1,source:h.run.manifest.source,rows};
}
export function attribution(data){
  const h=read(reference);
  verifyIntact(h);
  assert.equal(data.version,1);
  assert.equal(data.source,h.run.manifest.source);
  assert.deepEqual(data.rows.map(t=>t.code),registry.map(t=>t.code));
  const rows=data.rows.map(t=>{
    const {code,events}=t;
    openCode(code);
    const r=h.run.records.find(v=>v.code===code);
    check(r);
    const seal=h.seals.find(v=>v.code===code);
    assert.equal(t.steps,r.hash);
    assert.equal(t.decisions,seal.decisions);
    assert.equal(events.length,seal.count);
    for(const [i,d]of events.entries()){
      const step=r.steps[i];
      if(d.host){
        assert.equal(d.host,step.action);
        assert.equal(d.outcome,'restored');
        assert(!d.relation&&!d.claims.length);
        continue;
      }
      assert.match(d.relation,/^[a-zA-Z]+$/);
      const win=r.steps[i+1]?.level>step.level||i===events.length-1&&r.finished;
      const ok=d.claims.some(x=>x.matched===true),no=d.claims.some(x=>x.matched===false);
      assert.equal(d.outcome,win?'credit':no?'refuted':ok?'confirmed':'unresolved');
      for(const x of d.claims)
        assert.equal(x.matched,x.actual==null?null:JSON.stringify(x.expect)===JSON.stringify(x.actual));
    }
    const counts=[...Map.groupBy(events,t=>t.relation??t.host)].map(([relation,items])=>({
      relation,times:items.length,first:events.indexOf(items[0])+1,credits:items.filter(x=>x.outcome==='credit').length
    }));
    return {code,counts};
  });
  const episodes=data.rows.flatMap(t=>t.events);
  const claims=episodes.flatMap(t=>t.claims);
  const stats=xs=>({true:xs.filter(x=>x.matched===true).length,
    false:xs.filter(x=>x.matched===false).length,unknown:xs.filter(x=>x.matched==null).length});
  const questions=episodes.filter(t=>t.relation);
  const mixed=questions.filter(t=>t.outcome==='refuted'&&t.claims.some(x=>x.matched===true)).length;
  return {rows,commands:episodes.length,questions:questions.length,predictions:claims.length,
    links:sum(rows,t=>t.counts.filter(x=>!['undo','reset'].includes(x.relation)).length),
    unique:new Set(questions.map(t=>t.relation)).size,
    general:stats(claims),intent:stats(claims.filter(t=>t.intended)),
    mixed,verdicts:Object.fromEntries([...Map.groupBy(episodes,t=>t.outcome)].map(([k,a])=>[k,a.length]))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,out=ledger]=process.argv.slice(2);
  const source=input?extract(input):read(out);
  const {rows,...info}=attribution(source);
  if(input){
    if(!existsSync(out))save(out,source);
    assert.equal(digest(source),digest(read(out)));
  }
  console.log(digest(source),info);
}

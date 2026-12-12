// Cross-check every formerly white field from two immutable native runs.
// Read paths containing *-review.json.gz, never install the computed digests.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const [p10,p11]=process.argv.slice(2);
const json=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const load=name=>JSON.parse(gunzipSync(readFileSync(name)));
const summary=json('summary.json'),registry=json('../../../../src/sic/exact-field-reviews.json');
const sha=[json('../pass-10/source.json').sha,json('source.json').sha];
const canon=(r,x)=>{
  const session=r.choice.capturedAt.observationRef.split(':epoch:')[0];
  return JSON.stringify(x,(_,v)=>typeof v==='string'&&v.startsWith(session+':epoch:')?v.slice(session.length):v);
};
const hash=(r,field,clause)=>createHash('sha256').update(canon(r,[
  'exact-field.v1',r.game,field,r.choice,clause,r.composed[field],r.legacy[field],
  field==='result'?r.receipt.nativeCheck.observationRef:null
])).digest('hex');
const losses=json('../pass-8/summary.json');
const results={};
function inspect(game,t){
  const ids=['historicMissing','historicRestored','lostSame','lostEdited'];
  if(!ids.some(k=>t[k].some(ns=>ns.length)))return;
  const data=[p10,p11].map((folder,i)=>{
    const q=load(join(folder,game+'-review.json.gz'));
    assert.equal(q.sourceSha,sha[i]);
    assert.equal(q.sourceDirty,false);
    assert.equal(q.game,game);
    const certs=load(new URL((i?'':'../pass-10/')+'certificates/'+game+'.json.gz',import.meta.url));
    return {rows:q.rows,certs:new Map(certs.map(c=>[c.sequence+'/'+c.field,c]))};
  });
  for(const type of ids)for(const [k,ns] of t[type].entries())for(const n of ns){
    const field=['reason','expectation','result'][k];
    const [a,b]=data.map(({rows,certs})=>{
      const r=rows[n-1],cert=certs.get(n+'/'+field);
      assert.equal(r.sequence,n);
      const clauses=field==='result'?r.clauses.result:[r.clauses[field]];
      const match=clauses.find(c=>hash(r,field,c)===cert.signature);
      assert.ok(match,game+' '+n+' '+field);
      return {r,cert,match};
    });
    const admission=registry[game][field][n-1];
    assert.ok(admission);
    assert.equal(a.r.beforeSha256,b.r.beforeSha256);
    assert.equal(a.r.afterSha256,b.r.afterSha256);
    assert.equal(a.r.legacy[field],b.r.legacy[field]);
    const historical=type.startsWith('historic');
    assert.equal(a.cert.signature===admission,!historical);
    assert.equal(b.cert.signature===admission,type==='historicRestored');
    const changes=Object.keys({...a.r.choice,...b.r.choice}).filter(key=>
      canon(a.r,a.r.choice[key])!==canon(b.r,b.r.choice[key]));
    const text=a.r.composed[field]===b.r.composed[field]?'same':'changed';
    if(!historical)assert.equal(text==='same',type==='lostSame');
    const recent=losses[game].lostSame[k].includes(n)||losses[game].lostEdited[k].includes(n);
    const earlier=losses[game].historicMissing[k].includes(n);
    assert.equal(Number(recent)+Number(earlier),Number(historical));
    const key=[historical?(recent?'P8':'P1-P7'):'P11',game,field,text,changes.join('+')||'same',
      canon(a.r,a.match)===canon(b.r,b.match)?'same':'changed'].join('/');
    (results[key]??=[]).push(n);
  }
}
for(const [g,t] of Object.entries(summary))inspect(g,t);
assert.equal(Object.values(results).flat().length,1935+json('totals.json').lostSame+json('totals.json').lostEdited);
console.log(JSON.stringify(results));

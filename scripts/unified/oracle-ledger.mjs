// Offline result ledger. Recompute the verdict from the design and receipt.
// A credit difference is a statement about these action sequences alone.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { digest, read } from './harness.mjs';
import { checkPair, folder } from './oracle-archive.mjs';
const {games}=read(folder+'sources.json');
const [, , mode='--check', input] = process.argv;
const target=folder+'trials.json';
const build=mode==='--write';
assert(build || mode==='--check');
const prior=build?null:read(target);
const codes=readdirSync(folder+'cases').map(file=>file.replace(/\.json$/,'')).sort();
const total={games:codes.length,variants:0,predictCredit:0,credit:0,noCredit:0,agrees:0,contradicts:0,unavailable:0};
const records={};
const failures=[];
for(const c of codes){
  const doc=read(folder+'cases/'+c+'.json');
  assert(doc.trialInference?.length>45,c+' missing interpretation');
  const d=input?read(join(input,c+'.json')):prior.records[c];
  assert(d&&d.code===c&&d.trace===games[c].traceSHA256,c);
  assert(d.rows.length&&d.rows.length===doc.probes.length,c);
  const seen=new Set();
  for(const [i,r] of d.rows.entries()){
    const p=doc.probes[i],what=c+'/'+(i+1),v=r.changed;
    const result=checkPair(r,p,i,what);
    assert(doc.reviews[p.review-1]?.levels.includes(p.level),what);
    const key=digest([p.level,p.edits,p.control]);
    assert(!seen.has(key),what); seen.add(key);
    total.variants++;
    if(p.predict)total.predictCredit++;
    if(result!=='unavailable')total[v.credit?'credit':'noCredit']++;
    if(result!=='agrees')failures.push(what);
    total[result]++;
  }
  records[c]=d;
}
const data={total,failures,records};
if(build)writeFileSync(target,'{\n  "total": '+JSON.stringify(total)+',\n  "failures": '+JSON.stringify(failures)+',\n  "records": {\n'+codes.map(c=>'    "'+c+'": '+JSON.stringify(records[c])).join(',\n')+'\n  }\n}\n');
else assert.equal(digest(data),digest(prior));
console.log(total,failures);

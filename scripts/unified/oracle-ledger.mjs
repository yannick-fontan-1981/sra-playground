// Offline result ledger. Recompute the verdict from the design and receipt.
// A credit difference is a statement about these action sequences alone.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { digest, read } from './harness.mjs';
const folder='docs/unified/distillation/';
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
    const p=doc.probes[i],what=c+'/'+(i+1),base=r.reference,v=r.changed;
    assert.equal(r.probe,i+1,what);
    assert.equal(r.design,digest(p),what);
    assert.equal(typeof p.predict,'boolean',what);
    assert(doc.reviews[p.review-1]?.levels.includes(p.level),what);
    const key=digest([p.level,p.edits,p.control]);
    assert(!seen.has(key),what); seen.add(key);
    assert.equal(base.credit,true,what);
    assert.equal(base.reason,'credit',what);
    assert.equal(v.prior,base.prior,what);
    assert.equal(v.credit,v.reason==='credit',what);
    assert.equal(r.prefix,base.prior+p.edits[0][0]-1,what);
    assert.equal(v.planned,base.planned+p.edits.reduce((n,e)=>n+e.length-2-e[1],0),what);
    assert(v.count<=v.planned&&base.count<=base.planned,what);
    assert.notEqual(v.trajectory,base.trajectory,what);
    assert([r.common,base.trajectory,v.trajectory,base.final,v.final].every(x=>/^[0-9a-f]{64}$/.test(x)),what);
    const result=v.reason==='unavailable'?'unavailable':v.credit===p.predict?'agrees':'contradicts';
    assert.equal(r.result,result,what);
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

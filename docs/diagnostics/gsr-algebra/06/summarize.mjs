import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const {campaigns,limits,reserved} = JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
const read = path=>readFileSync(path,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
const total=(xs,key)=>xs.reduce((n,x)=>n+(x[key]??0),0);
function report(file,code){
  const [run,...extra]=read(file);
  assert.equal(extra.length,0);
  assert.equal(run.code,code);
  assert.equal(run.target,campaigns[code]);
  const rows=read(file+'.public');
  assert.equal(rows[0].before.level,1);
  assert.equal(run.actions,rows.length);
  assert.equal(run.authority,run.actions);
  assert.equal(new Set(rows.map(t=>t.id)).size,rows.length);
  assert.ok(rows.every(t=>(t.lookups??0)<=limits.history && (t.branches??0)<=limits.nodes));
  const numbers={};
  for(const t of rows) numbers[t.status]=(numbers[t.status]??0)+1;
  const direct=rows.filter(t=>t.direct!==undefined && t.actual!==undefined);
  const novel=rows.filter(t=>t.novel && t.status==='confirmed' && t.actual!=='[0,0]');
  const levels=[...new Set(novel.map(t=>t.before.level))];
  const errors=rows.filter(t=>t.status==='contradicted' && (t.direct===undefined || t.direct===t.actual)).length;
  const trace=createHash('sha256');
  for(const {id,observationRef,before,after,...measure} of rows)
    trace.update(JSON.stringify([before.level,measure]));
  return {code,levels:run.levels,actions:run.actions,reason:run.reason,trajectory:run.trace,
    measures:trace.digest('hex'),numbers,exact:direct.length,exactErrors:direct.filter(t=>t.actual!==t.direct).length,
    novelMoves:novel.length,novelLevels:levels,additionalErrors:errors,
    firstNovel:novel[0]?.observationRef,episodes:total(rows,'lookups'),models:total(rows,'models'),branches:total(rows,'branches')};
}
const [dir,...codes]=process.argv.slice(2);
for(const code of codes.length?codes:Object.keys(campaigns)) {
  const result=report(join(dir,code),code);
  if(code===reserved.code) {
    const reference=report(join(dir,'reference-'+code),code);
    result.conserved=result.trajectory===reference.trajectory && result.actions===reserved.actions &&
      result.levels===reserved.levels && result.measures===reference.measures;
    result.transfer=result.conserved && result.novelLevels.length>=2 && result.additionalErrors===0;
  }
  console.log(JSON.stringify(result));
}

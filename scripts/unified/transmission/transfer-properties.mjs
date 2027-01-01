// Exam room only. Verify the existence of independent changes on a
// common carrier, and a projected secondary displacement followed by
// its public measurement. No map, palette or placement is exported.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from '../harness.mjs';
import {path,auditSources} from './faculty.mjs';
import {proposals} from './extract.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const addition='docs/unified/instruction/properties.json';
export const evidence='docs/unified/evidence/U855a-properties.json.gz';

function features(value){
  const cells=value.split('/')[1].split(',').map(Number);
  return {figure:cells.map(v=>+(v>=0)).join(''),inks:[...new Set(cells.filter(v=>v>=0))].sort()};
}
export function examine(sources){
  const list=auditSources(sources),cases=[];
  for(const [s,{code,forecasts}]of list.entries()){
    const edits=[],secondary=[];
    const q=sources[s].questions;
    for(const [i,f]of forecasts.entries()){
      const a=q[i].calculation,b=q[i+1]?.calculation;
      if(q[i].relation!=='transformation'||!a)continue;
      for(const change of a.shifts??[]){
        if(change.after!==1||!change.discriminating||!change.earlier)continue;
        const observed=f.claim.claims?.find(t=>t.relation==='projectedLanding'&&t.matched);
        if(!observed||digest(observed.actual)!==digest(change.to))continue;
        if(digest(change.from)===digest(change.to))continue;
        secondary.push({at:f.at,level:f.level,alternatives:change.alternatives?.length,
          joint:f.claim.outcome,matched:observed.matched});
      }
      if(!a.contact||!a.before||!b?.before||b.id!==a.id||f.level!==forecasts[i+1]?.level||
        !f.comparison.revised)continue;
      const x=features(a.before),y=features(b.before);
      edits.push({at:f.at,level:f.level,shape:x.figure!==y.figure,
        palette:digest(x.inks)!==digest(y.inks),confirmed:f.comparison.agreement});
    }
    const sameLevel=edits.some(t=>t.shape&&!t.palette&&edits.some(u=>
      t.level===u.level&&u.palette&&!u.shape));
    cases.push({code,sameLevel,secondary,edits});
  }
  assert(cases.some(t=>t.sameLevel&&t.secondary.length));
  const base=proposals().map(t=>Object.values(t.proposition));
  const lessons=clauses([...base,['action','replacement'],['continuation','free-space']]);
  return {cases,lessons,source:digest(sources),bytes:Buffer.byteLength(JSON.stringify(lessons)),
    checksum:digest(lessons),derivation:'conversion-by-developer'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const before=performance.now(),cpu=process.cpuUsage();
  const {lessons,...result}=examine(sources);
  const duration=performance.now()-before,spent=process.cpuUsage(cpu);
  if(process.argv[2]==='--write'){
    assert(!existsSync(evidence)&&!existsSync(addition));
    save(evidence,{result,duration,cpuUs:spent.user+spent.system});
    save(addition,lessons);
  }
  assert.deepEqual(read(evidence).result,result);
  assert.deepEqual(read(addition),lessons);
  console.log(result.checksum,result.bytes,duration,result.cases.map(t=>[t.code,t.edits.length,t.secondary.length]));
}

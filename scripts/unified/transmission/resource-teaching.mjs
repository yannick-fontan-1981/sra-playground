// Only the examiner sees instructor hypotheses and historical removals.
// Expose no names, palettes, solutions or concrete attribute mappings.
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {inspect,path} from './inquiry-faculty.mjs';
import {relations} from './surfaces.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const target='docs/unified/instruction/resources.json';
const asset='docs/unified/evidence/U868a-resources.json.gz';
export function derive(sources){
  const dossier=inspect(sources);
  const cases=dossier.map(({code,h,k,groups,forecasts},i)=>{
    const sessions=[],r=sources[i];
    for(const [j,a] of r.questions.entries()){
      const x=a?.inference;
      if(!x?.full||!x?.guess?.length)continue;
      const response=r.questions[j+1]?.inference;
      const feedback=response?.previous?.evidence;
      const end=forecasts[j+1]?.level!==forecasts[j].level;
      sessions.push({at:j+1,level:forecasts[j].level,renewable:x.reusable,
        slots:x.guess.length,kinds:new Set(x.guess).size,
        alternatives:x.possible??null,end,
        localized:!end&&feedback?.length===x.guess.length,
        signs:end?null:new Set(feedback??[]).size,
        after:end?null:response?.possible??null});
    }
    return {code,h,k,sessions,loss:groups.find(x=>x.relation==='binding')?.withdrawal?.lost??null};
  });
  assert(cases.some(t=>!t.sessions.length));
  assert(cases.some(t=>t.loss>0&&t.sessions.some(x=>x.renewable&&x.slots>x.kinds)&&
    t.sessions.some(x=>!x.renewable&&x.localized&&x.after>0)));
  const lessons=clauses([...relations.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['allocation','localized'],['availability','reanchor']]);
  return {lessons,result:{origin:'explicit',cases,hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const t=performance.now(),{lessons,result}=derive(sources),ms=performance.now()-t;
  if(process.argv.includes('--write')){
    assert(!existsSync(target)&&!existsSync(asset));
    save(target,lessons);save(asset,{ms,result});
  }
  assert.deepEqual(read(target),lessons);assert.deepEqual(read(asset).result,result);
  console.log(result.hash,result.bytes,result.cases.map(t=>[t.code,t.sessions.length,t.loss]));
}

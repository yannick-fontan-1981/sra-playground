// Explicit conversion. This process sees the instructor. The child can
// read only the separately admitted vocabulary and closed declarations.
// In particular no empirical parameter or sign is fitted into the payload.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync,readFileSync} from 'node:fs';
import {read,digest,save} from '../harness.mjs';
import {path,auditSources} from './faculty.mjs';
import {clauses,validateLessons} from '../../../src/gsa/knowledge/common/lesson-contract.mjs';

export const receipt='docs/unified/evidence/U852a-conversion.json.gz';
export const location='docs/unified/instruction/initial.json';
const size=x=>Buffer.byteLength(JSON.stringify(x));
const equal=(x,y)=>digest(x)===digest(y);
function projections(rows){
  const records=[];
  for(const {q,forecast:f}of rows){
    const h=q.inference;
    if(h?.law!=='contributions'||h.kind!=='relations'||!h.contributions)continue;
    const {observed,values,projection,projected,contributions:{total,inputs}}=h;
    const changed=values.flatMap((v,i)=>v===projected[i]?[]:[i]);
    const predicted=observed.map((_,j)=>inputs.reduce((a,t,i)=>a+t[j]*(changed.includes(i)?-1:1),0));
    assert.equal(values.length,inputs.length);
    assert.equal(total.length,observed.length);
    const fits=reduce=>equal(total.map(reduce),observed)&&equal(predicted.map(reduce),projection);
    records.push({at:f.at,changed:changed.length,affected:observed.filter((t,j)=>t!==projection[j]).length,
      binary:changed.every(i=>values[i]+projected[i]===1),
      opposite:inputs.every(t=>t.reduce((s,v)=>s+v,0)===0),
      accounted:equal(total,total.map((_,j)=>inputs.reduce((s,t)=>s+t[j],0))),
      sum:fits(x=>x),direction:fits(Math.sign),observed:f.comparison.remote,local:f.comparison.projected});
  }
  return records;
}
function transformations(rows){
  const contacts=[],agreements=new Map();
  for(const {q,forecast:f}of rows){
    const c=q.calculation;
    if(q.relation!=='transformation'||!c?.contact)continue;
    const {revised,agreement,specific,aligned}=f.comparison;
    const key=JSON.stringify([f.level,c.contact,c.station,c.display]);
    const previous=agreements.get(key);
    const independent=!!previous&&previous.aligned===false&&previous.revised===true;
    const item={at:f.at,other:!equal(c.display,c.station),revised,agreement,specific,aligned,
      reentered:independent,previous:previous?.at??null};
    contacts.push(item);agreements.set(key,item);
  }
  return contacts;
}

// Only licensed general hypotheses are written. The checks below prevent
// claiming conversion from a mechanism which was never effective in H.
// The primitive vocabulary and the proposed abstractions are human work.
export function convert(sources){
  const list=auditSources(sources);
  const analysis=list.map(({code,forecasts,groups,h},i)=>{
    const pairs=forecasts.map((forecast,j)=>({forecast,q:sources[i].questions[j]}));
    const dependent=groups.filter(t=>t.withdrawal?.remaining===0&&t.withdrawal.lost>0)
      .map(t=>t.relation);
    return {code,provenance:h,dependent,contacts:transformations(pairs),vectors:projections(pairs)};
  });
  const from=analysis.find(t=>t.code==='LS20'),linked=analysis.find(t=>t.code==='CATR');
  assert(from.dependent.includes('transformation'));
  assert(linked.dependent.includes('contributions'));
  assert(from.contacts.some(t=>t.reentered&&t.other&&t.agreement&&t.specific&&t.aligned));
  const vectors=linked.vectors;
  assert(vectors.some(t=>t.sum&&t.direction&&t.observed));
  assert(vectors.some(t=>!t.sum&&t.direction&&t.observed));
  assert(vectors.every(t=>t.binary&&t.changed===1&&t.opposite&&t.accounted));
  const declared=clauses([
    ['correspondence','same-endpoints'],['expression','relative-axis'],
    ['aggregation','sum'],['aggregation','direction'],['intervention','reverse'],
    ['equivalence','quotient'],['action','symmetry'],['recurrence','reenter']
  ]);
  const lessons=validateLessons(declared);
  const bytes={questions:size(sources),declarations:size(lessons),
    validator:readFileSync('src/gsa/knowledge/common/lesson-contract.mjs').length,
    orderedActions:size(sources.map(t=>t.questions.map(q=>q.steps?.[0]??null)))};
  return {analysis,bytes,lessons,authority:'explicitly-supplied',checksum:digest(lessons)};
}
export function proposals(){
  const lessons=validateLessons(read(location));
  assert.equal(digest(lessons),read(receipt).checksum);
  return lessons;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const start=performance.now(),cpu=process.cpuUsage();
  const {lessons,...result}=convert(sources);
  const duration=performance.now()-start,cost=process.cpuUsage(cpu);
  if(process.argv[2]==='--write'){
    assert(!existsSync(receipt)&&!existsSync(location));
    save(receipt,{result,duration,cpuUs:cost.user+cost.system,checksum:result.checksum});
    save(location,lessons);
  }
  assert.deepEqual(proposals(),lessons);
  assert.equal(digest(read(receipt).result),digest(result));
  console.log(result.bytes,result.checksum,Math.round(duration));
}

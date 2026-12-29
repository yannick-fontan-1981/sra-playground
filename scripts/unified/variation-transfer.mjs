// Cross-question controls for structural analogy. The observed program
// and all 99 neighbours from its question are removed from the library.
// This is a constructed test. Similar structures remain in the other
// questions. No native trajectory is read or used to choose a criterion.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {measurements,indexExperiments,transfer} from '../../src/gsa/factors/variations/analogy.mjs';
import {questions} from '../../src/gsa/factors/variations/collection.mjs';

const totals=()=>({experiments:0,nonconstant:0,quantitative:0,entries:0,uniform:0,withoutMatch:0,
  issued:0,projections:0,contained:0,alone:0,uniqueRight:0,first:0,additive:0,
  firstOnly:0,additiveOnly:0,neither:0,both:0,outOfRange:0,novelRight:0});
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export function ask(table,values,skip){
  const known=values.filter((_,i)=>i!==skip);
  assert.equal(values[skip],null);
  if(new Set(known).size===1)return {uniform:true};
  const candidates=transfer(table,values,skip).map(t=>t.value);
  const anchor=values[skip^1];
  candidates.sort((a,b)=>Math.abs(a-anchor)-Math.abs(b-anchor)||a-b);
  return {candidates,additive:values[skip^1]+values[skip^2]-values[skip^3]};
}
export function score(counts,question,values,actual){
  counts.entries++;
  if(question.uniform){counts.uniform++;return}
  const {candidates,additive}=question;
  if(!candidates.length){counts.withoutMatch++;return}
  const first=candidates[0]===actual,baseline=additive===actual,contained=candidates.includes(actual);
  counts.issued++;counts.projections+=candidates.length;
  counts.contained+=Number(contained);counts.alone+=Number(candidates.length===1);
  counts.uniqueRight+=Number(contained&&candidates.length===1);
  counts.first+=Number(first);counts.additive+=Number(baseline);
  counts[first?baseline?'both':'firstOnly':baseline?'additiveOnly':'neither']++;
  if(!values.includes(actual)){
    counts.outOfRange++;
    counts.novelRight+=Number(first);
  }
}
export function audit({sizes=[2,3,4,5,6,7,8]}={}){
  const rows={},perQuestion=questions.map(()=>totals());
  // Each channel gets four independent masks. The laboratory applies
  // a fixed affine change of units, including translation, whether the
  // missing reading was the largest, the smallest or intermediate.
  for(const size of sizes){
    const all=measurements(size);
    for(const [i,axis] of questions.entries()){
      const table=indexExperiments(all.filter(t=>t.axis!==axis));
      const counts=perQuestion[i];
      for(const {id,channels}of all.filter(t=>t.axis===axis)){
        const record=rows[id]??={axis,perSize:[]};
        const results=[];
        const metrics=channels.filter(t=>!t.nominal);
        if(size===sizes[0]){
          counts.experiments++;
          counts.nonconstant+=Number(channels.length>0);
          counts.quantitative+=Number(metrics.length>0);
        }
        for(const {field,series} of metrics){
          const readings=series.map(t=>1000000+3*t);
          assert(readings.every(t=>Number.isSafeInteger(t)&&t>=0));
          const predictions=[];
          for(let k=0;k<4;k++){
            const visible=readings.map((t,i)=>i===k?null:t);
            const q=ask(table,visible,k);
            predictions.push(q);
            score(counts,q,visible,readings[k]);
          }
          results.push({field,readings,predictions});
        }
        record.perSize.push({size,results});
      }
    }
  }
  const total=totals();
  for(const t of perQuestion)for(const k of Object.keys(t))total[k]+=t[k];
  assert.equal(total.entries,total.issued+total.withoutMatch+total.uniform);
  assert.equal(total.issued,total.firstOnly+total.additiveOnly+total.neither+total.both);
  assert.equal(total.issued,total.first+total.additiveOnly+total.neither);
  return {scope:'artificial cross-question transfer, first analogue against addition on issued controls',
    estimates:'known laboratory scale, alternate readings, no reuse of prior successes or unknown frame',
    sizes,total,perQuestion,rows};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  if(mode)assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-structure.json.gz';
  const report=audit();
  if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(report)),{flag:'wx'});
  else if(mode==='--check')assert.deepEqual(JSON.parse(gunzipSync(readFileSync(path))),report);
  else assert.equal(mode,undefined);
  console.log(JSON.stringify({total:report.total,signature:hash(report)}));
}

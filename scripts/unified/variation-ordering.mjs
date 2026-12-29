// Compare priors under the same artificial masks, without inspecting a
// native miss. These figures are a development benchmark, not a blind
// claim about generalization, because the controls inspired our ranking.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {questions} from '../../src/gsa/factors/variations/collection.mjs';
import {measurements,indexExperiments,transfer,elementary,rankMeasurements} from '../../src/gsa/factors/variations/analogy.mjs';
const summary=()=>({asked:0,novel:0,copy:0,median:0,additive:0,simple:0,ranked:0,earned:0,lost:0,
  addedAnswer:0,novelCopy:0,novelMedian:0,novelAdditive:0,novelSimple:0,novelRanked:0});
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function score(t,inference,actual){
  const {novel,copy,median,additive,simple,ranked,independent}=inference;
  t.asked++;t.novel+=Number(novel);
  t.addedAnswer+=Number(independent);
  for(const [name,value] of Object.entries({copy,median,additive,simple,ranked})){
    const right=value===actual;
    t[name]+=Number(right);
    t['novel'+name[0].toUpperCase()+name.slice(1)]+=Number(novel&&right);
  }
  t.earned+=Number(ranked===actual&&simple!==actual);
  t.lost+=Number(ranked!==actual&&simple===actual);
}
export function compareScales({sizes=[2,3,4,5,6,7,8]}={}){
  const byQuestion=questions.map(()=>summary()),total=summary(),ledger=createHash('sha256');
  const rows={};
  for(const size of sizes){
    const data=measurements(size);
    for(const [i,axis] of questions.entries()){
      const table=indexExperiments(data.filter(t=>t.axis!==axis));
      for(const row of data)if(row.axis===axis){
        const t=rows[row.id]??=summary();
        for(const {field,series,nominal} of row.channels){
          if(nominal)continue;
          const shifted=series.map(n=>3*n+1000000);
          for(let cell=0;cell<4;cell++){
            const values=shifted.map((v,k)=>k===cell?null:v);
            const candidates=transfer(table,values,cell);
            if(!candidates.length)continue;
            const ranking=rankMeasurements(candidates,values,cell);
            const first=ranking[0];
            const predictions={...elementary(values,cell),copy:values[cell^1],ranked:first.value,independent:!first.answer};
            const actual=shifted[cell],novel=!values.includes(actual);
            for(const bucket of [t,total,byQuestion[i]])score(bucket,{...predictions,novel},actual);
            ledger.update(JSON.stringify([row.id,field,size,cell,values,predictions,actual]));
          }
        }
      }
    }
  }
  assert.equal(total.ranked-total.simple,total.earned-total.lost);
  const deltas=Object.values(rows).map(t=>t.ranked-t.simple);
  return {scope:'constructed cross-question ranking under correlated masks, not a hidden environment',
    sizes,total,byQuestion,rows,better:deltas.filter(n=>n>0).length,worse:deltas.filter(n=>n<0).length,
    digest:ledger.digest('hex')};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  if(mode)assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-ordering.json.gz';
  const result=compareScales();
  if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(result)),{flag:'wx'});
  else if(mode==='--check')assert.deepEqual(JSON.parse(gunzipSync(readFileSync(path))),result);
  else assert.equal(mode,undefined);
  console.log(JSON.stringify({total:result.total,better:result.better,worse:result.worse,sha:hash(result)}));
}

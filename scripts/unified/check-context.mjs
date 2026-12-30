import assert from 'node:assert/strict';
import {digest,evidence,read,save} from './harness.mjs';
import {simpleComparisons} from '../../src/gsa/factors/scoped-forecast.mjs';

export function evaluate(observations){
  const trace=[],counts={},histories=new Map();
  const fields=['conditional','first','recent','majority','exact'];
  for(const k of fields)counts[k]={right:0,wrong:0,open:0};
  for(const {index,responses}of observations){
    const forecasts=responses.map(({scope,features})=>{
      const history=histories.get(scope)??[];
      const {result,strict}=simpleComparisons(history,features);
      return {scope,features,past:history.length,
        result:Object.fromEntries(fields.map(k=>[k,result[k]??null])),strict};
    });
    const priorProof=digest(forecasts);
    for(const [j,{scope,features,answer}]of responses.entries()){
      assert.equal(scope,forecasts[j].scope);
      for(const k of fields){
        const choice=forecasts[j].result[k];
        counts[k][choice===null?'open':choice===answer?'right':'wrong']++;
      }
      if(!histories.has(scope))histories.set(scope,[]);
      histories.get(scope).push({features,answer});
    }
    trace.push({index,priorProof,forecasts,observed:responses.map(t=>t.answer)});
  }
  return {counts,trace};
}
export function main(){
  const source=read(evidence+'U542b-contests.json');
  assert.equal(digest(source.observations),source.proof);
  const result=evaluate(source.observations);
  const report={parent:source.proof,proof:digest(result),
    protocol:digest(read(evidence+'U542a-protocol.json')),...result};
  if(process.argv.includes('--save'))save(evidence+'U542c-scope.json',report);
  console.log(report.counts);
  for(const row of report.trace)console.log(row.index,...row.forecasts.map((t,i)=>
    [t.scope,t.result.conditional,row.observed[i],t.strict.status,t.strict.rules.length]));
}
if(import.meta.main)main();

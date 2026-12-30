// Retrospective, anonymous inventory. Count a parameter once per contract
// occurrence. A compatible declaration can suggest a producer. It does not
// establish an actual flow of values between programs or an executing plan.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {bindings} from '../../src/gsa/factors/variable-arguments.mjs';
import {read,save,digest,evidence} from './harness.mjs';

const distinct=list=>[...new Set(list)];
const count=list=>Object.fromEntries(distinct(list).sort().map(k=>[k,list.filter(x=>x===k).length]));
const frozen=['docs/unified/distillation/widening.json','src/gsa/factors/variable-arguments.mjs','src/gsa/factors/relation-signatures.mjs'];
export function anonymous(lib){
  return lib.map(({from,to,formula,method})=>({from,to,formula,method}));
}
export function inventory(contracts){
  const items=bindings(contracts);
  const rows=items.map(({input,output,settings,inquiry,contract},i)=>({
    id:'W'+String(i+1).padStart(3,'0'),input,output,model:contract.formula,principle:contract.method,
    arguments:settings.map(({argument,type,sources})=>({argument,type,possible:sources.length})),
    inquiry:inquiry.map(({argument,kind})=>({argument,kind})),
    next:distinct(items.flatMap((t,j)=>i!==j&&t.input===output?[t.input]:[]))
  }));
  const inputs=rows.flatMap(r=>r.arguments),questions=rows.flatMap(r=>r.inquiry);
  const sources=rows.filter(r=>r.output==='offer/set');
  return {scope:'Historical abstract operators only. Settings and questions are counted per contract. No runtime, semantic, completeness or transfer claim.',
    contracts:rows.length,formulas:distinct(rows.map(r=>r.model)).length,methods:distinct(rows.map(r=>r.principle)).length,
    settings:{all:inputs.length,withFormat:inputs.filter(t=>t.type).length,withoutFormat:inputs.filter(t=>!t.type).length,
      withSuggestedSource:inputs.filter(t=>t.possible).length,
      modelsWithSuggestion:rows.filter(t=>t.arguments.some(v=>v.possible)).length,
      unresolved:count(rows.flatMap(t=>t.arguments.filter(v=>!v.type).map(v=>t.model+'/'+v.argument)))},
    inquiry:{all:questions.length,kinds:count(questions.map(t=>t.kind)),
      withVariable:rows.filter(t=>t.inquiry.some(v=>v.kind==='reasoning')).length,
      arguments:count(questions.filter(v=>v.kind==='reasoning').map(v=>v.argument))},
    offered:{producers:sources.map(t=>t.id),directConsumers:rows.filter(t=>t.input==='offer/set').map(t=>t.id),
      explicitSettings:inputs.filter(t=>t.type==='offer/set').length},rows};
}
export function seal(){
  const prior=read(evidence+'U423d-comparison.json').gsa.source;
  assert.match(prior,/^[a-f0-9]{40}$/);
  const blobs=Object.fromEntries(frozen.map(filename=>{
    const id=rev=>execFileSync('git',['rev-parse',rev+':'+filename],{encoding:'utf8'}).trim();
    assert.equal(id(prior),id('HEAD'));
    return [filename,id(prior)];
  }));
  const contracts=anonymous(read(frozen[0]));
  return {prior,blobs,input:digest(contracts),...inventory(contracts)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=seal();
  const {rows,...summary}=result;
  console.log(JSON.stringify(summary));
  if(process.argv[2])save(process.argv[2],result);
}

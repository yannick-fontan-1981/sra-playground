import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {designs,trial} from './transport-lab.mjs';
import {scenarios} from './transport-contrast.mjs';
import {save,read,evidence,digest} from './harness.mjs';

export function pairedTests(conditions){
  const results=conditions.map(t=>({standard:trial(t,true),contrast:trial(t,{contrast:true})}))
    .filter(x=>x.standard);
  const collect=k=>Object.fromEntries(Object.keys(results[0][k])
    .map(f=>[f,results.reduce((n,t)=>n+t[k][f],0)]));
  return {cases:results.length,excluded:conditions.length-results.length,design:digest(conditions),
    outcomes:digest(results),standard:collect('standard'),contrast:collect('contrast'),
    gains:results.filter(t=>!t.standard.won&&t.contrast.won).length,
    losses:results.filter(t=>t.standard.won&&!t.contrast.won).length};
}
export function measure(){
  return {scope:'both synthetic sets belong to development after error analysis',
    original:pairedTests(designs()),extended:pairedTests(scenarios())};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=measure();console.log(JSON.stringify(r));
  const f=evidence+'U359b-contrasts.json';
  if(process.argv.includes('--save'))save(f,r);
  else assert.deepEqual(read(f),r);
}

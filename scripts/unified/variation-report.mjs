// Standalone, offline development report. No external service, no
// publication and no writing to the autonomous agent's memory.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {subjects,questions,patterns,lawTest} from './variation-book.mjs';
import {census} from './directed-census.mjs';
import {catalogue,shortlist} from './variation-selection.mjs';
import {axes,criteria} from './variation-book.mjs';
import {requirements} from './variation-feasibility.mjs';
import {linkedExperiment,measureCorrespondence} from '../../src/gsa/factors/linked-experiments.mjs';

const here=name=>readFileSync(new URL('./variation-report/'+name,import.meta.url),'utf8').replaceAll('\r\n','\n');
const evidence=(tag,kind='verdict')=>{
  const path='docs/unified/evidence/'+tag+'-'+kind+'.json';
  return JSON.parse(kind==='verdict'?readFileSync(path,'utf8'):gunzipSync(readFileSync(path+'.gz')));
};
export function packet(){
  const book=subjects();
  const ideas=patterns();
  const bindings=book.map(r=>({id:r.id,origin:r.origin,initial:r.initial,
    title:r.description,m:r.model,p:r.principle,c:r.context,contract:r.contract,
    witness:r.source.test??r.source.alternative,source:r.source.refs.map(t=>t.files)}));
  const {rows,nodes,stats}=census(book);
  const spans=Object.fromEntries(axes.map((axis,i)=>[i,ideas.filter(t=>t.axis===i)]));
  const fields=axes.filter((t,i)=>spans[i].length);
  const structures=Object.fromEntries([...new Set(ideas.map(t=>t.bits))].map(k=>[k,lawTest(k)]));
  const releases=['U264z','U265z','U269z','U269x','U270x','U270z'].map(tag=>{
    const {source,policy,totals,lostLevels,lostGames,candidates}=evidence(tag);
    return {tag,source,policy,...totals,lostGames,lostLevels,new:candidates.length};
  });
  const selection=shortlist({catalog:catalogue({book,ideas})});
  const data={bindings,criteria:criteria(ideas),questions,variants:spans,structures,fields,stats,nodes,rows,releases,selection,guards:requirements(selection.transmission)};
  const files=['report.html','report.css','report.js','selection.js'].map(here);
  const checks=[linkedExperiment,measureCorrespondence].map(f=>f.toString().replaceAll('\r\n','\n'));
  const version=createHash('sha256').update(JSON.stringify([data,files,checks])).digest('hex').slice(0,12);
  return {...data,version};
}
export function render(data=packet()){
  const inline=JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
  return here('report.html').replace('/*sheet*/',()=>here('report.css'))
    .replace('/*records*/',()=>inline).replace('/*logic*/',()=>here('report.js').replace('/*selected*/',()=>[linkedExperiment,measureCorrespondence].map(f=>f.toString().replaceAll('\r\n','\n')).join('\n')+'\n'+here('selection.js')));
}
if(import.meta.main){
  const target=process.argv[2];
  if(!target||!target.endsWith('.html'))throw Error('Provide an HTML output path');
  const data=packet(),html=render(data);
  mkdirSync(dirname(resolve(target)),{recursive:true});
  writeFileSync(target,html);
  console.log({target,version:data.version,subjects:data.bindings.length,questions:data.fields.length,
    bytes:Buffer.byteLength(html)});
}

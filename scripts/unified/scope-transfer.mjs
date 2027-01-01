import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read} from './referential-study.mjs';
import {policies} from './scope-options.mjs';
import {archive as twins,check,measure,original,spec} from './attainable-study.mjs';
import {archive as trios,validate} from './trio-study.mjs';
import {summarize,delta,interaction} from './referential-results.mjs';

export const corpora={
  twins:{archive:'docs/unified/evidence/U776b-twins.json.gz',load:()=>check(read(twins),original(),spec)},
  trios:{archive:'docs/unified/evidence/U776c-trios.json.gz',load:()=>validate(read(trios))}
};
const config={policies,version:'reopening/v1',old:{prior:'model',local:'local',disabled:'disabled'}};
export const confirm=(key,data)=>check(data,corpora[key].load(),config);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [key,op,file]=process.argv.slice(2);
  assert(Object.hasOwn(corpora,key));
  const {load,archive}=corpora[key],ref=load();
  const data=op==='--run'?await measure(file,ref,config):check(read(op??archive),ref,config);
  const {rows,grouped:g}=summarize(data);
  for(const [k,t]of Object.entries(g))console.log(k,t.phys,t.publicLimit,t.scores.prior.robust,t.scores.model.robust);
  const q=interaction(rows,['prior','inspect','laws','model']);
  console.log('interaction',q.wins,q.net);
  for(const [name,s]of Object.entries(g.all.scores)){
    const a=delta(rows,name,'model');
    console.log(name,s.wins,s.robust,s.full,s.partial,s.commands,a.gain,a.loss,a.different);
  }
}

import {pathToFileURL} from 'node:url';
import {windows} from './correspondence-silence.mjs';
import {policies as base} from './term-study.mjs';
import {checked,comparisons,execute} from './correspondence-revisit.mjs';

export const policies={
  repeat:windows.repeat,local:windows.local,
  ...Object.fromEntries(['contrast','pooled','withoutLocal','watchDelay'].map(responseWindow=>
    [responseWindow,{...base.model,responseWindow}])),
  direct:{...base.direct,responseWindow:'contrast'}
};
export const asset='docs/unified/evidence/U820b-response.json.gz';
export function evidence(runs){
  const refuted={},byBasis={};
  let samples=0,estimates=0,hits=0,pending=0,second=0,secondHits=0,early=0,reopened=0;
  for(const r of runs)for(const p of r.detail){
    if(!p.latency||!p.timing)continue;
    samples++;
    const {expected,basis,seen}=p.latency;
    const effect=p.revision!=='stationary-effect';
    if(seen)pending++;
    if(expected){
      const hit=(expected==='effect')===effect;
      hits+=Number(hit);estimates++;
      if(seen){second++;secondHits+=Number(hit)}
      for(const x of basis??[]){
        const t=byBasis[x.name]??={present:0,correct:0};
        t.present++;t.correct+=Number(hit);
      }
    }
    for(const name of p.timing.refuted??[])refuted[name]=(refuted[name]??0)+1;
    reopened+=p.timing.reopened??0;
    early+=Number(p.timing.basis==='borrowed');
  }
  return {samples,estimates,hits,pending,second,secondHits,early,reopened,refuted,byBasis};
}
export function judge(original,collection){
  const groups=checked(original,collection,policies,{repeat:'repeat',local:'local'});
  const arms=comparisons(groups,policies,'contrast');
  const reads={},budget=[];
  for(const a of Object.keys(policies)){
    reads[a]=evidence(collection.rows.map(t=>t.results[a]));
  }
  for(const t of groups.filter(t=>t.control!=='frozen'&&t.family!=='rival')){
    const runs=t.pair.map(x=>x.contrast);
    if(!runs.every(t=>t.credit))budget.push({i:t.i,control:t.control,
      limits:runs.map(r=>[r.stop,r.spent.investigations,r.spent.probes])});
  }
  return {arms,reads,budget};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await execute({policies,judge,asset},process.argv.slice(2));
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {reference} from './teaching-sources.mjs';
import {successes} from './success-contrasts.mjs';
import {measure,results} from './point-experiments.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ChoiceHistory,names,localVotes} from '../../src/gsa/factors/choice-history.mjs';
import {compile,language} from '../../src/gsa/factors/priority-votes.mjs';

const path=evidence+'U221c-history.json.gz';
const lessons=read(evidence+'U221b-priorities.json.gz');
const vocabulary=language(names);
// Equal weights, no instruction from another world. This control still
// uses the observations in the prefix, including earlier successes.
const local=compile(localVotes,vocabulary);
export function programs(code){
  const [group,...other]=lessons.folds.filter(f=>f.test.includes(code));
  assert(group&&!other.length&&!group.donors.includes(code));
  assert.equal(digest(group.models),group.hash);
  const imported=Object.fromEntries(Object.entries(group.models).map(([k,v])=>[k,compile(v,vocabulary)]));
  return {uniform:()=>0,local,...imported};
}
export function decisions({trace,source,audit}){
  const history=new ChoiceHistory(),rows=[];
  const models=programs(source.code);
  for(const [i,t]of trace.events.entries()){
    if(i===0||source.steps[i-1].level!==source.steps[i].level)history.boundary();
    if(t.d!==6){history.interrupt();continue}
    const scene=scan(decode(t.frame,t.w));
    const candidates=history.candidates(scene);
    // Same deterministic quantile for all methods, independent of the
    // chosen demonstration address and of any subsequent observation.
    const phase=(i+1)*0.6180339887498949%1;
    const choices=Object.entries(models).map(([name,score])=>{
      const weights=candidates.map(t=>score(t.terms)),high=Math.max(...weights);
      const best=candidates.filter((_,k)=>weights[k]===high);
      return {p:best[Math.floor(phase*best.length)].p,name};
    });
    rows.push({i,choices});
    const a=audit.rows[i];
    history.observe(scene,t.xy,a.before.hash!==a.after.hash,t.credit);
  }
  return rows;
}
export function score(data,material=reference){
  matchSet(data,successes);
  const trials=data.flatMap(t=>{
    const item=material(t.code);
    return results(item,decisions(item),t);
  });
  const methods={};
  for(const [name,choices]of Object.entries(Object.groupBy(trials,t=>t.name))){
    const sources=Object.values(Object.groupBy(choices,t=>t.code));
    const rate=k=>sum(sources,g=>sum(g,t=>Number(t[k]))/g.length)/sources.length;
    methods[name]={count:choices.length,active:rate('active'),exact:rate('exact'),useful:rate('useful'),
      credit:choices.filter(t=>t.credit).length,terminal:choices.filter(t=>t.terminal&&t.credit).length};
  }
  const costs=Object.fromEntries(['paid','repeated','undo','reset','rebuild','attempted'].map(k=>[k,sum(data,t=>t.costs[k]??0)]));
  const tests=sum(data,t=>sum(t.cases,q=>q.trials.length));
  return {tests,costs,methods};
}
if(import.meta.main){
  const [mode,dir,cache,offset,stride]=process.argv.slice(2);
  const get=(dir,c)=>join(dir,c+'.json.gz');
  const material=c=>cache?read(get(cache,c)):reference(c);
  if(mode==='--run'){
    for(const [j,c]of successes.entries()){
      if(j%Number(stride)!==Number(offset))continue;
      const article=material(c);
      const rows=decisions(article);
      const data=existsSync(get(dir,c))?read(get(dir,c)):await measure(article,rows,(n,total)=>console.log(c,n,total));
      results(article,rows,data);
      if(!existsSync(get(dir,c)))save(get(dir,c),data);
      if(rows.length)console.log(c,'checked',rows.length,data.costs.paid);
    }
  }else{
    const data=mode==='--pack'?successes.map(t=>read(get(dir,t))):read(path);
    const summary=score(data,material);
    if(mode==='--pack')save(path,data);
    console.log(summary);
  }
}

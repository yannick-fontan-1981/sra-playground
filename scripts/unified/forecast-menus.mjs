// The demonstrator's choice is used as a label only after forecasting
// every direction that the current observations permit. An obstructed
// move or a terminal never removes a candidate from this study.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {simulate} from './forecast-effects.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';
import {receivers,outcome,pair} from '../../src/gsa/factors/motion-order.mjs';

const old=read(evidence+'U223d-simulation.json.gz');
const path=evidence+'U223e-menus.json.gz';
export function menus(article){
  const {trace,source}=article;
  const questions=[];
  let controls=0;
  const record=simulate(article,({i,e,s,bodies,history,guessed})=>{
    const ready=[...guessed].filter(([,v])=>v);
    const last=trace.events[i-1];
    const previous=last&&!last.credit?last.d:undefined;
    const t=trace.events[i];
    if(move(t.d))controls++;
    if(ready.length<2)return;
    const edges=receivers(e,s,bodies);
    const projected=ready.map(([d,x])=>outcome(e,edges,bodies,d,x,previous));
    const terms=projected.map((a,j)=>projected.map((b,k)=>j<k?pair(a,b,history):null));
    if(!move(t.d))return;
    const target=ready.findIndex(([d])=>d===t.d);
    questions.push({i,terms,target,n:ready.length,directions:ready.map(t=>t[0]),
      previous:ready.findIndex(([d])=>d===previous),level:source.steps[i].level,terminal:t.credit});
  });
  const prior=old.find(t=>t.code===source.code);
  assert.equal(digest(record),digest(prior));
  return {code:source.code,hash:source.hash,controls,questions};
}
if(import.meta.main){
  const [mode,dir,root,offset,stride]=process.argv.slice(2);
  const file=c=>join(dir,c+'.json.gz');
  if(mode==='--run'){
    for(const [i,c]of successes.entries())if(i%+stride===+offset){
      const record=menus(root?read(join(root,c+'.json.gz')):reference(c));
      save(file(c),record);console.log(c,record.questions.length);
    }
  }else{
    const data=mode==='--pack'?successes.map(c=>read(file(c))):read(path);
    matchSet(data,successes);
    if(mode==='--pack')save(path,data);
    const all=data.flatMap(t=>t.questions);
    console.log({decisions:sum(data,t=>t.controls),eligible:all.length,compared:all.filter(t=>t.target>=0).length,
      games:data.filter(t=>t.questions.some(q=>q.target>=0)).length});
  }
}

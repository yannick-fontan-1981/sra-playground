// Counts by episode, never by an identity in the learner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read} from './harness.mjs';
import {analyze} from './effect-previews.mjs';

const score=(ev,k)=>{
  const {evaluation,post}=ev.readings[k];
  return !evaluation?0:(post.test?.result??evaluation.exact)?1:-1;
};
const summary=(events,k)=>{
  const labels=events.map(t=>score(t,k));
  const yes=labels.filter(x=>x===1).length,no=labels.filter(x=>x===-1).length;
  return {yes,no,none:labels.length-yes-no};
};
export function groups(data){
  return data.map(({code,fold,events})=>{
    const eligible=events.filter(x=>x.before&&!x.after.credit);
    const episodes=[...Map.groupBy(eligible,t=>t.before.level)].map(([level,steps])=>({
      level,n:steps.length,prior:summary(steps,'historical'),full:summary(steps,'full')
    }));
    return {code,fold,episodes,n:eligible.length,prior:summary(eligible,'historical'),full:summary(eligible,'full')};
  });
}
export function counts(g){
  const out=[];
  for(const r of g){
    const {code,fold,n,prior:p,full:f}=r;
    const states=r.episodes.map(e=>Math.sign(e.full.yes-e.prior.yes));
    out.push('| '+[code,fold,n,p.yes,p.no,f.yes,f.no,f.none,
      states.filter(v=>v>0).length,states.filter(v=>v<0).length].join(' | ')+' |');
  }
  return out.join('\n');
}

export function macro(g){
  const levels=g.flatMap(t=>t.episodes);
  return ['prior','full'].map(k=>({
    levels:levels.length,
    games:g.length,
    byLevel:levels.reduce((n,t)=>n+t[k].yes/t.n,0)/levels.length,
    byGame:g.reduce((n,t)=>n+t[k].yes/t.n,0)/g.length
  }));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {data,summary}=read(process.argv[2]);
  assert.deepEqual(analyze(data),summary);
  const g=groups(data);
  console.log(counts(g));
  console.log(macro(g));
}

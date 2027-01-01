// Development only. A trial is a fresh observation history. The goal
// and the control law stay in the examiner across all conditions.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {createInquiry} from '../../src/gsa/knowledge/common/term-inquiry.mjs';
import {episode,replay} from './correspondence-episode.mjs';
import {policies} from './term-study.mjs';
import {views,optimum} from './correspondence-world.mjs';
import {fixtures,pair} from './correspondence-exhibit.mjs';
import {detached} from './detached-model.mjs';

export const windows={
  prior:policies.model,
  ...Object.fromEntries(['retain','exclude','repeat','infer','local'].map(responseWindow=>
    [responseWindow,{...policies.model,responseWindow}])),
  direct:{...policies.direct,responseWindow:'local'}
};
export const problems={...fixtures,mixed:{...fixtures.base,control:'mixed'}};

// Separate timing estimates made before the first observation of
// the actual outcome. A final credit has no picture to grade.
export function clocks(r){
  const counts={trials:0,estimated:0,correct:0,suspended:0,delayed:0};
  for(const [i,t]of r.detail.entries()){
    if(!t.d||!t.latency||i+1===r.actions.length&&r.credit)continue;
    counts.trials++;
    const silent=r.quiet.includes(i+1);
    if(t.latency.expected){
      counts.estimated++;
      if((t.latency.expected==='quiet')===silent)counts.correct++;
    }
    if(t.timing?.state==='suspended')counts.suspended++;
    if(t.timing?.state==='delayed')counts.delayed++;
    if(t.timing)assert.equal(t.timing.prior,t.latency.recent);
  }
  return counts;
}
export function merge(rows){
  const sum=key=>rows.reduce((n,t)=>n+t[key],0);
  return Object.fromEntries(Object.keys(rows[0]).map(k=>[k,sum(k)]));
}
export function summarize(entries,arm){
  const rows=entries.map(z=>z[arm]);
  const all=rows.flatMap(t=>t.runs);
  const timing=merge(all.map(clocks));
  const work=merge(all.map(t=>t.spent));
  const ordered=all.flatMap(t=>t.actor).sort((a,b)=>a-b);
  return {...timing,...work,episodes:all.length,success:rows.filter(x=>x.success).length,steps:rows.reduce((n,x)=>n+x.steps,0),
    silent:all.reduce((n,t)=>n+t.quiet.length,0),costMs:Math.round(all.reduce((n,t)=>n+t.cpu,0)/1000),
    maxBranches:Math.max(...all.map(r=>r.branches)),p95:ordered[Math.ceil(ordered.length*0.95)-1]};
}
export async function compare(){
  const {createCommon}=await detached('term-inquiry');
  const entries=[];
  for(const [key,p]of Object.entries(problems)){
    const best=optimum(p),row={key,best};
    for(const [arm,policy]of Object.entries(windows)){
      const runs=views.map((view,i)=>{
        const r=episode(p,view,createCommon,policy);
        replay(p,view,r);
        if(r.credit)assert(best.steps<=r.actions.length);
        if(arm==='local'){
          const g=episode(p,view,createInquiry,policy);
          assert.equal(g.trace,r.trace);
        }
        if(arm==='direct')assert.deepEqual(r.actions,row.local.runs[i].actions);
        return r;
      });
      row[arm]={runs,...pair(runs)};
    }
    entries.push(row);
  }
  return entries;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const entries=await compare();
  for(const row of entries)console.log(row.key,...Object.keys(windows).map(a=>
    row[a].runs.map(r=>r.actions.length+(r.credit?'+':'−')).join('/')));
  for(const arm of Object.keys(windows))console.log(arm,JSON.stringify(summarize(entries,arm)));
}

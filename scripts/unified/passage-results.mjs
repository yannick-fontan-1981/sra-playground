import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readArchive,hash,verify} from './passage-trials.mjs';
import {limits,variations} from './passage-reader.mjs';
import {strata} from './passage-draw.mjs';

export const source='2d4492254d8c89fa69ec550b26de85fc8ae3d723';
export const asset='docs/unified/evidence/U788b-passage.json.gz';
const add=(xs,score)=>xs.reduce((n,t)=>n+score(t),0);
const count=(xs,test)=>xs.filter(test).length;
const win=t=>t.receipt.solved;
const pair=(results,i)=>results.slice(2*i,2*i+2);
const q=(xs,p)=>xs.toSorted((a,b)=>a-b)[Math.ceil(p*xs.length)-1]??null;
const tables=(xs,f)=>Object.fromEntries(xs.map(t=>[t,f(t)]));
const arms=Object.keys(variations);
const mask=(t,i)=>pair(t.results,i).every(win);
function impact(row,prior){
  const hit=row.commands,original=prior.commands;
  let j=0;
  while(j<hit.length&&j<original.length&&hit[j]===original[j])j++;
  return j===hit.length&&j===original.length?null:
    {at:j+1,d:hit[j]??null,previous:original[j]??null,delta:Number(win(row))-Number(win(prior))};
}
function metrics(batch,ids){
  const rs=ids.flatMap(i=>pair(batch.results,i));
  const wins=rs.filter(win);
  const times=rs.map(t=>t.ms);
  const all=ids.filter(i=>mask(batch,i));
  return {n:ids.length,wins:all.length,views:wins.length,partial:wins.length-2*all.length,
    offers:count(rs,r=>r.offer),issued:count(rs,r=>r.attempted),
    abstentions:count(rs,r=>!r.offer),invalid:count(rs,r=>r.receipt.discrepancy),
    placed:count(wins,r=>r.receipt.moved),dropped:count(wins,r=>r.receipt.dropped),
    crossed:count(wins,r=>r.receipt.crossed),supported:count(wins,r=>r.receipt.active),
    stable:count(wins,r=>r.receipt.permanent),evaluated:count(rs,r=>r.summary.transport),
    needs:count(rs,r=>r.summary.jobs.length),actions:add(rs,r=>r.receipt.steps),
    search:add(rs,r=>r.spent.search),walks:add(rs,r=>r.spent.walks),edges:add(rs,r=>r.spent.edges),
    branches:Math.max(...rs.map(r=>r.branches)),cuts:count(rs,r=>r.cuts||r.summary.cut),
    ms:{median:q(times,.5),p95:q(times,.95),max:q(times,1)}};
}
function matched(rows,ids,arm){
  const selected=rows.composed,control=rows[arm];
  const effects=ids.map(i=>Number(mask(selected,i))-Number(mask(control,i)));
  const deltas=ids.flatMap(i=>pair(selected.results,i).map((v,j)=>[v,pair(control.results,i)[j]]));
  const aligned=deltas.filter(([a,b])=>win(a)&&win(b));
  return {gains:effects.filter(x=>x>0).length,losses:effects.filter(x=>x<0).length,
    identical:count(deltas,([a,b])=>!impact(a,b)),
    aligned:aligned.length,search:add(aligned,([a,b])=>a.spent.search-b.spent.search),
    steps:add(aligned,([a,b])=>a.receipt.steps-b.receipt.steps)};
}
function contrast(rows,ids){
  const single=i=>Object.fromEntries(arms.map(a=>[a,Number(mask(rows[a],i))]));
  const scores=ids.map(single);
  return {
    interaction:add(scores,x=>x.composed-x.fixed-x.released+x.both),
    exclusive:count(scores,x=>x.composed&&!x.fixed&&!x.released&&!x.both),
    detriment:count(scores,x=>!x.composed&&x.fixed&&x.released&&x.both),
    metrics:tables(arms,arm=>metrics(rows[arm],ids)),
    versus:tables(arms.filter(a=>a!=='composed'),arm=>matched(rows,ids,arm))
  };
}
export function diagnose(data){
  assert.equal(data.source,source);
  const ids=data.worlds.map((_,i)=>i);
  const byKind=t=>ids.filter(i=>data.worlds[i].kind===t);
  const scope=list=>({n:list.length,feasible:count(list,i=>data.bounds[i][0].status==='reachable'),
    unresolved:count(list,i=>data.bounds[i][0].status==='unknown'),
    fixed:count(list,i=>data.bounds[i][1].status==='reachable'),
    required:count(list,i=>data.bounds[i][0].status==='reachable'&&
      data.bounds[i][1].status==='unreachable-within-budget')});
  const result={scope:scope(ids),family:tables(strata,t=>scope(byKind(t))),
    tiers:tables(Object.keys(limits),tier=>{
      const rows=tables(arms,a=>data.series.find(t=>t.tier===tier&&t.arm===a));
      const costs=tables(arms,a=>{
        const {ms,coldMs,cpuUs,peakKiB}=rows[a];
        return {ms,coldMs,cpuUs,peakKiB};
      });
      const details=ids.map(i=>{
        const m=Object.fromEntries(arms.map(a=>[a,Number(mask(rows[a],i))]));
        const changes=tables(arms.slice(1),arm=>pair(rows.composed.results,i).map((v,j)=>
          impact(v,pair(rows[arm].results,i)[j])));
        return {kind:data.worlds[i].kind,id:i,success:m,changes,
          effect:m.composed-m.fixed-m.released+m.both};
      });
      return {costs,all:contrast(rows,ids),strata:tables(strata,t=>contrast(rows,byKind(t))),details};
    })};
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=verify(readArchive(process.argv[2]??asset));
  const r=diagnose(data);
  console.log('sealed',hash(r),JSON.stringify(r.scope));
  for(const [tier,{all,strata:x}]of Object.entries(r.tiers)){
    console.log(tier,all.interaction,all.exclusive,all.detriment);
    for(const [a,m]of Object.entries(all.metrics))console.log(a,m.wins,m.views,m.search,m.actions,m.invalid);
    for(const [k,b]of Object.entries(x))
      console.log(k,arms.map(a=>b.metrics[a].wins).join(','),b.interaction,b.exclusive);
  }
}

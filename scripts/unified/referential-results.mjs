// Examiner-only arithmetic. Paired comparisons use the same world,
// same law and both appearances. No score is supplied to the solver.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,archive,verify} from './referential-study.mjs';

export const source='f2ac6c84e92fd4cccaab86f165161ae7caf33413';
const sum=(a,f)=>a.reduce((s,v)=>s+Number(f(v)),0);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const reached=p=>p.won;
export const both=v=>v.every(reached);
export const records=(a,name)=>a.arms[name];
export function pairs(data){
  return data.groups.flatMap(({kind,bound,rules,world},i)=>rules.map(({scope},j)=>({
    id:i+1,kind,j,scope,limit:world.limit,bound,
    feasible:bound.steps[j]!=null&&bound.steps[j]<=world.limit,
    arms:Object.fromEntries(Object.entries(data.runs).map(([a,r])=>[a,r.rows[i].map(v=>v[j])]))
  })));
}
const eligible=t=>t.filter(x=>x.feasible);
function diverge(a,b){
  const n=Math.max(a.log.length,b.log.length);
  for(let j=0;j<n;j++){
    const l=a.log[j],r=b.log[j];
    if(!equal(l?.command,r?.command))return j+1;
  }
  assert.equal(a.won,b.won);
  return null;
}
export function delta(rows,a,b){
  let gain=0,loss=0,first=0,different=0,equalScore=0,appearGain=0,appearLoss=0;
  const changed=[],better=new Set(),worse=new Set();
  for(const row of rows){
    const x=row.arms[a],y=row.arms[b],d=Number(both(x))-Number(both(y));
    const at=x.map((v,k)=>diverge(v,y[k]));
    for(const [i,t]of at.entries()){
      if(t==null)continue;
      different++;first+=Number(t===1);
      if(x[i].won===y[i].won)equalScore++;
      else if(x[i].won)appearGain++;
      else appearLoss++;
    }
    if(d>0){gain++;better.add(row.id)}
    if(d<0){loss++;worse.add(row.id)}
    if(d||at.some(t=>t!=null))changed.push({id:row.id,j:row.j,d,at});
  }
  return {gain,loss,baseGains:better.size,baseLosses:worse.size,mixed:[...better].filter(u=>worse.has(u)).length,
    first,different,equalScore,appearGain,appearLoss,changed};
}
export function score(rows,a){
  const sets=rows.map(t=>t.arms[a]);
  const partial=sum(sets,z=>z[0].won!==z[1].won);
  const robust=sum(sets,both);
  const episodes=sets.flat();
  const wins=sum(episodes,reached);
  const full=sum([...Map.groupBy(rows,x=>x.id).values()],g=>g.every(t=>both(t.arms[a])));
  const touched=sum([...Map.groupBy(rows,x=>x.id).values()],g=>g.some(t=>t.arms[a].some(reached)));
  const raw=episodes.flatMap(v=>v.log);
  const changes=sum(sets,([x,y])=>!equal(x.log.map(r=>r.at),y.log.map(r=>r.at)));
  assert.equal(2*robust+partial,wins);
  return {wins,robust,small:sum(sets,x=>x[0].won),large:sum(sets,x=>x[1].won),full,touched,partial,changes,
    abstentions:sum(episodes,t=>t.stop==='abstain'),noStart:sum(episodes,t=>!t.log[0].command),
    horizons:sum(episodes,t=>t.stop==='horizon'),commands:sum(raw,x=>!!x.command),
    shots:sum(raw,x=>!!x.effect),ties:sum(raw,x=>!!x.effect?.possible),dropped:sum(raw,x=>!!x.effect?.lost),
    alternatives:sum(raw,x=>x.effect?.project==='alternative'),
    unexplained:sum(raw,x=>x.effect?.project==='unexplained'),
    accidental:sum(raw,x=>x.effect?.project==='unexpected-credit')};
}
export function budget(data,name){
  const run=data.runs[name],episodes=run.rows.flat(2),raw=episodes.flatMap(v=>v.log);
  const list=raw.map(v=>v.ms).sort((a,b)=>a-b);
  const q=x=>list[Math.ceil(x*list.length)-1];
  return {cpu:(run.stats.cpu.user+run.stats.cpu.system)/1e6,peak:run.stats.peakKiB/1024,
    init:run.stats.load,instances:sum(episodes,r=>r.loading),times:[q(.5),q(.95),q(1)],
    max:Math.max(...raw.map(t=>t.branches)),cuts:sum(raw,x=>x.cuts),
    branches:sum(raw,r=>r.branches),used:[...new Set(raw.flatMap(t=>t.forms))].sort(),
    effort:Object.fromEntries(Object.keys(raw[0].spent).map(k=>[k,sum(raw,t=>t.spent[k])]))};
}
export function interaction(rows,names=['drop','ranked','first','model']){
  const details=[];
  for(const {arms,id,j}of rows){
    const wins=names.map(k=>Number(both(arms[k])));
    const [s,a,b,t]=wins;
    const d=t-b-a+s;
    if(d)details.push({id,j,wins,d});
  }
  return {arms:names,wins:names.map(k=>sum(rows,t=>both(t.arms[k]))),net:sum(details,t=>t.d),details};
}
export function summarize(data){
  const rows=pairs(data),all=Object.keys(data.runs);
  const grouped=Object.fromEntries([...Map.groupBy(rows,t=>t.kind),['all',rows]].map(([k,r])=>{
    const bases=r.filter(t=>!t.j);
    const phys=eligible(r).length,publicLimit=sum(bases,t=>t.bound.possible);
    const scores=Object.fromEntries(all.map(a=>[a,score(r,a)]));
    for(const t of Object.values(scores))assert(t.robust<=publicLimit&&publicLimit<=phys);
    return [k,{bases:bases.length,phys,publicLimit,scores,interaction:interaction(r)}];
  }));
  return {grouped,rows,budgets:Object.fromEntries(all.map(a=>[a,budget(data,a)]))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const d=verify(read(process.argv[2]??archive));
  assert.equal(d.sha,source);
  const {grouped:g,budgets,rows}=summarize(d);
  for(const [n,a]of Object.entries(g))console.log(n,a.phys,a.publicLimit,a.scores.model.robust,
    a.scores.model.full,a.interaction.wins,a.interaction.net);
  for(const [a,t]of Object.entries(g.all.scores)){
    const cmp=delta(rows,a,'model');
    console.log(a,t.wins,t.robust,t.full,t.commands,cmp.gain,cmp.loss,cmp.different,budgets[a].max);
  }
}

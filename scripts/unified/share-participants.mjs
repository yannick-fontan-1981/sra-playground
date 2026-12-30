// Separate the capacity allocated to a previously inactive subject
// from the ranking of familiar participants. One real command can
// change several of the selected participants at once.
import assert from 'node:assert/strict';
import {save,read,evidence,digest,sum} from './harness.mjs';
import {chance} from './rank-participants.mjs';

const round=x=>Number(x.toFixed(6));
const relevance=['SRH','S','SR','near','rank'];
const quotas=['single','quarter','half'];
const limits=[4,24];
export function balanced(active,newcomers,size,quota){
  if(![active,newcomers,size,quota].every(n=>Number.isSafeInteger(n)&&n>=0)||quota>size)
    throw Error('Invalid capacity');
  const seats=Math.min(newcomers,Math.max(quota,size-active));
  return {newcomers:seats,active:Math.min(active,size-seats)};
}
export function rankVote(items){
  const totals=items.map(()=>0);
  for(const k of relevance.slice(0,-1)){
    const scores=items.map(t=>t.scores[k]);
    const order=Map.groupBy(scores.keys(),i=>scores[i]);
    let less=0;
    for(const value of [...order.keys()].sort((x,y)=>x-y)){
      const ids=order.get(value);
      for(const i of ids)totals[i]+=(less+ids.length/2)/scores.length;
      less+=ids.length;
    }
  }
  return totals;
}
function selection(items,k,positive){
  const values=k==='rank'?rankVote(items):items.map(t=>t.scores[k]);
  let best=-Infinity;
  for(const [i,t]of items.entries())if(positive(t))best=Math.max(best,values[i]);
  if(!Number.isFinite(best))return ()=>0;
  const earlier=values.filter(x=>x>best+1e-10).length;
  const tied=items.filter((t,i)=>Math.abs(values[i]-best)<1e-10);
  const correct=tied.filter(positive).length;
  return capacity=>chance(tied.length,correct,capacity-earlier);
}
export function coverage(claims,positive){
  const active=claims.filter(t=>t.seen),fresh=claims.filter(t=>!t.seen);
  const known=selection(active,'SRH',positive),base=selection(claims,'SRH',positive);
  const novel=Object.fromEntries(relevance.map(k=>[k,selection(fresh,k,positive)]));
  const results={};
  for(const size of limits){
    const values=results[size]={base:base(size)};
    for(const q of quotas){
      const seats=balanced(active.length,fresh.length,size,q==='single'?1:q==='quarter'?size/4:size/2);
      for(const k of relevance){
        values[q+'/'+k]=1-(1-known(seats.active))*(1-novel[k](seats.newcomers));
      }
    }
  }
  return results;
}
function combine(a){
  const max=items=>Math.max(0,...items.map(t=>t.scores.SRH));
  const active=a.filter(t=>t.seen),fresh=a.filter(t=>!t.seen);
  return {uniform:0,maximum:max(a),sum:sum(a,t=>t.scores.SRH),
    independent:1-a.reduce((v,t)=>v*(1-t.scores.SRH),1),together:max(active)+max(fresh),
    different:max(active)+Math.max(0,...fresh.map(t=>t.scores.S))};
}
export function choose(menu,claims,positive){
  assert(menu.length);
  const scores=menu.map(d=>combine(claims.filter(t=>t.d===d)));
  const found=new Set(claims.filter(positive).map(t=>t.d));
  return Object.fromEntries(Object.keys(scores[0]).map(k=>{
    const best=Math.max(...scores.map(t=>t[k]));
    const ties=menu.filter((d,i)=>scores[i][k]>=best-1e-10);
    return [k,ties.filter(d=>found.has(d)).length/ties.length];
  }));
}
function summarize(rows,key,base){
  const data=rows.map(t=>({code:t.code,values:t[key]}));
  const results={};
  for(const k of Object.keys(data[0]?.values??{})){
    const change=t=>t.values[k]-t.values[base];
    const deltas=[...Map.groupBy(data,t=>t.code).values()].map(items=>sum(items,change));
    results[k]={hit:round(sum(data,t=>t.values[k])),net:round(sum(deltas)),
      wins:round(sum(data,t=>Math.max(0,change(t)))),losses:round(sum(data,t=>Math.max(0,-change(t)))),
      better:deltas.filter(x=>x>1e-9).length,worse:deltas.filter(x=>x< -1e-9).length,
      withoutBest:round(sum(deltas)-Math.max(0,...deltas))};
  }
  return results;
}
function evaluate(records,scope,positive){
  const data=[];
  let offers=0;
  for(const {code,questions}of records)for(const {i,a,menu,claims}of questions){
    const options=menu.filter(d=>scope(a,d));
    if(!options.length)continue;
    offers++;
    const items=claims.filter(c=>options.includes(c.d));
    if(!items.some(positive))continue;
    data.push({code,i,...coverage(items,positive),gesture:choose(options,items,positive)});
  }
  const summary={offers,n:data.length,gesture:summarize(data,'gesture','uniform'),
    four:summarize(data,4,'base'),many:summarize(data,24,'base')};
  return {data,summary};
}
export function main(){
  const old=read(evidence+'U557d-recipients.json.gz');
  const {records,folds}=old;
  assert.equal(old.summary.proof,digest({records,folds}));
  const sets={all:()=>true,distinct:(a,d)=>a!==d,activation:a=>a>4};
  const needs={response:t=>t.outcome===true,corridor:t=>t.hidden,first:t=>t.hidden&&!t.seen};
  const groups={},full={};
  for(const [k,subset]of Object.entries(sets)){
    const g=groups[k]={},v=full[k]={};
    for(const [j,target]of Object.entries(needs)){
      const oldGroup=old.summary.groups[k][j];
      const {summary,data}=evaluate(records,subset,target);
      assert.equal(summary.n,oldGroup.cases);
      assert.equal(summary.four.base.hit,oldGroup.stat.SRH[4].total);
      assert.equal(summary.many.base.hit,oldGroup.stat.SRH[24].total);
      assert.equal(summary.gesture.maximum.hit,oldGroup.stat.SRH.direction.total);
      g[j]=summary;v[j]=data;
      const terms=a=>[a.base,...relevance.map(f=>a['single/'+f]),a['half/rank']].map(v=>v.hit.toFixed(1)).join(' ');
      console.log(k,j,summary.n,terms(summary.four),terms(summary.many),
        Object.values(summary.gesture).map(t=>t.hit.toFixed(1)).join(' '));
    }
  }
  const summary={protocol:digest(read(evidence+'U558a-protocol.json')),parent:old.summary.proof,proof:digest(full),groups};
  if(process.argv.includes('--save')){
    save(evidence+'U558b-capacity.json',summary);
    save(evidence+'U558b-capacity.json.gz',{summary,full});
  }
}
if(import.meta.main)main();

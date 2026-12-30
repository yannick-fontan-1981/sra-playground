import assert from 'node:assert/strict';
import {digest,evidence,save,read,sum} from './harness.mjs';
import {alternatives,permissions,imagine,allowed} from '../../src/gsa/factors/imagined-permissions.mjs';
import {reconsider,signature} from '../../src/gsa/factors/conditional-forecasts.mjs';

export const empty=()=>({n:0,yes:0,coverage:0,novel:0,needsPair:0,methods:{},status:{}});
export function groups(x){
  const labels=['all'];
  if(!x.conflict)return labels;
  labels.push('conflict');
  if(!x.independent){labels.push('seen');return labels}
  labels.push('new');
  if(x.explained)labels.push('single');
  else if(x.symmetric)labels.push('opposite');
  if(!x.symmetric){
    labels.push('unknown');
    if(x.resolved)labels.push('formed');
  }
  return labels;
}
export function score(z,x,y,weight=1){
  z.n+=weight;z.yes+=Number(y)*weight;z.coverage+=Number(x.resolved)*weight;
  z.novel+=Number(!x.symmetric)*weight;z.needsPair+=Number(x.paired)*weight;
  const key=x.status+'/'+x.decision;
  z.status[key]=(z.status[key]??0)+weight;
  for(const [k,v]of Object.entries(x.choices)){
    const s=z.methods[k]??=[0,0,0,0,0,0];
    s[v===y?(y?0:1):v?2:3]+=weight;
    if(v!==x.choices.prior)s[v===y?4:5]+=weight;
  }
}
export function evaluate(t,cache){
  const result={id:t.id,formula:t.formula,method:t.method,groups:{}};
  for(const anchor of t.anchors){
    const {rows,inputs}=alternatives(t.formula,anchor,{complete:true});
    if(rows.length<3||inputs.length<3)continue;
    const byLaw=rows.map(row=>permissions(t.formula,anchor.initial,row));
    for(const [held,actual]of byLaw.entries()){
      const others=byLaw.filter((_,i)=>i!==held);
      for(const {intent,masks}of imagine(others)){
        const matrix=inputs.map((_,j)=>masks.map(m=>!!(m&(1<<(j+1)))));
        const mask=allowed(actual,intent);
        for(let j=0;j<inputs.length;j++){
          const known=inputs.flatMap((_,i)=>i===j?[]:[!!(mask&(1<<(i+1)))]);
          const key=signature(matrix,j,known);
          if(!cache.has(key))cache.set(key,{forecast:reconsider(matrix,j,known),n:0,yes:0});
          const c=cache.get(key),x=c.forecast;
          const y=!!(mask&(1<<(j+1)));
          c.n++;c.yes+=Number(y);
          for(const k of groups(x))score(result.groups[k]??=empty(),x,y);
        }
      }
    }
  }
  return result;
}
const correct=t=>t[0]+t[1];
export function combine(rows){
  const out={};
  for(const k of new Set(rows.flatMap(t=>Object.keys(t.groups)))){
    const members=rows.filter(t=>t.groups[k]);
    const active=members.map(t=>t.groups[k]),r=empty();
    for(const g of active){
      for(const key of ['n','yes','coverage','novel','needsPair'])r[key]+=g[key];
      for(const [key,n]of Object.entries(g.status))r.status[key]=(r.status[key]??0)+n;
    }
    for(const name of Object.keys(active[0].methods)){
      const data=Array.from({length:6},(_,j)=>sum(active,t=>t.methods[name][j]));
      const d=active.map(t=>correct(t.methods[name])-correct(t.methods.prior));
      r.methods[name]={data,correct:correct(data),net:sum(d),better:d.filter(x=>x>0).length,
        worse:d.filter(x=>x<0).length,withoutBest:sum(d)-Math.max(0,...d)};
    }
    out[k]={entries:members.length,formulas:new Set(members.map(t=>t.formula)).size,
      methodsUsed:new Set(members.map(t=>t.method)).size,...r};
  }
  return out;
}
function balanced(cache){
  const summary={};
  for(const {forecast:x,n,yes}of cache.values())for(const k of groups(x)){
    const g=summary[k]??=empty();
    score(g,x,true,yes/n);score(g,x,false,(n-yes)/n);
  }
  return summary;
}
export function main(){
  const d=read(evidence+'U456b-interactions.json.gz'),base=read(evidence+'U543b-conditions.json');
  assert.equal(digest(d.records),d.summary.proof);
  const records=[],cache=new Map();
  for(const t of d.records.slice(0,207))records.push(evaluate(t,cache));
  const original=combine(records),pooled=balanced(cache);
  for(const t of d.records.slice(207))records.push(evaluate(t,cache));
  const all=combine(records);
  for(const [k,q]of Object.entries({original,all})){
    const start=base[k].groups;
    for(const f of ['all','conflict']){
      assert.equal(q[f].n,start[f].n);
      assert.equal(q[f].methods.revise.correct,start[f].forecasts.votes.correct);
    }
  }
  const summary={protocol:digest(read(evidence+'U544a-protocol.json')),
    parent:d.summary.proof,comparison:base.proof,proof:digest(records),
    original,pooled,all,complete:balanced(cache)};
  if(process.argv.includes('--save')){
    save(evidence+'U544b-signatures.json',summary);
    save(evidence+'U544b-signatures.json.gz',{summary,records});
  }
  console.log(summary.proof);
  for(const [k,v]of Object.entries(original)){
    console.log(k,v.entries,v.n,v.coverage,v.yes,...Object.values(v.methods).map(t=>t.correct));
  }
  console.log('deduplicated',pooled.new.n,...Object.values(pooled.new.methods).map(t=>correct(t).toFixed(1)));
}
if(import.meta.main)main();

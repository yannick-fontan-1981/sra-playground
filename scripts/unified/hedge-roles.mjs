import assert from 'node:assert/strict';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {decodeReceiver,linear,factors} from '../../src/gsa/factors/recipient-model.mjs';
import {standing,hit} from './rank-recipients.mjs';
import {shortlist,readings} from '../../src/gsa/factors/alternative-roles.mjs';

function shuffle(n,draw){
  const out=Array.from({length:n},(_,i)=>i);
  for(let i=n-1;i>0;i--){
    const j=Math.floor(draw()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
const points=(s,j,k)=>hit(standing(s,j),k);
export function exercise(row,model,p,draw){
  const {options,label,i,j}=row;
  const exact=flat=>options.map(t=>linear(model,factors(t.record,'observed',flat)));
  const size=options.length;
  const zero=p.limits.map(()=>0);
  const score=readings(exact(false),exact(true));
  const scores=Object.fromEntries(Object.entries(score).map(([k,values])=>
    [k,p.limits.map(b=>points(values,label,b))]));
  const pure=['observed','flat'];
  scores.oracle=zero.map((_,k)=>Math.max(...pure.map(t=>scores[t][k])));
  for(const k of ['reserve','refine','union','sampled','staticDraw'])scores[k]=zero.slice();
  const ranked=values=>{
    const t=standing(values,label);if(!t)return ()=>false;
    const peers=values.flatMap((x,k)=>Math.abs(x-values[label])<=1e-9?[k]:[]);
    return ids=>t.ahead+sum(peers,i=>Number(ids[i]<ids[label]));
  };
  const rankA=ranked(score.observed),rankB=ranked(score.flat);
  if(label>=0){
    for(let r=0;r<p.repeats;r++){
      const ids=shuffle(size,draw),a=rankA(ids),b=rankB(ids);
      const u=shortlist(score,p.limits.at(-1),ids),v=shortlist(score,p.limits.at(-1),ids,true);
      for(const [k,n]of p.limits.entries()){
        scores.sampled[k]+=Number(a<n)/p.repeats;
        scores.staticDraw[k]+=Number(b<n)/p.repeats;
        scores.union[k]+=Number(Math.min(a,b)<n)/p.repeats;
        scores.reserve[k]+=Number(u.slice(0,n).includes(label))/p.repeats;
        scores.refine[k]+=Number(v.slice(0,n).includes(label))/p.repeats;
      }
    }
    assert.equal(scores.reserve[0],scores.sampled[0]);
  }
  const equal=score.observed.every((q,i)=>Math.abs(q-score.flat[i])<=1e-9);
  const sameOrder=scores.observed.every((v,i)=>v===scores.flat[i]);
  return {i,j,size,equal,sameOrder,scores};
}
function totals(items){
  if(!items.length)return {n:0};
  const points={};
  for(const k of Object.keys(items[0].scores))points[k]=items[0].scores[k].map((_,i)=>sum(items,t=>t.scores[k][i]));
  return {n:items.length,points};
}
export function compare(rows,p){
  const all=rows.flatMap(t=>t.items),overall=totals(all),results=rows.map(t=>totals(t.items)).filter(t=>t.n);
  const diff={};
  for(const k of Object.keys(overall.points)){
    const base=['reserve','refine','union'].includes(k)?'sampled':'observed';
    const comparisons=p.limits.map((_,j)=>{
      const deltas=results.map(t=>t.points[k][j]-t.points[base][j]);
      return {better:deltas.filter(t=>t>1e-8).length,worse:deltas.filter(t=>t< -1e-8).length,
        net:sum(deltas),withoutBest:sum(deltas)-Math.max(...deltas)};
    });
    diff[k]={base,comparisons};
  }
  return {overall,diff,equal:totals(all.filter(t=>t.equal)),different:totals(all.filter(t=>!t.equal)),
    extended:totals(all.filter(t=>t.size>8)),changedRecovery:totals(all.filter(t=>!t.sameOrder))};
}
export function main(){
  const p=read(evidence+'U507a-protocol.json'),a=read(evidence+'U503b-candidates.json.gz');
  const models=read(evidence+'U506b-weights.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  const {sets}=exclusions(identities);
  assert.equal(digest(a.data),models.source);assert.equal(digest(identities),models.exclusions);
  let seed=p.seed;
  const draw=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const records=a.data.map(w=>{
    const fit=models.folds.filter(t=>t.test.includes(w.code));assert.equal(fit.length,1);
    const t=fit[0];assert.equal(digest(t.models),t.hash);
    assert(t.donors.every(k=>!sets.get(w.code).has(k)));
    const model=decodeReceiver(t.models);
    const items=w.items.map(x=>exercise(x,model,p,draw));
    return {code:w.code,items};
  });
  const summary={protocol:digest(p),parent:digest(models),proof:digest(records),limits:p.limits,...compare(records,p)};
  if(process.argv.includes('--save')){
    save(evidence+'U507b-hedge.json.gz',{summary,records});save(evidence+'U507b-hedge.json',summary);
  }
  console.log(JSON.stringify(summary.overall));
}
if(import.meta.main)main();

// A single real observation can revise a prediction. The other branch
// must remain imaginary. Never take the second reading as a parameter.
import {orderScores} from './order-contrast.mjs';

export function changes(delta){
  return delta.map(([k,v])=>(v===1?'enable/':'lose/')+k);
}
export function relevance(weights,kind,delta){
  const facts=changes(delta);
  if(!facts.length)return 0;
  const get=k=>weights.get(k)??0;
  return facts.reduce((s,k)=>s+get('effect/'+k)+get(kind+'/effect/'+k),0)/(2*facts.length);
}
export function reviewFirst({weights,kind,initial,observed,unseen=[],mean=0,margin=0}){
  if(!Number.isFinite(initial)||!Number.isFinite(mean)||margin<0||!Array.isArray(observed))
    throw Error('A review needs a reading and a prior');
  const value=delta=>relevance(weights,kind,delta),gained=value(observed);
  const expected=unseen.length?unseen.reduce((n,d)=>n+value(d),0)/unseen.length:mean;
  const score=initial+gained-expected;
  return {gained,expected,score,reverse:score < -margin-1e-9};
}
export function orientation(weights,record){
  const r=orderScores(weights,record);
  return {preference:r.now,forecast:r.effect};
}

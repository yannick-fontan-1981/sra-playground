// The desired structural change is generated without an objective,
// scene or action. Use equalities to turn the *possibility of making
// a distinction* into a provisional end. A credit is always separate.
import {invent,rename} from './contrast-laws.mjs';
import {verifyViews} from './contrast-views.mjs';
import {verify} from './inquiry-methods.mjs';
import {interaction} from './factorial.mjs';
import {nextContext} from './conditions.mjs';

const hypotheses=invent().filter(t=>t.properties.x==='enabled'&&t.properties.distinct===2);
const clear=v=>Number.isFinite(v)&&v>=0&&v<=1&&v!==.5;
const strength=v=>Math.abs(2*v-1);
const usable=t=>t&&!t.route?.length&&Number.isFinite(t.utility);
const finite=x=>typeof x==='boolean';
export const decisionCounts=()=>({selected:0,matched:0,missed:0,unknown:0,early:0,
  interrupted:0,changed:0,followed:0,reordered:0,verified:0,refuted:0,missing:0,credit:0});

// A and B are predictions for two prospective operations under a
// common preparation. C and D are their predictions with one changed
// parameter. There is no implicit preference for the positive polarity.
export function divergence(probabilities){
  if(probabilities.length!==4||!Array.from(probabilities).every(clear))return;
  const values=probabilities.map(t=>t>.5);
  const id=rename(values).join('');
  const form=hypotheses.find(h=>h.id===id);
  if(!form)return;
  const comparison=verifyViews({predicted:values.slice(0,2),observed:values.slice(2)},verify);
  if(comparison.exact!==false||comparison.implications.bothFree!==false)return;
  const effect=interaction(probabilities.toReversed());
  const margin=Math.min(...probabilities.map(strength));
  const responding=values[0]!==values[2]?0:1;
  return {id,values,effect,responding,worth:Math.min(Math.abs(effect),margin)};
}
// Preserve only the agreed components. The varied property is
// independent of the sensory vocabulary. Ignore exact prediction ties.
export function variations(a,b){
  const common={},choices=[];
  for(const [name,p] of Object.entries(a)){
    const q=b[name];
    if(!clear(p)||!clear(q))continue;
    if((p>.5)===(q>.5))common[name]=p>.5;
    else choices.push({name,expected:q>.5,support:Math.min(strength(p),strength(q))});
  }
  return {common,choices:choices.sort((p,q)=>q.support-p.support)};
}
function possibilities(offers,forecast,read,change,pre,common){
  const before={...common,[change.name]:!change.expected};
  const after={...common,[change.name]:change.expected};
  return offers.map(plan=>({id:read(plan),
    usual:forecast(plan,nextContext(plan.forecast.b,pre,before)),
    changed:forecast(plan,nextContext(plan.forecast.b,pre,after))}));
}
function value(options,change,loss){
  let best;
  for(const [i,a] of options.entries())for(const b of options.slice(i+1)){
    for(const [answer,p] of Object.entries(a.usual)){
      if(!clear(p)||!clear(b.usual[answer])||(p>.5)!==(b.usual[answer]>.5))continue;
      if(!clear(a.changed[answer])||!clear(b.changed[answer])||
        (a.changed[answer]>.5)===(b.changed[answer]>.5))continue;
      const probabilities=[p,b.usual[answer],a.changed[answer],b.changed[answer]];
      const hypothesis=divergence(probabilities);
      if(!hypothesis)continue;
      const gain=change.support*hypothesis.worth,net=gain-loss;
      if(net<=(best?.net??0))continue;
      const pair=[a.id,b.id];
      best={stage:'change',answer,probabilities,change,hypothesis,gain,net,loss,pair,
        recipient:pair[hypothesis.responding],expect:hypothesis.values[hypothesis.responding+2],
        rival:'the distinction will not be available after the proposed preparation'};
    }
  }
  return best;
}
export class FutureChoice{
  constructor(counts=decisionCounts()){
    this.counts=counts;
    this.pending=undefined;
  }
  interrupt(){
    if(this.pending)this.counts.interrupted++;
    this.pending=undefined;
  }
  compare(ranked,left,identify,tried,forecast){
    const first=ranked[0];
    if(!usable(first)||left<1)return;
    if(this.pending){
      const p=this.pending;
      if(identify(first)===p.recipient)return;
      const choice=ranked.find(v=>usable(v)&&identify(v)===p.recipient&&!tried(v));
      if(!choice)return;
      const renewed=forecast(choice)[p.answer];
      if(!clear(renewed)||(renewed>.5)!==p.expect)return;
      const loss=first.utility-choice.utility;
      if(loss>=p.gain)return;
      return {choice,proof:{stage:'measure',source:p.source,expect:p.expect,answer:p.answer,net:p.gain-loss}};
    }
    if(left<2)return;
    const seen=new Set(),offers=[];
    for(const plan of ranked){
      if(!usable(plan)||seen.has(identify(plan)))continue;
      offers.push(plan);seen.add(identify(plan));
      if(offers.length>=4)break;
    }
    if(offers.length<2)return;
    const pre=first.forecast.b.f;
    const candidates=offers.slice(1).filter(t=>t.forecast.b.f===pre&&!tried(t)&&first.utility-t.utility<1);
    if(!candidates.length)return;
    const initial=forecast(first);
    let winner;
    for(const choice of candidates){
      const {common,choices}=variations(initial,forecast(choice));
      const loss=Math.max(0,first.utility-choice.utility);
      // Bound the number of projected slates per decision. No ranking
      // by game, position, action name or identity of the measurement.
      for(const change of choices.slice(0,2)){
        if(change.support<=loss)break;
        const options=possibilities(offers,forecast,identify,change,pre,common);
        const proof=value(options,change,loss);
        if(proof&&proof.net>(winner?.proof.net??0))winner={choice,proof:{...proof,common}};
      }
    }
    return winner;
  }
  observe(id,facts,credit,ref,proof){
    const c=this.counts;
    if(this.pending){
      const p=this.pending;
      this.pending=undefined;
      if(id!==p.recipient){c.changed++;return {source:p.source,continued:false}}
      c.followed++;c.reordered+=Number(proof?.stage==='measure');
      const v=credit?undefined:facts?.[p.answer];
      const matched=finite(v)?v===p.expect:null;
      c[matched===null?'missing':matched?'verified':'refuted']++;
      c.credit+=Number(credit);
      // One measured prediction does not confirm the entire contrast.
      return {source:p.source,continued:true,matched,credit};
    }
    if(proof?.stage!=='change')return;
    c.selected++;
    if(credit){c.early++;return {credit,matched:null}}
    const predicted=facts?.[proof.change.name];
    const matched=finite(predicted)?predicted===proof.change.expected:null;
    c[matched===null?'unknown':matched?'matched':'missed']++;
    if(matched)this.pending={...proof,source:ref};
    return {credit,matched};
  }
}

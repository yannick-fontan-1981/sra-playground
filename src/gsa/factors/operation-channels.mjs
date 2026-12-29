// A negative result at a site and a non-responsive operation are
// different hypotheses. Count distinct interventions from the same
// visible state. An alternative operation must already have produced
// an observable change, and not have been tried from this state.
import {family} from './interaction.mjs';
import {opKey} from './effects.mjs';
const frameKey=s=>s.h+'x'+s.w+'/'+s.rows.map(a=>String.fromCharCode(...a)).join('|');
const group=t=>t&&!t.route&&!t.inputProjection&&['response','responseTo','activation'].includes(t.relation);
export const channelCounters='held carried evidence refused studied retracted transfers changes useful fruitless uncertain';
export class Channels{
  constructor(counts){this.counts=counts;this.clear()}
  clear(){this.visits=new Map();this.positive=new Map()}
  locate(s){
    const id=frameKey(s);
    let row=this.visits.get(id);
    if(!row){
      row={hits:new Set(),misses:new Map(),tried:new Set()};this.visits.set(id,row);
      if(this.visits.size>48)this.visits.delete(this.visits.keys().next().value);
    }
    return row;
  }
  observe(s,c,n,outcome){
    const k=family(c.d);
    if(!n||!k||outcome)return;
    const t=this.locate(s),input=opKey(c);
    t.tried.add(input);
    if(frameKey(s)!==frameKey(n)){
      t.hits.add(k);
      if(t.misses.get(k)?.size>=2)this.counts.retracted++;
      if(!this.positive.has(k))this.positive.set(k,new Set());
      this.positive.get(k).add(input);return;
    }
    if(!t.misses.has(k))t.misses.set(k,new Set());
    const line=t.misses.get(k);
    if(!line.has(input))this.counts.evidence++;
    line.add(input);
  }
  contradicted(t,k){
    const count=t.misses.get(k)?.size??0;
    // A block in a direction can be a wall. Keep the remaining
    // directions independent until the whole control set has failed.
    return !t.hits.has(k)&&count>=(k==='direction'?4:2);
  }
  compare(s,plan,options,actual){
    if(!group(plan))return;
    const m=this.counts,prior=family(plan.command.d),t=this.locate(s);
    if(!this.contradicted(t,prior))return;
    m.refused++;
    let best,score=-Infinity;
    for(const p of options){
      if(!group(p))continue;
      const c=actual(p.command,p),key=opKey(c),k=family(c.d);
      if(!k||k===prior||t.tried.has(key)||!this.positive.get(k)?.has(key)||this.contradicted(t,k))continue;
      m.studied++;
      const operation=p.operation,net=p.utility+(operation?.effect??0)/((operation?.trials??0)+1);
      if(net>score){score=net;best={choice:p,key,input:k}}
    }
    if(!best){m.held++;return {abstain:true}}
    const proof={changed:true,margin:best.choice.utility-plan.utility,
      switchInput:{from:prior,to:best.input,independent:t.misses.get(prior).size},modified:false};
    m.transfers++;
    return {...best,proof};
  }
}
export function keepActor(sensor,previous,s,n,counts){
  if(!previous?.actor||!n||sensor.window?.actor||frameKey(s)!==frameKey(n))return;
  const recognised=n.objects.find(t=>t.signature===previous.actor.signature);
  if(!recognised||!sensor.window)return;
  // The new intervention does not inherit the old effects. Only the
  // geometric reference can survive an unchanged public observation.
  sensor.window={...sensor.window,actor:recognised,authority:previous.authority,vector:previous.vector,
    rate:previous.rate,repeat:false};
  counts.carried++;
}

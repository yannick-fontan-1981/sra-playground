// Utilities use empirical interventions. A missing return has no sign.
// Upper probability for an untried action prices the chance of learning;
// there is no order or quota of trials for the two alternatives.
import {generation} from './generation.mjs';
import {contrasts,vocabulary} from './continuity-memory.mjs';

export const methods=contrasts(['proximal','opposed','repeated','changed'],true);
export function methodFacts(e){
  if(e.absent.filter(Boolean).length!==1)return;
  const i=Number(e.absent[0]);
  const {local,remote,opposed,repeated}=e.facts;
  const changed=i?remote:local;
  if([opposed,repeated,changed].some(v=>v==null))return;
  return {proximal:i,opposed,repeated,changed};
}

const posterior=(count,yes,bonus)=>{
  const mean=(yes+1)/(count+2);
  return {count,yes,mean,value:mean+(bonus?0.5/(count+1):0)};
};
const average=(a)=>a.reduce((s,t)=>s+t,0)/a.length;
function alternatives(row,bonus){
  return [0,1].map(i=>posterior(row.choices[i],row.success[i],bonus));
}

function local(receipts,keys,facts,bonus){
  const seen=receipts.find(t=>keys.every(k=>t.facts[k]===facts[k]));
  const [a,b,c,d]=seen?.counts??[0,0,0,0];
  return alternatives({choices:[a+b,c+d],success:[b,d]},bonus);
}

// The price is in units of remaining choices. It cannot make an
// unobserved operation certain, or rescue an infeasible continuation.
export function decideUtility(beliefs,facts,keys,cost,{collect=false,bonus=false,ignore=false}={}){
  const work=generation(cost,'compare-situations');
  const current=keys.every(k=>facts[k]!=null);
  const explore=collect&&current;
  const receipts=beliefs.receipts??[];
  const law=ignore?null:beliefs.law;
  const cases=law?.entries??[];
  if(!work.spend('comparisons',keys.length*(1+cases.length+(explore?receipts.length:0))))return;
  const live=cases.filter(t=>law.keys.every((k,j)=>facts[k]==null||Number(t.bits[j])===facts[k]));
  const absent=law?.keys.filter(k=>facts[k]==null)??[];
  const complete=live.length===(1<<absent.length);
  if(!work.spend('inspected',live.length*7+keys.length))return;
  const unknown=[posterior(0,0,false),posterior(0,0,false)];
  const conditional=complete?live.map(t=>alternatives(t,false)):[unknown];
  const rates=explore?local(receipts,keys,facts,bonus):unknown.map((r,i)=>
    ({...r,mean:average(conditional.map(c=>c[i].mean)),value:average(conditional.map(c=>c[i].mean)),
      count:conditional.reduce((n,c)=>n+c[i].count,0),yes:conditional.reduce((n,c)=>n+c[i].yes,0)}));
  const best=Number(rates[1].value>=rates[0].value);
  const immediate=rates[best].value;
  const after=average(conditional.map(pair=>Math.max(...pair.map(c=>c.mean))));
  const margin=after-immediate;
  const changed=conditional.filter(pair=>pair[1-best].mean>pair[best].mean).length;
  work.held(live.length+conditional.length);
  return {work:work.stats,source:explore?'episode-counts':complete?'relation':'unfamiliar',
    best,immediate,after,margin,changed,rates,absent,
    witnesses:live.map(t=>t.bits)};
}
export function chooseContact(state,e,cost,options){
  return decideUtility(state,e.facts,vocabulary,cost,{
    collect:options.learn,bonus:options.learn&&!options.greedy,ignore:options.forgetEffect});
}
export function chooseMethod(state,facts,cost,options){
  return decideUtility(state,facts,methods.variables,cost,{
    collect:options.learn,bonus:options.learn&&!options.greedy,ignore:options.forgetMeans});
}

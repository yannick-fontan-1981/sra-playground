// Estimate the probability that a proposed consequence will hold.
// Consequences about one and the same gesture must be scored together.
// No object identity, absolute position, level or world enters a class.
import {Evidence} from './evidence.mjs';
import {family} from './interaction.mjs';

const named=(p)=>Number.isFinite(p)&&p>=0&&p<=1;
const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
export function priorOf(t){
  if(named(t.basis?.confidence))return t.basis.confidence;
  const p=t.estimate?.value;
  if(named(p)&&typeof t.expect==='boolean')return t.expect?p:1-p;
}
// The assessment of a numerical proposal is not a prediction of a
// quantity. Its truth, like that of any relation, is binary.
export function clauses(t,action,method){
  const sign=typeof t.expect==='boolean'?t.expect:Array.isArray(t.expect)?'list':typeof t.expect;
  const prior=priorOf(t);
  const category=family(action);
  const operation=t.basis?.rule??method;
  const change=t.basis?.last!=null?t.expect!==t.basis.last:null;
  const context=[t.relation,sign,category,operation,change];
  return [ [t.relation], [t.relation,sign], [t.relation,sign,category],
    [t.relation,operation,change], context, context.concat([named(prior)?Math.floor(prior*4):null])]
    .map((row,i)=>JSON.stringify([i,...row]));
}
const mix=(losses,values)=>{
  const low=Math.min(...losses);
  const weights=losses.map(t=>Math.exp(-(t-low)));
  return weights.reduce((u,w,i)=>u+w*values[i],0)/weights.reduce((a,b)=>a+b,0);
};
export class Appraisal{
  history=new Evidence();
  losses=new Map();
  stamp=0;
  ask(t,action,method){
    const prior=priorOf(t),p=prior??.5;
    const keys=clauses(t,action,method);
    const records=keys.map(key=>this.history.estimate(key,.5));
    const rates=[p,...records.map(k=>k.value)];
    const losses=this.losses.get(t.relation)??rates.map(()=>0);
    const expected=mix(losses,rates);
    const proof={prior:prior??null,expected,frequency:records[0].value,
      observations:records[0].yes+records[0].no,previous:records[0].ref??null};
    return {proof,stamp:this.stamp,relation:t.relation,records,rates};
  }
  resolveTogether(experiments,ref){
    const batch=[],ledger=new Map();
    for(const {forecast,truth}of experiments){
      if(forecast.stamp!==this.stamp)throw Error('Observation already used');
      if(truth==null)continue;
      if(typeof truth!=='boolean')throw Error('Invalid verdict');
      const {records,rates,relation}=forecast;
      for(const f of records)batch.push({forecast:f,truth});
      if(!ledger.has(relation))ledger.set(relation,rates.map(()=>[]));
      rates.forEach((p,i)=>ledger.get(relation)[i].push((p-Number(truth))**2));
    }
    this.history.resolveTogether(batch,ref);
    for(const [relation,samples]of ledger){
      const old=this.losses.get(relation)??samples.map(()=>0);
      this.losses.set(relation,samples.map((s,i)=>old[i]+mean(s)));
    }
    this.stamp++;
  }
}

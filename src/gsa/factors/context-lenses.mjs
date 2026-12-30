// Keep the type, coherence, relation, role and operation identical.
// Circumstances form an unordered set. One reading can support many
// projections, but it never becomes multiple independent observations.
import {validMeaning} from './meaning-branches.mjs';

export const contextKeys=['position','material','size','peers','history'];
const width=contextKeys.length,full=(1<<width)-1;
export const subsets=Array.from({length:full+1},(_,i)=>i);
const bits=subsets.map(i=>contextKeys.flatMap((_,k)=>i&(1<<k)?[k]:[]));
const size=k=>bits[k].length;
const empty=()=>({yes:0,no:0});
const total=t=>t?.yes+t?.no||0;
const encode=(root,k,values)=>root.join('/')+'|'+k+'|'+values.join('/');
const readout=['local','related','finish'];
const common=['open','solid','one','one','initial'];
const orders={prefix:[0,1,3,7,15,31],history:[0,16,17,19,23,31]};
export const lensPolicies=[...Object.keys(orders),'nearest','pooled','learnt'];
function describe(path){
  if(path.length!==10||!validMeaning(path))throw Error('Missing semantic binding');
  const base=path.slice(0,5);
  const views=subsets.map(k=>{
    const fields=bits[k].map(j=>path[j+5]);
    return {k,id:encode(base,k,fields),fields};
  });
  return {root:base.join('/'),base,views};
}
const readLedger=(t,key)=>t?.get(key);
function increment(map,key,channel,outcome){
  if(!map.has(key))map.set(key,new Map());
  const rows=map.get(key);
  if(!rows.has(channel))rows.set(channel,empty());
  rows.get(channel)[outcome?'yes':'no']++;
}
export function lensPrior(models){
  const priors=new Map();
  for(const [base,k,fields,channel,yes,no]of models){
    if(!Array.isArray(base)||base.length!==5||!Number.isInteger(k)||k<0||k>full||
      !Array.isArray(fields)||fields.length!==size(k)||!readout.includes(channel)||
      ![yes,no].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000)||yes+no<3)
      throw Error('Invalid semantic projection');
    const context=common.slice();
    for(const [i,j]of bits[k].entries())context[j]=fields[i];
    if(!validMeaning([...base,...context]))throw Error('Unknown semantic context');
    const id=encode(base,k,fields);
    if(!priors.has(id))priors.set(id,new Map());
    if(priors.get(id).has(channel))throw Error('Repeated prior');
    priors.get(id).set(channel,{yes,no});
  }
  return priors;
}
function assess(fixed,acquired,k){
  const local=acquired??empty(),prior=fixed??empty();
  const conflict=!!(fixed&&acquired&&k===full&&(local.yes-local.no)*(prior.yes-prior.no)<0);
  const mass=conflict?0:Math.min(3,total(prior)),evidence=total(local)+mass;
  if(!evidence)return;
  const yes=local.yes+(mass?mass*prior.yes/total(prior):0);
  return {k,conflict,probability:(yes+1)/(2+evidence),evidence,fixed:total(prior),acquired:total(local)};
}
function summary(list,score,channel,path){
  let weight=0,estimate=0,exposure=0,leader,most=-Infinity;
  for(const t of list){
    const w=score(t);
    weight+=w;estimate+=w*t.probability;exposure+=w*t.evidence;
    if(w>most){most=w;leader=t}
  }
  if(!leader)return;
  const k=leader.k,depth=5+size(k);
  return {...leader,depth,channel,probability:estimate/weight,evidence:exposure/weight,
    inherited:k!==full,branch:[...path.slice(0,5),...bits[k].map(j=>path[j+5])],
    specific:contextKeys.flatMap((_,j)=>k&(1<<j)?[]:[path[j+5]]),views:list.length};
}
export function combineLens(list,policy,channel,path,losses){
  if(!list.length)return;
  if(Object.hasOwn(orders,policy)){
    let take;
    for(const t of list)if(orders[policy].includes(t.k)&&(!take||size(t.k)>size(take.k)))take=t;
    return take&&summary([take],()=>1,channel,path);
  }
  if(policy==='nearest'){
    const max=Math.max(...list.map(t=>size(t.k)));
    return summary(list.filter(t=>size(t.k)===max),()=>1,channel,path);
  }
  if(policy!=='pooled'&&policy!=='learnt')throw Error('Unknown context policy');
  const value=t=>policy==='learnt'?(losses?.[t.k]??0):0;
  const min=Math.min(...list.map(value));
  return summary(list,t=>Math.exp(min-value(t)),channel,path);
}

export class ContextLenses{
  constructor(priors=new Map(),policy='learnt'){
    this.priors=priors;
    this.policy=policy;
    this.bindings=new Map();
    this.counts=new Map();
    this.losses=new Map();
  }
  binding(path){
    const id=path.join('|');
    if(!this.bindings.has(id))this.bindings.set(id,describe(path));
    return this.bindings.get(id);
  }
  opinions(path,channel){
    if(!readout.includes(channel))throw Error('Unknown outcome');
    const {root,views}=this.binding(path);
    const list=[];
    for(const {k,id}of views){
      const t=assess(readLedger(this.priors.get(id),channel),readLedger(this.counts.get(id),channel),k);
      if(t)list.push(t);
    }
    return {list,losses:this.losses.get(root+'|'+channel)};
  }
  expect(path,channel){
    const {list,losses}=this.opinions(path,channel);
    return combineLens(list,this.policy,channel,path,losses);
  }
  observe(readings,withScore=true){
    // First collect all votes, eliminating an ambiguous reading and
    // duplicates of the same outcome at the same projection.
    const labels=new Map();
    for(const {path,values}of readings){
      const {root,base,views}=this.binding(path);
      for(const [channel,result]of Object.entries(values)){
        if(typeof result!=='boolean'||!readout.includes(channel))continue;
        for(const {k,id,fields}of views){
          const key=id+'|'+channel;
          if(!labels.has(key))labels.set(key,{root,base,k,id,fields,channel,result});
          else if(labels.get(key)?.result!==result)labels.set(key,null);
        }
      }
    }
    const costs=new Map();
    for(const item of labels.values())if(item){
      const {root,k,id,channel,result}=item;
      if(withScore){
        const t=assess(readLedger(this.priors.get(id),channel),readLedger(this.counts.get(id),channel),k);
        const p=t?.probability??.5;
        const name=root+'|'+channel;
        if(!costs.has(name))costs.set(name,new Map());
        const group=costs.get(name);
        if(!group.has(k))group.set(k,{n:0,sum:0});
        const row=group.get(k);
        row.n++;row.sum-=Math.log((result?p:1-p)*2);
      }
      increment(this.counts,id,channel,result);
    }
    for(const [name,group]of costs){
      if(!this.losses.has(name))this.losses.set(name,new Float64Array(full+1));
      const totals=this.losses.get(name);
      for(const [k,v]of group)totals[k]+=v.sum/v.n;
    }
    return labels;
  }
}

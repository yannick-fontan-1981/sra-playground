import {factors,linear,dimensions} from '../../src/gsa/factors/recipient-model.mjs';
export {factors,linear,dimensions};
export function groupOptions(options,label,mode,flat=false){
  return groupFeatures(options.map(q=>factors(q.record,mode,flat)),label);
}
export function groupFeatures(vectors,label){
  const grouped=new Map();
  let target;
  for(const [j,row]of vectors.entries()){
    const key=row.join(',');
    if(!grouped.has(key))grouped.set(key,{row,count:0});
    const t=grouped.get(key);t.count++;
    if(j===label)target=t;
  }
  if(label>=0&&!target)throw Error('Missing demonstration');
  const choices=[...grouped.values()];
  return {choices,target,n:vectors.length};
}
export function readGroup(g,weights){
  if(!g.target)return {rank:null,bound:null};
  const best=linear(weights,g.target.row);
  let ahead=0,tied=0;
  for(const t of g.choices){
    const value=linear(weights,t.row);
    if(value>best+1e-9)ahead+=t.count;
    if(Math.abs(value-best)<=1e-9)tied+=t.count;
  }
  return {rank:{ahead,tied},bound:{ahead:0,tied:g.target.count}};
}
export function trainingWorld(items){
  const trials=items.filter(u=>u.target&&u.n>1);
  return trials.map(u=>({...u,mass:1/trials.length}));
}
export function objective(worlds,weights,gradient,penalty){
  if(!worlds.length||weights.length!==gradient.length||!Number.isFinite(penalty)||penalty<0)
    throw Error('Invalid training problem');
  gradient.fill(0);
  let cost=0;
  for(const trials of worlds)for(const u of trials){
    const scale=u.mass/worlds.length;
    let max=-Infinity,total=0;
    for(const t of u.choices){
      t.activation=linear(weights,t.row);
      if(t.activation>max)max=t.activation;
    }
    for(const t of u.choices)total+=(t.prob=t.count*Math.exp(t.activation-max));
    cost+=scale*(Math.log(total)+max-u.target.activation);
    for(const t of u.choices){
      const v=scale*(t.prob/total-Number(t===u.target));
      for(const i of t.row)gradient[i]+=v;
    }
  }
  for(let i=0;i<weights.length;i++){
    cost+=penalty*weights[i]*weights[i]/2;
    gradient[i]+=penalty*weights[i];
  }
  return cost;
}
export function fit(worlds,{regularization,steps,rate},width=dimensions){
  if(!Number.isInteger(steps)||steps<1||!Number.isFinite(rate)||rate<=0)throw Error('Bad optimizer');
  const active=worlds.filter(w=>w.length);
  const vec=()=>new Float64Array(width);
  const w=vec(),m=vec(),v=vec(),d=vec(),model=vec();
  let best=Infinity,start,taken=0;
  for(let j=0;j<=steps;j++){
    const value=objective(active,w,d,regularization);
    if(!Number.isFinite(value))throw Error('Non-finite objective');
    if(j===0)start=value;
    if(value<best){model.set(w);best=value;taken=j}
    if(j===steps)break;
    const scale=rate*Math.sqrt(1-.999**(j+1))/(1-.9**(j+1));
    for(let i=0;i<width;i++){
      m[i]=.9*m[i]+.1*d[i];v[i]=.999*v[i]+.001*d[i]**2;
      w[i]-=scale*m[i]/(Math.sqrt(v[i])+1e-8);
    }
  }
  return {model,start,best,taken,active:active.length};
}

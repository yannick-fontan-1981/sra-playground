// A predicate has meaning here only by opposing two simultaneously
// offered actions. Keep a distinct question for an ordinary effect,
// for avoiding a loss and for a public transition to the next task.
import {vocabulary} from './response-learning.mjs';
export const channels=['change','credit','safety'];
export const result=(value,k)=>k==='change'?value>0:k==='credit'?value===2:value>=0;

// Widen from a particular pair of action families after a particular
// kind of response to all contexts for which the same relation exists.
// Compare quantities only when both arguments define the measurement.
export function dimensions(a,b){
  const parts=[];
  const diff=a.mask^b.mask;
  for(let i=0;i<vocabulary.length;i++)if(diff&(1<<i))parts.push([i,(a.mask&(1<<i))?1:-1]);
  for(let i=0;i<Math.min(a.values.length,b.values.length);i++){
    const x=a.values[i],y=b.values[i];
    if(Number.isFinite(x)&&Number.isFinite(y)&&x!==y)
      parts.push([vocabulary.length+i,Math.sign(x-y)]);
  }
  return parts;
}
const family=a=>a.mask&3;
const history=a=>(a.mask>>5)&3;
export function projection(a,b){
  const x=family(a),y=family(b);
  const context=1+Math.min(x,y)*4+Math.max(x,y);
  const keys=[0,context];
  if(history(a)===history(b))keys.push(context+(history(a)+1)*16);
  return {keys,parts:dimensions(a,b)};
}
export function update(table,a,b,weight=1){
  if(weight!==1&&weight!==-1)throw Error('Expected one contribution or its withdrawal');
  const p=projection(a,b);
  for(const channel of channels){
    if(!Number.isInteger(a.value)||!Number.isInteger(b.value))continue;
    const direction=+result(a.value,channel)-Number(result(b.value,channel));
    if(!direction)continue;
    for(const [j,sign]of p.parts)for(const k of p.keys){
      const key=channel+':'+k+':'+j;
      const r=table.get(key)??[0,0];
      r[0]+=direction*sign*weight;r[1]+=weight;
      if(r[1]<0||Math.abs(r[0])>r[1])throw Error('Inconsistent pair withdrawal');
      if(!r[1])table.delete(key);
      else table.set(key,r);
    }
  }
  return p;
}
export function summarize(episodes){
  const out=new Map();
  for(const rows of episodes)for(const choices of rows){
    for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++)update(out,choices[i],choices[j]);
  }
  return out;
}
// Each contributing source has unit mass, no matter how many copies
// of a predicate it contains. Do not transfer a single-source prior.
export function pool(maps){
  const totals=new Map();
  for(const m of maps)for(const [key,[net,n]]of m){
    const entry=totals.get(key)??[0,0];
    entry[0]+=net/n;entry[1]++;totals.set(key,entry);
  }
  return [...totals].filter(([,v])=>v[1]>1)
    .map(([k,[s,n]])=>[k,Math.round(s*1000),n]).sort(([a],[b])=>a<b?-1:a===b?0:1);
}
export function validated(entries){
  if(!Array.isArray(entries)||entries.length>3*81*64)throw Error('Invalid role comparisons');
  const learned=new Map();
  for(const t of entries){
    if(!Array.isArray(t)||t.length!==3)throw Error('Invalid comparison row');
    const [key,v,n]=t;
    if(typeof key!=='string'||!/^(change|credit|safety):([0-9]|[1-7][0-9]|80):([0-9]|[1-5][0-9]|6[0-3])$/.test(key)||
      !Number.isSafeInteger(n)||n<2||n>10000||!Number.isSafeInteger(v)||Math.abs(v)>1000*n||learned.has(key))
      throw Error('Invalid comparison');
    learned.set(key,[v/1000,n]);
  }
  return learned;
}
export function direction(learned,p,channel,{depth=2,live}={}){
  let votes=0,count=0,peak=0,linked=0,local=0,conflict=0;
  for(const [j,sign]of p.parts){
    let value=0,found=false,liveContrast;
    for(const context of p.keys.slice(0,depth+1)){
      const key=channel+':'+context+':'+j;
      const fixed=learned?.get(key),sampled=live?.get(key);
      if(fixed){
        const [net,n]=fixed;
        const prior=net/(n+1);
        if(found&&value*prior<0)conflict++;
        // A more specific relation is another estimate of the same
        // contrast. It can refine, never add another independent vote.
        value=prior;found=true;
        if(context)linked++;
      }
      if(sampled)liveContrast=sampled;
    }
    if(liveContrast){
      const [net,n]=liveContrast;
      if(found&&value*net<0)conflict++;
      value=(value+net)/(n+1);
      found=true;local++;
    }
    if(found){
      votes+=value*sign;count++;
      if(Math.abs(value)>Math.abs(peak))peak=value*sign;
    }
  }
  return {score:count?votes/count:0,peak,count,linked,local,conflict};
}
export function rank(choices,learned,options={}){
  const rows=choices.map(()=>({change:0,credit:0,safety:0}));
  let comparisons=0,applied=0,local=0,conflict=0,terms=0;
  for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++){
    const p=projection(choices[i],choices[j]);comparisons++;
    for(const channel of channels){
      const v=direction(learned,p,channel,options);
      const score=options.strong?v.peak:v.score;
      const delta=score/(choices.length-1);
      terms+=v.count;local+=v.local;conflict+=v.conflict;applied+=+(v.count>0);
      rows[i][channel]+=delta;rows[j][channel]-=delta;
    }
  }
  return {rows,comparisons,applied,terms,local,conflict};
}

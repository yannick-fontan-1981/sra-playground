// A pair of proposed actions is judged differently after observing a
// third. Require both responses inside each contributing source, then
// learn only the difference. A source that never saw one of the two
// responses cannot teach this interaction.
import {vocabulary} from './response-learning.mjs';
import {channels,result,projection} from './paired-preferences.mjs';

function field(x,j){
  return j<vocabulary.length?Number(!!(x.mask&(1<<j))):x.values[j-vocabulary.length];
}
function relative(q,a,b){
  if(!Number.isFinite(q))return;
  const left=Math.min(a,b),right=Math.max(a,b);
  return q<left?0:q===left?1:q<right?2:q===right?3:4;
}
export function cues(a,b,q){
  const {parts,keys}=projection(a,b);
  const result=[];
  for(const [j,sign]of parts){
    const r=relative(field(q,j),field(a,j),field(b,j));
    if(r!=null)result.push({j,r,sign});
  }
  return {result,keys};
}
const prefix=(channel,context,j,r)=>[channel,context,j,r].join(':');
export function teachLinks(episodes){
  const out=new Map();
  for(const episode of episodes)for(const group of episode){
    for(const q of group){
      if(q.value!==0&&q.value!==1)continue;
      for(const [i,a]of group.entries()){
        if(a===q)continue;
        for(const b of group.slice(i+1)){
          if(b===q)continue;
          const p=cues(a,b,q);
          for(const channel of channels){
            const sign=+result(a.value,channel)-Number(result(b.value,channel));
            // Equal outcomes dilute the contrast. They still constitute
            // observations of the proposed test.
            for(const {j,r,sign:d}of p.result)for(const k of p.keys){
              const name=prefix(channel,k,j,r);
              const row=out.get(name)??[0,0,0,0],i=2*q.value;
              row[i]+=sign*d;row[i+1]++;out.set(name,row);
            }
          }
        }
      }
    }
  }
  return out;
}
export function mergeLinks(sources){
  const totals=new Map();
  for(const source of sources)for(const [key,[a,n,b,m]]of source){
    if(!n||!m)continue;
    const vote=totals.get(key)??[0,0,0];
    // Range of the difference [-2,2]. Equal prior weight per world.
    vote[0]+=b/m-a/n;vote[1]+=m/(m+n);vote[2]++;
    totals.set(key,vote);
  }
  return [...totals].filter(([,v])=>v[2]>1&&Math.round(v[0]*1000)!==0)
    .map(([k,[d,p,n]])=>[k,Math.round(d*1000),Math.round(p*1000),n])
    .sort(([a],[b])=>a<b?-1:a===b?0:1);
}
export function checkLinks(rows){
  if(!Array.isArray(rows)||rows.length>3*81*64*5)throw Error('Invalid conditional bank');
  const out=new Map();
  for(const entry of rows){
    if(!Array.isArray(entry)||entry.length!==4)throw Error('Invalid conditional row');
    const [key,d,p,n]=entry;
    if(typeof key!=='string'||!/^(change|credit|safety):([0-9]|[1-7][0-9]|80):([0-9]|[1-5][0-9]|6[0-3]):[0-4]$/.test(key)||
       ![d,p,n].every(Number.isSafeInteger)||n<2||n>10000||p<0||p>1000*n||Math.abs(d)>2000*n||out.has(key))
      throw Error('Invalid conditional comparison');
    out.set(key,{delta:d/(1000*(n+1)),chance:p/(1000*n)});
  }
  return out;
}
export function projectLink(links,a,b,q,depth=2){
  const {result,keys}=cues(a,b,q);
  let delta=0,positive=0,terms=0;
  for(const {j,r,sign}of result)for(const channel of channels){
    let best;
    for(const k of keys.slice(0,depth+1)){
      const item=links.get(prefix(channel,k,j,r));
      if(item)best=item;
    }
    if(best){delta+=sign*best.delta;positive+=best.chance;terms++}
  }
  return {terms,delta:terms?delta/terms:0,chance:terms?positive/terms:0};
}

// Expected gain is the average of the best continuation after each
// possible public answer, less the value of the best fixed continuation.
// Both answers use the same surviving menu. Learn nothing from a probe
// without a measurement or with only one continuation.
export function contingency(links,choices,base,q,{depth=2,weight=1}={}){
  if(choices.length!==base.length||!q)throw Error('Invalid prospective comparison');
  const size=choices.length,changes=Array(size).fill(0);
  let terms=0,positive=0;
  for(let i=0;i<size;i++)for(let j=i+1;j<size;j++){
    const v=projectLink(links,choices[i],choices[j],q,depth);
    if(!v.terms)continue;
    const d=weight*v.delta/(size-1);
    changes[i]+=d;changes[j]-=d;terms+=v.terms;positive+=v.chance*v.terms;
  }
  const chance=terms?positive/terms:0;
  const same=base.map((s,i)=>s-chance*changes[i]);
  const changed=base.map((s,i)=>s+(1-chance)*changes[i]);
  const value=size?chance*Math.max(...changed)+(1-chance)*Math.max(...same)-Math.max(...base):0;
  return {terms,chance,same,changed,gain:value>1e-10?value:0};
}

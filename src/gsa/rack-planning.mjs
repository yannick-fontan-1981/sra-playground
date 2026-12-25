import {apply,thread,order,row,bound} from './rack-motion.mjs';

export const stateKey=s=>String.fromCharCode(s.focus,...s.a,...s.loc);
export function prepare(m){
  const both=m.goals.filter(t=>m.tools[t.k].free);
  const wanted=both.flatMap(t=>t.want);
  m.shared=new Set(wanted.filter(c=>wanted.filter(x=>x===c).length>m.tones.filter(x=>x===c).length));
  m.ops=m.tools.map((_,i)=>[1,2,3,4].map(d=>({d})).concat(
    m.tools.flatMap((t,k)=>t.free&&k!==i?[{take:k}]:[])));
  for(const t of m.goals){
    t.sources=t.want.map(c=>m.tones.flatMap((v,i)=>v===c?[i]:[]));
  }
  return m;
}
// The inventory on a carrier is a subsequence of the line. Empty
// positions are legal. Plan for the next unmet rank and for the
// freedom to pick up further loads. Never infer credit from a set.
export function potential(m,s){
  let score=0,profile='',done=true;
  for(const goal of m.goals){
    const {k,want,sources}=goal,t=m.tools[k],line=thread(m,s,k);
    let prefix=0;
    while(prefix<want.length&&want[prefix]===line[prefix])prefix++;
    const excess=line.length-prefix;
    const p=s.a[k*2],n=s.a[k*2+1];
    profile+=String.fromCharCode(prefix*16+excess);
    score+=(want.length-prefix)*11+excess*4;
    if(prefix===want.length)continue;
    done=false;
    if(!t.free){
      // A receiver has to be supplied through its tip. Any object
      // outside its column must pass below it before re-entry.
      for(let j=prefix;j<want.length;j++){
        let nearest=Infinity;
        for(const i of sources[j]){
          const q=s.loc[i],x=row(m,t,q),y=order(m,t,q);
          nearest=Math.min(nearest,Math.abs(p-x)+(x===p?Math.max(0,y-n+1):Math.abs(y-n)+1));
        }
        score+=nearest*1.7;
      }
    }else if(prefix<want.length){
      // A loaded tool can often move any number of its cubes with
      // one gesture. Reward approaching the next contact from inside.
      let nearest=Infinity;
      for(const i of sources[prefix]){
        const q=s.loc[i],x=order(m,t,q),y=row(m,t,q);
        const on=bound(m,s,k,q);
        const distance=Math.abs(p-y)+Math.abs(x-n)+(x<n?2:0);
        nearest=Math.min(nearest,distance+(on?4:0));
      }
      score+=nearest*.9;
    }
  }
  if(m.shared.size)for(let i=0;i<m.tones.length;i++)if(m.shared.has(m.tones[i])){
    for(const {k,want} of m.goals){
      const t=m.tools[k],x=order(m,t,s.loc[i]),p=row(m,t,s.loc[i]);
      const j=want.indexOf(m.tones[i]);
      const end=(t.v?m.h:m.w)-want.length+j;
      score+=Math.abs(s.a[k*2]-p)+Math.max(0,j-x,x-end)*4;
    }
  }
  return {profile:profile+String.fromCharCode(s.focus),score,done};
}
export const attempt=(s,op)=>stateKey(s)+'/'+(op.d??('take'+op.take));
function unwind(t,count){
  const path=[];
  for(;t.op;t=t.prev)path.push(t.op);
  return {path:path.reverse(),count};
}
export function rackPlan(m,limit,width=1024){
  let wave=[{s:m.s}];
  const seen=new Set([stateKey(m.s)]);
  let count=0;
  for(let d=1;d<=limit;d++){
    const list=[];
    for(const t of wave)for(const op of m.ops[t.s.focus]){
      if(m.refused?.has(attempt(t.s,op)))continue;
      const s=apply(m,t.s,op);
      if(s===t.s)continue;
      const k=stateKey(s);
      if(seen.has(k))continue;
      seen.add(k);count++;
      const {score,profile,done}=potential(m,s);
      const z={s,op,prev:t,score,profile};
      if(done)return unwind(z,count);
      list.push(z);
    }
    if(!list.length)return;
    list.sort((a,b)=>a.score-b.score);
    if(list.length>width){
      const diversity=new Map();
      for(const z of list){
        const size=diversity.get(z.profile)??0;
        diversity.set(z.profile,size+1);
        z.score+=size*22/width;
      }
      list.sort((a,b)=>a.score-b.score);
      list.length=width;
    }
    wave=list;
  }
}

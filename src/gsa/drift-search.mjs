import {row,column} from './drift-panel.mjs';
import {tile,beside,drift,visible,key,knownOpen} from './drift-mechanics.mjs';

// Only material that would intercept the proposed motion can be a
// useful brake. Bind its construction to the launch it would protect.
function* launch(m,s,op){
  const z=drift(m,s,op);
  if(!z)return;
  if(!z.lost)yield {z,ops:[op]};
  for(const q of z.path){
    if(tile(m,s,q)!=='o'||!visible(m,s,q)||q===s.p)continue;
    const brake={q},e=drift(m,s,brake);
    const t=e&&!e.lost&&drift(m,e.s,op);
    if(t&&!t.lost)yield {z:t,ops:[brake,op]};
  }
}
const removable=c=>c==='O'||c==='G'||c==='P';
export function* ordinary(m,s,reds){
  const support=s.p+s.g*m.w;
  if(removable(tile(m,s,support)))yield* launch(m,s,{q:support});
  for(const dx of [-1,1]){
    const q=beside(m,s.p,dx);
    if(q===null)continue;
    const c=tile(m,s,q);
    if(removable(c))yield* launch(m,s,{q});
    else if(knownOpen(c)||c==='+')yield* launch(m,s,{dx});
  }
  // Equivalent remote actuators are interchangeable until one of
  // them obstructs the reachable space. Preserve the nearest supports.
  const available=reds.filter(q=>visible(m,s,q)&&tile(m,s,q)==='R');
  const byDistance=q=>Math.abs(row(m,q)-row(m,s.p))+Math.abs(column(m,q)-column(m,s.p));
  const far=available.sort((a,b)=>byDistance(b)-byDistance(a))[0];
  for(const q of available)if(q===far||byDistance(q)===1)yield* launch(m,s,{q});
}
function tokens(m,reds,s){
  if(reds.length<4)return key(s);
  const reduced=new Map();
  for(const [q,c] of s.delta){
    if(m.map.get(q)==='R'&&[-1,1].every(d=>{
      const p=beside(m,q,d);
      return p==null||tile(m,s,p)==='#';
    }))continue;
    reduced.set(q,c);
  }
  return key({...s,delta:reduced});
}
export function landmarks(m){
  const reds=[],targets=[],seeds=[];
  for(const [p,c] of m.map){
    if(c==='R')reds.push(p);
    if(c==='+')targets.push(p);
    if(c==='P')seeds.push(p);
  }
  return {reds,targets,seeds};
}
export function exposure(m,s){
  const y=row(m,s.p);
  return Math.max(m.top-(y+(s.g<0?-6:-5)),y+(s.g<0?4:5)-m.bottom,0);
}
export function envelope(m){
  const all=[...m.map.keys()].map(q=>row(m,q));
  m.top=Math.min(...all);
  m.bottom=Math.max(...all);
}
export function explore(m,limit,cap=12500){
  const {reds,targets}=landmarks(m);
  envelope(m);
  let best,work=0;
  const prior=key(m.s);
  const stack=[[{s:m.s,ops:[]}]],seen=new Set();
  for(let d=0;d<limit&&d<stack.length;d++){
    if(!targets.length&&best&&!best.trapped&&d>best.ops.length+3)break;
    for(const a of stack[d]??[]){
      const code=tokens(m,reds,a.s);
      if(seen.has(code))continue;
      seen.add(code);
      if(++work>cap)return best;
      for(const {z,ops} of ordinary(m,a.s,reds)){
        const cost=d+ops.length;
        if(cost>limit)continue;
        const chain=a.ops.concat(ops);
        if(m.rejected.size&&m.rejected.has(prior+'/'+JSON.stringify(chain[0])))continue;
        if(z.credit)return {ops:chain,target:z.s.p,why:'contact',work};
        const gain=exposure(m,z.s);
        if(gain>0||z.frontier){
          const trapped=!z.frontier&&!reds.length&&[-1,1].every(dx=>{
            const p=beside(m,z.s.p,dx);
            return p==null||tile(m,z.s,p)==='#';
          });
          const score=Math.min(5,gain)*1.4+(z.frontier?1:0)-cost-(trapped?40:0);
          if(!best||score>best.score)best={ops:chain,score,gain,why:'survey',work,trapped};
        }
        if(!z.frontier)(stack[cost]??=[]).push({s:z.s,ops:chain});
      }
    }
  }
  return best;
}

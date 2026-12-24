// Recover all useful suppliers by inverse closure. Search the quotient
// by outstanding services, retaining the physical permutation of slots.
import {bestFirst} from './best-first.ts';
import {range} from './law-program.mjs';

export function shape(p,op,lo,hi){
  const v=[...p].map(Number);
  switch(op){
    case 'reverse':return v.reverse().join('');
    case 'shift':return p.at(-1)+p.slice(0,-1);
    case 'unshift':return p.slice(1)+p[0];
    case 'invert':return v.map(h=>lo+hi-h).join('');
    case 'alternate':return v.map((h,i)=>i%2?h:lo+hi-h).join('');
    case 'lower':
    case 'raise':{
      const d=op==='raise'?1:-1;
      if(v.some(t=>t+d<lo||t+d>hi))return;
      return v.map(h=>h+d).join('');
    }
  }
}
export const gap=(g,p)=>[...g].map((h,i)=>Number(h)-Number(p[i]));
const inverse={shift:'unshift',raise:'lower',lower:'raise'};
function closure(m,i){
  const g=m.goals[i];
  if(!g)return;
  const ops=new Set(m.tools.filter(Boolean)),paths=new Map([[g,{n:0}]]);
  for(const [p,{n}] of paths){
    if(paths.size>30000)return;
    for(const op of ops){
      const prev=shape(p,inverse[op]??op,m.lo,m.hi);
      if(prev&&!paths.has(prev))paths.set(prev,{n:n+1,op,then:p});
    }
  }
  return paths;
}
export function domains(m){
  m.paths=m.goals.map((_,i)=>closure(m,i));
  return m.goals.every((p,i)=>!p||m.paths[i]&&m.s.parts.some(t=>m.paths[i].has(t.p)));
}
export function offers(m,s){
  return m.paths.flatMap((set,i)=>{
    if(!set||s.sealed[i])return [];
    const candidates=s.parts.flatMap(({p,id},j)=>{
      if(!set.has(p))return [];
      const n=set.get(p).n,recipe=[];
      while(p!==m.goals[i]){
        const t=set.get(p);
        recipe.push(t.op);p=t.then;
      }
      return [{id,j,n,recipe}];
    });
    return [{i,goal:m.goals[i],preimages:set.size,candidates}];
  });
}
export const complete=(m,s)=>m.goals.every((p,i)=>!p||s.sealed[i]);

// An instruction names a focus change, a grip, a station or a test.
// A move with grip performs one exchange including the passive part.
export function perform(m,s,d){
  const i=s.focus,part=s.parts[i],g=m.goals[i];
  const z={...s,last:undefined};
  const leave=kind=>({s:z,kind}),stay=kind=>({s,kind});
  if(d==='reset')return {s:m.initial,kind:'reset'};
  if(d==='grip'){z.held=!s.held;return leave('grip')}
  if(d==='shape'||d==='test'){
    if(!s.held)return stay('free');
    if(d==='shape'){
      const op=m.tools[i];
      if(!op)return leave('absent');
      const p=shape(part.p,op,m.lo,m.hi);
      if(!p)return leave('range');
      z.parts=s.parts.slice();z.parts[i]={...part,p};
      return leave(op);
    }
    if(!g||s.sealed[i])return leave(!g?'blank':'latched');
    z.submitted=(s.submitted??[]).filter(t=>s.sealed[t.i]).concat({i,p:part.p}).sort((a,b)=>a.i-b.i);
    if(g===part.p){
      z.sealed=s.sealed.slice();z.sealed[i]=true;
      return leave('accept');
    }
    z.last={i,p:part.p,gap:gap(g,part.p)};
    return leave('feedback');
  }
  if(Number.isInteger(d)){
    if(d===i||d<0||d>=s.parts.length||s.held)return stay('refuse');
    z.focus=d;return leave('jump');
  }
  if(d!=='previous'&&d!=='next')return stay('refuse');
  const j=i+(d==='previous'?-1:1);
  if(!s.parts[j])return stay('edge');
  z.focus=j;
  if(!s.held)return leave('focus');
  z.parts=s.parts.slice();
  z.parts[i]=s.parts[j];z.parts[j]=part;
  return leave('swap');
}
export function predict(m,s,d){
  const out=perform(m,s,d);
  if(out.s!==s&&s.last&&!out.s.last&&out.s.submitted===s.submitted)
    out.s.submitted=s.submitted.filter(t=>s.sealed[t.i]);
  return out;
}
export function itinerary(m,s,budget,mayJump=true){
  const rows=range(s.parts.length),goals=rows.filter(i=>m.goals[i]&&!s.sealed[i]);
  const banks=new Map();
  const cost=t=>{
    let sum=0,max=0,admissions=0,sole=true;
    const used=new Set();
    for(const i of goals){
      if(t.sealed[i])continue;
      let best=Infinity,unique=-1;
      for(const [j,u] of t.parts.entries()){
        const r=m.paths[i].get(u.p);
        if(!r)continue;
        unique=unique===-1?j:-2;
        best=Math.min(best,r.n);
      }
      if(!Number.isFinite(best))return;
      if(unique<0||used.has(unique))sole=false;
      used.add(unique);
      sum+=best;max=Math.max(max,best);admissions++;
    }
    if(!admissions)return 0;
    // A distinct, indispensable supplier must be gripped and tested.
    // If two seals can share a supplier, only the maximum shape cost
    // is safe. A passive exchange can move two useful parts at once.
    let control=Number(!t.held);
    if(sole){
      control+=3*(admissions-1);
      if(!used.has(t.focus))control+=1+Number(t.held)*2;
    }
    return admissions+(sole?sum:max)+control;
  };
  const key=t=>{
    const mark=t.sealed.map(Number).join('');
    let good=banks.get(mark);
    if(!good){
      const open=goals.filter(i=>!t.sealed[i]);
      const cache=new Map();
      good=p=>{
        if(!cache.has(p))cache.set(p,open.some(i=>m.paths[i].has(p))?p:'-');
        return cache.get(p);
      };
      banks.set(mark,good);
    }
    return [mark,t.focus,+t.held,...t.parts.map(t=>good(t.p))].join('/');
  };
  const expand=t=>{
    const ids=['test','shape','grip','previous','next'];
    if(!t.held&&mayJump)ids.push(...rows.filter(j=>Math.abs(j-t.focus)>1));
    return ids.flatMap(d=>{
      if(d==='test'&&(!t.held||t.sealed[t.focus]||m.goals[t.focus]!==t.parts[t.focus].p))return [];
      if(d==='shape'&&(!t.held||!m.tools[t.focus]||!goals.some(i=>!t.sealed[i]&&m.paths[i].has(t.parts[t.focus].p))))return [];
      const op=perform(m,t,d);
      if(t===op.s||d==='shape'&&op.s.parts[t.focus].p===t.parts[t.focus].p)return [];
      return [{pose:op.s,price:1,step:d}];
    });
  };
  return bestFirst(s,key,cost,t=>complete(m,t),expand,budget,350000);
}

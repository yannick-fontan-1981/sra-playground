import {transition,identify,ray,closed,copy} from './processes.mjs';
import {move} from './scene.mjs';
import {distinct} from './collections.mjs';

const kinds=['agents','crates','mirrors','threats'];
const kind=(s,i)=>kinds.find(k=>s[k].includes(i));
const difference=(a,b)=>a.filter(i=>!b.includes(i));
const run=(g,s,d,rules)=>transition(g,s,d,rules);
const same=(a,b)=>a&&b?identify(a)===identify(b):a===b;
export function conversionDelta(s,z){
  return {removed:difference(s.crates,z.crates),gained:difference(z.crates,s.crates),
    surfaces:difference(z.bridges,s.bridges),loss:s.crates.length-z.crates.length};
}
export function newUse(g,z,i,rules){
  const bare={...z,bridges:z.bridges.filter(x=>x!==i)},result=[];
  for(const [k,p]of z.agents.entries())for(let d=1;d<=4;d++){
    if(g.step[d][p]!==i)continue;
    const enters=s=>run(g,{...s,turn:k},d,rules)?.agents[k]===i;
    result.push({k,d,available:enters(z),without:enters(bare)});
  }
  return result;
}
export function following(g,s,z,d){
  if(!move(d)||!z)return;
  const p=s.agents[s.turn],q=z.agents[s.turn],rear=g.step[[0,2,1,4,3][d]][p];
  const k=kind(s,rear);
  if(k&&q===g.step[d][p]&&z[k].includes(p)&&!z[k].includes(rear))return {rear,source:p,landing:q,k};
}
export function turnAway(g,z,d,rules,link){
  const next=d<=2?[3,4]:[1,2];
  return next.map(command=>{
    const n=run(g,z,command,rules);
    return {command,accessible:!!n,kept:n?.[link.k].includes(link.source),
      followed:!!following(g,z,n,command)};
  });
}
export function firstReceiver(g,s,d,range){
  if(!move(d))return;
  const origin=s.agents[s.turn],end=ray(g,s,origin,d,range);
  if(end==null)return;
  return {origin,end,k:kind(s,end),adjacent:g.step[d][origin]===end};
}
export function jointLanding(g,s,target){
  const sites=[target.end,target.origin],roles=['agents',target.k];
  const legal=sites.map((i,j)=>{
    const gate=g.barrier[i];
    const blocked=g.wall[i]||gate&&!gate.submerged&&closed(s,gate);
    const wet=(g.water[i]||gate?.submerged&&closed(s,gate))&&!s.bridges.includes(i);
    return !blocked&&(!wet||roles[j]==='crates'||roles[j]==='threats');
  });
  return {legal,together:legal.every(Boolean)&&sites[0]!==sites[1]};
}
export function boundary(g,s,radius,diamond=false){
  const p=s.agents[s.turn],x=p%g.w,y=Math.floor(p/g.w);
  return kinds.concat('bridges').flatMap(k=>s[k].flatMap(i=>{
    if(i===p)return [];
    const u=Math.abs(i%g.w-x),v=Math.abs(Math.floor(i/g.w)-y);
    const distance=diamond?u+v:Math.max(u,v);
    return [{k,i,distance,inside:distance<=radius}];
  }));
}
export function varyRecipients(g,s,d,rules,op){
  const predicted=q=>run(g,s,d,rules.with(s.turn,q));
  const baseline=predicted(op);
  const control=predicted({...op,area:op.area+1});
  const measured=boundary(g,s,op.area,op.diamond);
  const contrasts=distinct(measured.filter(t=>t.inside).map(t=>t.k)).map(k=>{
    const reduced=predicted({...op,ignore:k});
    const outside=baseline&&reduced?measured.filter(t=>!t.inside&&
      baseline[t.k].includes(t.i)!==reduced[t.k].includes(t.i)).map(t=>t.i):[];
    return {k,changed:!same(baseline,reduced),outside};
  });
  return {measured,contrasts,wider:!same(baseline,control)};
}
export function affected(s,z){
  if(!z)return [];
  return kinds.flatMap(k=>difference(s[k],z[k]).map(i=>({k,i})));
}
export function jointOrder(g,s,d,rules){
  const lead=s.turn;
  const out=[];
  for(let j=0;j<Math.min(s.agents.length,6);j++){
    if(j===lead)continue;
    for(const e of [d,[0,2,1,4,3][d]]){
      const both=(i,a,j,b)=>{
        const x=run(g,{...s,turn:i},a,rules);
        const y=x&&run(g,{...x,turn:j},b,rules);
        return y&&{...y,turn:lead};
      };
      const a=both(lead,d,j,e),b=both(j,e,lead,d);
      out.push({j,e,forward:!!a,reverse:!!b,commute:!!a&&same(a,b),
        moved:[affected(s,a).length,affected(s,b).length]});
    }
  }
  return out;
}
// A handoff is a change of operator after a deposit. Search the
// possible clearances without presupposing which receiver can take it.
export function deposits(s,z){
  return ['crates','mirrors'].flatMap(k=>difference(z[k],s[k]).map(i=>({k,i,
    deliveredBy:s.turn,from:s.agents[s.turn],retreat:z.agents[s.turn]})));
}
export function takeover(g,s,item,rules){
  const options=[];
  for(const d of [0,1,2,3,4]){
    const cleared=d?run(g,s,d,rules):s;
    if(!cleared?.[item.k].includes(item.i))continue;
    for(let j=0;j<Math.min(s.agents.length,6);j++){
      if(j===item.deliveredBy)continue;
      const z={...cleared,turn:j};
      for(let k=1;k<=4;k++){
        const after=run(g,z,k,rules);
        if(after&&!after[item.k].includes(item.i))options.push({withdraw:d,receiver:j,
          support:z.agents[j],command:k,released:cleared.agents[item.deliveredBy]});
      }
    }
  }
  return {direct:options.filter(t=>!t.withdraw),delayed:options.filter(t=>t.withdraw)};
}
export function permutation(s,z){
  const occupied=x=>kinds.flatMap(k=>x[k]).sort((a,b)=>a-b).join('/');
  if(occupied(s)!==occupied(z))return [];
  return s.agents.flatMap((from,i)=>{
    const to=z.agents[i];
    return from===to?[]:[{from,to,i,peer:s.agents.indexOf(to),replaces:kind(s,to)}];
  });
}
export function capability(g,z,rules,change){
  const {i,peer}=change;
  const local=rules.slice();
  local[i]=rules[peer]??{};
  if(peer>=0)local[peer]=rules[i];
  const probes=[];
  for(let d=1;d<=4;d++){
    const a=run(g,{...z,turn:i},d,rules),b=run(g,{...z,turn:i},d,local);
    if(!same(a,b))probes.push({d,individual:a?.agents[i],site:b?.agents[i]});
  }
  return probes;
}

// Movement is conditional on who is acting. A resource for one role
// can be a walking surface for another. Keep both the material under
// an object and the ordering of temporarily overlapping participants.
import {applies} from './cohorts.mjs';
export const winning=(g,s)=>g.docks.every(t=>s.p[g.roles.findIndex(r=>r.a===t.dock)]===t.i)&&g.bays.every(t=>s.v[t.i]===t.bay);
export function supports(r,s,k){
 const refusal=r.obstructions?.get(k);
 return r.walk.includes(s.v[k])&&(!refusal||refusal.material!==s.v[k]);
}
export function displace(g,s,d){
 const {roles,step}=g,{turn,p,v}=s;
 if(d.d===6&&roles[d.j])return {...s,turn:d.j};
 if(d===5)return {...s,turn:(turn+1)%p.length};
 if(!Number.isInteger(d)||d<1||d>4)return;
 const r=roles[turn],i=p[turn];let j=step[d][i];
 if(s.layer?.[i]!=null)return;
 if(s.over?.[i]!=null&&s.over[i]!==turn)return;
 const mobile=k=>k>=0&&(s.layer?.[k]===r.b||substance(g,s,k)===r.b&&!p.includes(k));
 const open=k=>{
  if(k<0)return false;
  if(mobile(k))return false;
  const n=p.indexOf(k),who=roles[n];
  if(who&&n!==turn)return r.walk.includes(who.a)&&!supports(r,s,k)&&s.layer?.[k]==null;
  if(s.layer?.[k]!=null)return false;
  if(g.conditions[k]&&v[k]===g.conditions[k].gate)return released(g,s,k)&&r.walk.includes(g.conditions[k].pass);
  return supports(r,s,k);
 };
 const nxt={...s,p:p.slice()};
 const transport=(source,target)=>{
   const layer={...s.layer};
   nxt.v=v.slice();
   if(layer[source]!=null)delete layer[source];
   else{
     nxt.v[source]=s.under?.[source]??r.walk[0];
     if(s.under?.[source]!=null){
       nxt.under={...s.under};delete nxt.under[source];
     }
   }
   target=g.portals[target]??target;
   if(p.some((q,k)=>q===target&&k!==turn))layer[target]=r.b;
   else{
     if(nxt.v[target]!==r.walk[0]){
       nxt.under={...nxt.under,[target]:nxt.v[target]};
     }
     nxt.v[target]=r.b;
   }
   nxt.layer=layer;
 };
 if(r.push&&mobile(j)){
  let to=step[d][j];if(!open(to))return;
  transport(j,to);
 }else if(open(j)){
   if(r.push===false){
    let back=step[d%2?d+1:d-1][i];
    if(mobile(back)){
      transport(back,i);
    }
   }
 }else return;
 if(g.portals[j]!=null){j=g.portals[j];if(!open(j))return}
 if(s.over?.[i]!=null||p.includes(j)){
  nxt.over={...s.over};delete nxt.over[i];
  if(p.includes(j))nxt.over[j]=turn;
 }
 nxt.p[turn]=j;return nxt;
}

export function pressure(g,s,pads){
 let n=0;
 for(let {i}of pads)if(s.p.includes(i)||s.v[i]!==g.start.v[i]||s.layer?.[i]!=null)n++;
 return n;
}
function released(g,s,i){
 const {pads}=g.conditions[i].group;
 return applies(g.op,pressure(g,s,pads),pads.length);
}
export function substance(g,s,k){
 const t=g.conditions[k];
 if(t&&s.v[k]===t.gate&&released(g,s,k))return t.pass;
 return s.v[k];
}
// Mistaking an icon for its substrate is testable by a refusal.
export function substrate(g,s,i,who){
  const r=g.roles[who],score=c=>g.step.slice(1).filter(a=>s.v[a[i]]===c).length;
  const possible=g.roles.flatMap(c=>c===r?[]:c.walk.slice(0,1).filter(v=>!r.walk.includes(v)).map(v=>({v,prior:Number(r.walk.includes(c.a))+score(v)})));
  return possible.sort((a,b)=>b.prior-a.prior)[0]?.v;
}

export function perspectives(g,s,i){
 const surface=substance(g,s,i);
 return g.roles.map((r,j)=>({actor:r.a,surface,
   supports:supports(r,s,i),moves:surface===r.b&&!s.p.includes(i),
   wall:r.walls?.includes(surface)??false,selected:j===s.turn}));
}
// Clearing the actor and clearing the transported object are distinct
// events. An underlying material can only be measured after both leave.
export function uncovered(g,before,after){
 const covered=(q,i)=>q.p.includes(i)||q.layer?.[i]!=null||q.under?.[i]!=null;
 const a=new Set(before.p.concat(Object.keys(before.layer??{}).map(Number),Object.keys(before.under??{}).map(Number)));
 return [...a].filter(i=>!covered(after,i)).map(i=>({i,
   prior:before.under?.[i]??before.v[i],actual:after.v[i],views:perspectives(g,after,i)}));
}

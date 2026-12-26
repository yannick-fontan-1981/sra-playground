// Two complementary ways of composing a movement with its prerequisites.
// First ask for a helper when an otherwise unreachable step needs one.
// Also allow self-directed intermediate repositioning by any participant.
import {alternatives} from './search.mjs';
import {layerSearch} from './diverse-search.mjs';
import {guide} from './approaches.mjs';
import {displace,pressure,winning} from './layers.mjs';

export function select(g,s,j){
 const step=(j+g.roles.length-s.turn)%g.roles.length,r=g.roles[j];
 return step>1&&g.direct?[{d:6,p:r.selectors[r.pair.indexOf(r.a)],j}]:Array(step).fill(5);
}
function standAt(g,s,j,target){
 const r=g.roles[j],start=select(g,s,j);
 if(!r.walk.includes(s.v[target])||s.p.includes(target))return;
 let open=[{s:{...s,turn:j},seq:start}];
 let seen=new Set([s.p[j]]);
 for(let {s:t,seq}of open)for(let d=1;d<=4;d++){
   const k=g.step[d][t.p[j]];
   if(seen.has(k)||k<0)continue;
   const u=displace(g,t,d);
   if(!u||u.v!==s.v)continue;
   seen.add(k);
   if(k===target)return {s:{...u,turn:s.turn},seq:seq.concat(d,select(g,u,s.turn))};
   open.push({s:u,seq:seq.concat(d)});
 }
}
function assisted(g,s,d){
 const v=displace(g,s,d);
 if(v)return {v,seq:[d]};
 const {turn,p}=s,r=g.roles[turn],i=p[turn];
 if(s.over?.[i]!=null&&s.over[i]!==turn||s.layer?.[i]!=null)return;
 const next=g.step[d][i];if(next<0)return;
 const target=(s.v[next]===r.b&&!p.includes(next)||s.layer?.[next]===r.b)?g.step[d][next]:next;
 if(target<0||p.includes(target)||r.walk.includes(s.v[target])||s.v[target]===r.b)return;
 let best;
 for(let j=0;j<g.roles.length;j++){
   const other=g.roles[j];if(j===turn||!r.walk.includes(other.a))continue;
   const support=standAt(g,s,j,target);
   if(!support||best&&support.seq.length>=best.seq.length)continue;
   const u=displace(g,support.s,d);
   if(u)best={v:u,seq:support.seq.concat(d)};
 }
 return best;
}
function lazy(g){
 const focus=g.roles.map((r,j)=>({r,j})).filter(({r})=>g.bays.some(c=>c.bay===r.b)||g.docks.some(c=>c.dock===r.a));
 return (s,left)=>{
  const proposals=[];
  for(let {r,j}of focus){
   const first=select(g,s,j),start={...s,turn:j};
   const queue=[{t:start,seq:first}],cost=new Int16Array(s.v.length).fill(32767);
   cost[s.p[j]]=first.length;
   for(let {t,seq}of queue){
     const who=t.p[j];if(seq.length>cost[who]||seq.length>=left)continue;
     for(let d=1;d<=4;d++){
       const dest=g.step[d][who];if(dest<0)continue;
       if(cost[dest]<=seq.length+1&&t.v[dest]!==r.b&&r.push)continue;
       let result=assisted(g,t,d);if(!result)continue;
       const {v}=result;
       const n=seq.length+result.seq.length;
       if(n>left)continue;
       if(v.v!==s.v||g.q.cells[v.p[j]].dock===r.a||g.q.cells[v.p[j]].plate!=null){
         const command=seq.concat(result.seq);
         proposals.push({command,project:()=>({state:v,cost:n})});
       }
       if(v.v===s.v&&n<cost[v.p[j]]){
         cost[v.p[j]]=n;
         queue.push({t:v,seq:seq.concat(result.seq)});
       }
     }
   }
  }
  return proposals;
 };
}

function positions(g){
 const roles=g.roles.map((r,j)=>{
  const assist=new Set();
  for(let [i,c]of g.start.v.entries()){
    if(!r.walk.includes(c))continue;
    if(g.roles.some(y=>y!==r&&y.walk.includes(r.a)&&!y.walk.includes(c)))assist.add(i);
  }
  return {r,j,assist};
 });
 return (s,left)=>{
  let proposals=[];
  for(let {r,j,assist} of roles){
   const selection=select(g,s,j);
   if(left<=selection.length)continue;
   let who=s.p[j],queue=[{s:{...s,turn:j},commands:selection}];
   const visited=new Set([who]);
   for(let {s:u,commands} of queue){
    if(commands.length>=left)continue;
    for(let d=1;d<=4;d++){
     const v=displace(g,u,d);if(!v)continue;
     const t=v.p[j];
     let changed=v.v!==u.v;
     if(!changed&&visited.has(t))continue;
     let seq=commands.concat(d);
     if(changed||g.q.cells[t].dock===r.a||g.q.cells[t].plate!=null||!changed&&assist.has(t)||winning(g,v)){
       proposals.push({command:seq,project:()=>({state:v,cost:seq.length})});
     }
     if(!changed){visited.add(t);queue.push({s:v,commands:seq})}
    }
   }
  }
  return proposals;
 };
}

function milestones(g,s){
 let v=g.bays.map(t=>s.v[t.i]===t.bay);
 let a=g.docks.map(t=>s.p[g.roles.findIndex(r=>r.a===t.dock)]===t.i);
 return v.concat(a,g.plates.map(t=>pressure(g,s,[t])===1)).map(Number).join('');
}
const stamp=x=>String.fromCharCode(x.turn,...x.p,...x.v)+(x.layer?JSON.stringify(x.layer):'{}')+JSON.stringify(x.over??{})+JSON.stringify(x.under??{});

export function compose(g,s,left) {
 const rank=guide(g),done=t=>winning(g,t);
 const primary=lazy(g);
 let solved=false,expanded=0;
 const goal={holds:t=>done(t)&&(solved=true),worth:()=>0,charge:v=>v};
 for(const [kind,limit] of [['assisted',4500],['diverse',7000],['individual',2700]]){
   const result=kind==='diverse'
     ?layerSearch(s,primary,done,stamp,t=>milestones(g,t),rank,left,limit,110)
     :alternatives(s,kind==='assisted'?primary:positions(g),[goal],{
       identify:stamp,remaining:left,limit,estimate:rank,complete:()=>solved});
   expanded+=result.expanded;
   const path=result.path??result.paths?.[0]?.path;
   if(path)return {expanded,kind,steps:path.flatMap(t=>t.command)};
 }
 return {expanded};
}

// Remove the walkers, keep the footprint of each required post and
// the other loads. Each abstract task must still have a detailed witness.
import {assignment} from './diverse-search.mjs';
import {arrange} from './seating.mjs';
import {alternatives} from './search.mjs';
import {change,goal,utility} from './formation.mjs';
import {sides,reverse,slot} from './joints.mjs';
const far=16384;
function reservations(g,data){
 const cost=new Map();
 function table(n,p,blocked){
   const graph=data.graph.get(n),nodes=graph.queue;
   const dist=new Int16Array(nodes.length).fill(far),open=[];
   for(let v of nodes)if(v.p===p&&!blocked.has(p)){open.push(v.i);dist[v.i]=0}
   for(let idx of open){
     const v=nodes[idx];
     for(let k of v.prev){
       const u=nodes[k];
       if(dist[k]!==far||blocked.has(u.p))continue;
       const e=u.out.find(t=>t.v===v);
       if(e?.posts&&e.posts.filter(t=>!blocked.has(t.from)&&!blocked.has(g.steps[e.d][t.from])).length<n)continue;
       open.push(k);dist[k]=dist[idx]+1;
     }
   }
   return (i,q)=>dist[graph.find(i,q)?.i]??far;
 }
 return s=>{
   const used=g.sockets.filter(t=>g.hues[s.b.indexOf(t.i)]===t.color);
   if(!used.length)return;
   const key=used.map(t=>t.i).join();
   if(!cost.has(key)){
     const locked=new Set(used.map(t=>t.i));
     const rows=new Map();
     const price=(s,t)=>{
       const p=s.b[t.j],q=s.grip[t.j],n=g.need[t.j];
       if(locked.has(p)||locked.has(t.i))return p===t.i?0:far;
       const k=n*g.n+t.i;
       if(!rows.has(k))rows.set(k,table(n,t.i,locked));
       return rows.get(k)(p,q);
     };
     cost.set(key,price);
   }
   return cost.get(key);
 };
}
// Estimate the cheapest distinct assignment within each class.
export function price(g,data,options={}){
 const fixed=reservations(g,data);
 const by=new Map();
 for(let t of data.tasks){
    const color=g.hues[t.j];
    if(!by.has(color))by.set(color,new Map());
    const rows=by.get(color);
    if(!rows.has(t.i))rows.set(t.i,[]);
    rows.get(t.i).push(t);
 }
 const groups=[...by.values()].map(c=>[...c.values()]);
 return s=>{
   let sum=0;
   const price=options.finish&&fixed(s);
   for(const group of groups){
     const rows=group.map(row=>row.map(t=>price?price(s,t):t.distance(s)));
     const best=assignment(rows,rows[0].length);
     if(best>=far)return far;
     sum+=best;
   }
   return sum;
 };
}
// A trip follows one load at a time, keeping the posts free for
// the whole formation and changing all exposed ports in one pulse.
// Stop only where the group can perform a useful operation or deliver.
function trips(g,s,data,opts){
 const out=[];
 for(let [j,p]of s.b.entries()){
   if(j===s.last||opts.finish&&g.sockets.some(t=>t.i===p&&t.color===g.hues[j]))continue;
   const occupied=new Set(s.b);occupied.delete(p);
   const n=g.need[j],plan=data.graph.get(n);
   const v=plan.find(p,s.grip[j]);if(!v)continue;
   const contested=p=>sides.some(d=>{
     const i=g.steps[d][p];
     return occupied.has(i)&&slot(s.grip[s.b.indexOf(i)],reverse[d]);
   });
   const goals=data.tasks.filter(t=>t.j===j&&t.distance(s)<far).map(t=>({d:plan.to(t.i),base:t.distance(s)}));
   const start={v,steps:0,overlap:0,hands:s.grip},seen=new Map([[v.i,start]]),queue=[start];
   for(let q of queue){
      for(let e of q.v.out){
        const to=e.v.p;
        if(occupied.has(to)||!goals.some(t=>t.d[e.v.i]+q.steps+1<=t.base+(opts.slack??8)))continue;
        const clash=sides.some(d=>{
          const i=g.steps[d][to];
          if(!occupied.has(i))return false;
          return slot(e.v.q,d)||slot(q.hands[s.b.indexOf(i)],reverse[d]);
        });
        if(clash)continue;
        let risk=q.overlap,hands=q.hands;
        if(e.posts){
          let ready=0,free=0;
          for(let t of e.posts){
            if(occupied.has(t.from)||occupied.has(g.steps[e.d][t.from]))continue;
            ready++;if(!contested(t.from))free++;
          }
          if(ready<n)continue;
          if(free<n)risk+=opts.conflict??1;
        }else{
          const b=s.b.slice();b[j]=to;
          const changes=hands.map((h,k)=>k===j?e.v.q:change(g,b[k],h,false));
          if(changes.some((a,k)=>a!==hands[k]&&sides.some(d=>slot(a,d)&&slot(a,d)<8&&b.includes(g.steps[d][b[k]]))))continue;
          hands=changes;
        }
        const prev=seen.get(e.v.i);
        const steps=q.steps+1;
        if(prev&&prev.steps+prev.overlap<=steps+risk)continue;
        const step={v:e.v,steps,overlap:risk,hands};
        seen.set(e.v.i,step);queue.push(step);
      }
   }
   const by=new Set();
   for(let {v:w,steps,overlap,hands}of seen.values()){
     if(by.has(w.p))continue;by.add(w.p);
     if(!steps||w.p===p||!g.ports.has(w.p)&&!g.sockets.some(t=>t.i===w.p&&t.color===g.hues[j]))continue;
     const b=s.b.slice(),grip=hands.slice();
     b[j]=w.p;grip[j]=w.q;
     out.push({j,state:{b,grip,last:j},risk:overlap+(opts.switch??5),cost:steps});
   }
 }
 return out;
}
export function outline(g,s,left,{data,...opts}){
 const priceOf=price(g,data,opts);
 function expand(s){
   const ops=[];
   for(let next of trips(g,s,data,opts)){
     const {state,j}=next;
     state.value=priceOf(state);
     if(state.value<far)ops.push({command:{j},project:()=>next});
   }
   return ops;
 }
 const estimate=s=>(opts.scale??2)*(s.value-(opts.delivered??0)*utility(g,s));
 const identify=v=>String.fromCharCode(...v.b,...v.grip,v.last??255);
 let found=false;
 const aim={holds:u=>goal(g,u)&&(found=true),worth:()=>0,charge:v=>v};
 const r=alternatives({b:s.b,grip:s.grip,value:priceOf(s)},expand,[aim],
   {identify,remaining:left,limit:opts.bound??12000,estimate,complete:()=>found});
 return {expanded:r.expanded,path:r.paths[0]?.path};
}
// Keep only complete physical proofs. An outline omits the approach
// of the people and can underestimate the required time or be wrong.
export function staged(g,s,left,{data,avoid,budget}){
 let expanded=0;
 for(let cost of [4,10]){
   const job=outline(g,s,left,{data,scale:2,switch:cost,conflict:6,finish:true,
     bound:Math.min(budget-expanded,3800)});
   expanded+=job.expanded;
   if(expanded>=budget)break;
   if(!job.path?.length)continue;
   let v=s;
   const plan=[],schedule=[];
   for(let {command:{j},edge:{state}}of job.path){
     const i=state.b[j];
     const t=data.tasks.concat(data.stations).find(t=>t.j===j&&t.i===i&&t.distance(v)<far);
     if(!t)break;
     if(i===v.b[j])continue;
     const base=data.create(v).sum;
     const hold=u=>u.b[j]===i&&data.create(u).sum<far;
     const order=u=>3*t.value(u,{mult:7})+.1*(Math.min(data.create(u).sum,far)-base);
     const r=arrange(g,v,left-plan.length,{data,order,hold,limit:Math.min(3600,budget-expanded),
       avoid:plan.length?undefined:avoid});
     expanded+=r.expanded;
     if(!r.path||expanded>=budget)break;
     v=r.path.at(-1).edge.state;
     schedule.push({j,i,start:plan.length,count:r.path.length,staged:!g.sockets.some(t=>t.i===i&&t.color===g.hues[j])});
     plan.push(...r.path);
     if(goal(g,v))return {path:plan,expanded,schedule};
   }
 }
 return {expanded};
}

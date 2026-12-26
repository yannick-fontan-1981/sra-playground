// Transport is projected twice. First relax the presence of other
// participants to measure where a useful formation could be assembled.
// A plan is only accepted after composing the full coupled transitions.
import {sides,reverse,slot} from './joints.mjs';
import {permits,change,moveGroup,name,goal,utility,attachments} from './formation.mjs';
import {assignment,layerSearch} from './diverse-search.mjs';
import {alternatives} from './search.mjs';
const far=1<<14;
const min=(a,f,z=far)=>{
 for(let t of a){let x=f(t);if(x<z)z=x}
 return z;
};
const encode=(p,q)=>q*65536+p;
function reach(g,poses,shapes,agent,n,gear){
 const seen=new Map(),queue=[];
 const add=(p,q)=>{
   const key=encode(p,q);
   const there=seen.get(key);
   if(there)return there;
   if(queue.length>=24576)return;
   const v={p,q,i:queue.length,prev:[],out:[]};
   seen.set(key,v);queue.push(v);return v;
 };
 for(let [j,p]of poses.entries())add(p,shapes[j]);
 const pass=p=>p>=0&&!g.wall[p];
 for(let u of queue){
    const {p,q}=u;
    const link=(v,d,posts)=>{
      if(!v)return;
      u.out.push({v,d,posts});v.prev.push(u.i);
    };
    const swap=g.exits[p],next=change(g,p,q,agent);
    if(swap>=0||next!==q)link(add(swap>=0?swap:p,next),5);
    for(let d of sides){
      const to=g.steps[d][p];if(!pass(to))continue;
      if(agent){link(add(to,q),d);continue}
      const posts=[];
      for(let k of sides){
         const pin=slot(q,k);
         if(!pin||!permits(g,pin,k,d))continue;
         const from=g.steps[k][p],target=g.steps[k][to];
         if(!pass(from)||!pass(target))continue;
         const hand=g.paired?(pin^8):0;
         if(g.paired&&!gear.has(reverse[k],hand))continue;
         posts.push({from,d:reverse[k],hand});
      }
      if(posts.length>=n)link(add(to,q),d,posts);
    }
 }
 const costs=new Map();
 function to(p,d=0,hand=0){
    const signature=encode(p,(hand<<3)+d);
    if(costs.has(signature))return costs.get(signature);
    const r=new Int16Array(queue.length).fill(far),q=[];
    for(let v of queue)if(v.p===p&&(!d||slot(v.q,d)===hand)){
      q.push(v.i);r[v.i]=0;
    }
    for(let i of q)for(let z of queue[i].prev)if(r[z]===far){
      r[z]=r[i]+1;q.push(z);
    }
    costs.set(signature,r);
    return r;
 }
 // A change of orientation can be shared. Work backwards from a
 // desired contact with an exact number of common interventions.
 // Waiting out a pulse is only free away from a transforming site.
 const coordinated=new Map();
 function timed(p,d,hand,left){
    const stamp=encode(p,(hand<<3)+d)+'/'+left;
    if(coordinated.has(stamp))return coordinated.get(stamp);
    const r=new Int16Array(queue.length).fill(far),line=[];
    if(!left){
      for(let v of queue)if(v.p===p&&slot(v.q,d)===hand){line.push(v.i);r[v.i]=0}
    }else{
      const after=timed(p,d,hand,left-1);
      for(let v of queue){
        const effect=v.out.find(e=>e.d===5);
        const cost=after[effect?effect.v.i:v.i];
        if(cost<far){r[v.i]=cost;line.push(v.i)}
      }
    }
    for(let i of line)for(let z of queue[i].prev){
      if(queue[z].q!==queue[i].q||r[z]<=r[i]+1)continue;
      r[z]=r[i]+1;line.push(z);
    }
    coordinated.set(stamp,r);return r;
 }
 const tools=new Set();
 if(agent)for(let v of queue)for(let d of sides)tools.add(slot(v.q,d)*8+d);
 return {queue,size:queue.length,to,timed,has:(d,h)=>tools.has(h*8+d),find:(p,q)=>seen.get(encode(p,q))};
}
function schedule(g,start){
 const gear=reach(g,start.a,start.hands,true);
 const graph=new Map();
 for(let n of new Set(g.need)){
   const ids=g.need.flatMap((v,i)=>v===n?[i]:[]);
   graph.set(n,reach(g,ids.map(i=>start.b[i]),ids.map(i=>start.grip[i]),false,n,gear));
 }
 const slots=g.sockets.map(({i,color})=>{
   const options=g.hues.map((h,j)=>h===color?graph.get(g.need[j]).to(i):null);
   return {i,color,options};
 });
 const demands=new Map();
 const size=g.w+g.h;
 const groups=[...g.leads.values()];
 const points=groups.flat().map(i=>({i,dist:gear.to(i)}));
 const create=s=>{
   const stamp=String.fromCharCode(...s.b,...s.grip);
   let hit=demands.get(stamp);if(hit)return hit;
   const poses=s.b.map((p,j)=>graph.get(g.need[j]).find(p,s.grip[j]));
   const rows=slots.map(({options})=>options.map((a,j)=>a?.[poses[j]?.i]??far));
   const sum=assignment(rows,poses.length);
   let missing=slots.filter(t=>g.hues[s.b.indexOf(t.i)]!==t.color);
   const approaches=[];
   for(let [j,v]of poses.entries()){
     if(!v||slots.some(t=>t.i===v.p&&t.color===g.hues[j]))continue;
     const need=g.need[j];
     const useful=missing.filter(t=>t.color===g.hues[j]);
     let nearest=min(useful,t=>t.options[j]?.[v.i]??far);
     if(nearest>=far)continue;
     for(let e of v.out){
        if(!useful.some(t=>t.options[j]?.[e.v.i]<nearest))continue;
        if(!e.posts){approaches.push({n:0});break}
        const posts=e.posts.map(t=>({p:t.from,d:gear.to(t.from,t.d,t.hand)}));
        approaches.push({n:need,posts});
     }
   }
   const item={sum,missing:missing.length,approaches};
   if(demands.size<42000)demands.set(stamp,item);
   return item;
 };
 const stage=(s,t,people)=>{
   if(!t.n)return 0;
   if(t.n===1)return min(t.posts,h=>min(people,(i)=>h.d[i]??far));
   const l=t.posts.map(h=>people.map(i=>h.d[i]??far));
   if(l.length===t.n)return assignment(l,people.length);
   let best=far;
   function choose(j,n,mask,w){
     if(w>=best)return;
     if(!n){best=w;return}
     for(let a=j;a+n<=l.length;a++)for(let k=0;k<people.length;k++){
       if(!(mask&(1<<k)))choose(a+1,n-1,mask|(1<<k),w+l[a][k]);
     }
   }
   choose(0,t.n,0,0);return best;
 };
 function rank(s,opt={}){
   const {sum,missing,approaches}=create(s);
   let cost=sum>=far?size*4:sum;
   const people=s.a.map((p,i)=>gear.find(p,s.hands[i])?.i);
   const near=min(approaches,t=>stage(s,t,people),size);
   let extra=0;
   if(opt.lock){
     for(let {i,dist}of points){
       if(s.b.includes(i))extra-=size/3;
       else if(s.a.includes(i))extra-=size/6;
       else extra+=min(people,k=>dist[k]??size,size/2);
     }
   }
   return (opt.w??2)*(cost+missing*(opt.done??5)+near*(opt.near??1)+extra*(opt.lock??0));
 }
 function task(target,j){
   const n=g.need[j],plan=graph.get(n),table=target.options[j],cache=new Map();
   function compose(v){
     if(!v)return {dist:far,entries:[]};
     if(cache.has(v.i))return cache.get(v.i);
     const dist=table[v.i],entries=[];
     function next(w,turns){
       for(let e of w.out){
         if(table[e.v.i]>=table[w.i])continue;
         const shared=g.paired&&g.ports.get(w.p)?.rotate;
         if(!e.posts){
           if(g.exits[w.p]===e.v.p){
             for(let a of e.v.out)if(a.posts&&table[a.v.i]<table[e.v.i]){
               const posts=a.posts.map(t=>{
                 const aim=gear.to(t.from,t.d,t.hand);
                 const origin=g.steps[reverse[t.d]][w.p];
                 if(origin<0||g.wall[origin])return {p:t.from,d:aim};
                 const there=gear.to(origin,t.d,t.hand);
                 return {p:t.from,d:aim.map((k,i)=>Math.min(k,there[i]))};
               });
               entries.push({posts,n});
             }
             if(!entries.length)entries.push({n:0});
             continue;
           }
           if(shared&&turns<3&&table[e.v.i]>0)next(e.v,turns+1);
           else entries.push({n:0});
           continue;
         }
         const make=joint=>({n,posts:e.posts.map(t=>({p:t.from,
           d:joint?gear.timed(t.from,t.d,t.hand,turns):gear.to(t.from,t.d,t.hand)}))});
         entries.push(make(false));
         if(shared)entries.at(-1).sync=make(true);
       }
     }
     next(v,0);
     const info={dist,entries};
     cache.set(v.i,info);return info;
   }
   const value=(s,opt={})=>{
     const v=plan.find(s.b[j],s.grip[j]);
     const {dist,entries}=compose(v);
     if(!dist)return 0;
     if(dist>=far)return far;
     const persons=s.a.map((p,i)=>gear.find(p,s.hands[i])?.i);
     const preparation=min(entries,t=>{
       const base=stage(s,t,persons);
       if(!t.sync||opt.sync===false)return base;
       const sync=stage(s,t.sync,persons);
       return Math.min(base+size,sync);
     },2*size);
     return dist*(opt.mult??1)+preparation*(opt.approach??1);
   };
   return {j,i:target.i,value,distance:s=>table[plan.find(s.b[j],s.grip[j])?.i]??far};
 }
 const tasks=slots.flatMap(t=>t.options.flatMap((v,j)=>v?[task(t,j)]:[]));
 const pattern=s=>String.fromCharCode(s.turn,...s.grip,...s.hands,
   ...slots.map(t=>s.b.indexOf(t.i)+1),...points.map(t=>s.b.includes(t.i)?2:s.a.includes(t.i)?1:0),
   ...s.b.map((p,j)=>attachments(g,s,j).map(t=>1<<(t.d-1)).reduce((a,b)=>a|b,0)));
 const stations=points.concat([...g.ports.keys()].map(i=>({i}))).flatMap(({i})=>g.hues.map((_,j)=>task({i,options:g.hues.map((_,k)=>
    k===j?graph.get(g.need[k]).to(i):null)},j)));
 return {rank,pattern,create,gear,graph,tasks,stations};
}
export function prepare(g,start){return schedule(g,start)}
export function arrange(g,s,left,opts={}){
 const data=opts.data??schedule(g,s);
 const reached=utility(g,s);
 const ids=sides.concat([5],s.a.map((_,k)=>-k-1));
 const ops=ids.map(command=>({command,project(t){
   const state=moveGroup(g,t,command);
   if(state)return {state};
 }}));
 const initial=ops.filter(t=>!opts.avoid?.has(t.command));
 const hold=opts.hold??(opts.partial?t=>utility(g,t)>reached:t=>goal(g,t));
 let done=false;
 const rank=opts.order??(t=>data.rank(t,opts));
 const iterate=t=>t===s?initial:ops;
 const limit=opts.limit??60000;
 if(opts.width)return layerSearch(s,iterate,hold,name,data.pattern,rank,left,limit,opts.width);
 const aim={holds:t=>hold(t)&&(done=true),worth:()=>0,charge:v=>v};
 const r=alternatives(s,iterate,[aim],{identify:name,remaining:left,limit,estimate:rank,complete:()=>done});
 return {expanded:r.expanded,path:r.paths[0]?.path};
}
// Try a binding of a supply to a requirement. Penalise changes which
// make a previously affordable global assignment impossible.
export function sequence(g,start,left,opts={}){
 const data=opts.data??prepare(g,start),sizes=opts.weights??[2.5];
 let expanded=0,best=[],visit=new Map();
 const ceiling=opts.ceiling??150000;
 const one=opts.limit??16000;
 const amount=utility(g,start);
 function recur(s,path,depth){
   const reached=utility(g,s);
   if(reached>amount+depth-1&&(!best.length||utility(g,best.at(-1).edge.state)<reached))best=path;
   if(reached===g.sockets.length)return path;
   if(expanded>=ceiling||path.length>=left)return;
   const key=name(s);
   if((visit.get(key)??Infinity)<=path.length)return;
   visit.set(key,path.length);
   const before=data.create(s);
   const cohort=data.tasks.filter(t=>!g.sockets.some(u=>s.b[t.j]===u.i&&u.color===g.hues[t.j])&&
       g.hues[s.b.indexOf(t.i)]!==g.hues[t.j]&&t.distance(s)<far);
   const score=t=>t.value(s,opts)+(opts.focus??0)*g.need[t.j]+(opts.long??0)*t.distance(s);
   const queue=opts.stable?cohort:cohort.sort((a,b)=>
      (opts.teamsFirst?g.need[b.j]-g.need[a.j]:0)||score(a)-score(b));
   for(let scale of sizes)for(let t of queue){
     if(expanded>=ceiling)return;
     const holding=u=>u.b[t.j]===t.i&&utility(g,u)>reached&&
        (data.create(u).sum<far||before.sum>=far);
     const rank=u=>{
       const v=data.create(u);
       const regression=v.sum>=far&&before.sum<far?100:0;
       const loss=Math.max(0,v.missing-before.missing);
       return scale*(t.value(u,opts)+loss*10+regression+(v.sum>=far?0:v.sum*(opts.side??.3)))+
          (opts.lock?data.rank(u,{w:.6,lock:opts.lock,near:.1}):0);
     };
     const p=arrange(g,s,left-path.length,{data,order:rank,hold:holding,limit:Math.min(ceiling-expanded,one),
       avoid:depth?undefined:opts.avoid,width:opts.width});
     expanded+=p.expanded;
     if(!p.path)continue;
     const out=recur(p.path.at(-1).edge.state,path.concat(p.path),depth+1);
     if(out)return out;
   }
 }
 const path=recur(start,[],0);
 return {expanded,path,best};
}
// Some actions reserve a whole set of participants. Try to keep
// channels open with idle loads, then release the smaller teams.
function variants(g,s,left,opts){
 const {hold,order}=opts;
 const ids=sides.concat([5],s.a.map((_,k)=>-k-1));
 const ops=ids.map(command=>({command,project(t){
    const state=moveGroup(g,t,command);if(state)return {state};
 }}));
 const initial=ops.filter(t=>!opts.avoid?.has(t.command)),targets=new Map();
 const eligible=t=>{
   if(!hold(t))return [];
   const id=name(t);
   if(!targets.has(id))targets.set(id,{holds:()=>true,worth:()=>0,charge:v=>v});
   return [targets.get(id)];
 };
 const iterate=t=>t===s?initial:hold(t)?[]:ops;
 const r=alternatives(s,iterate,[],{identify:name,remaining:left,limit:opts.limit,estimate:order,
    eligible,complete:()=>targets.size>=opts.amount});
 return {expanded:r.expanded,paths:r.paths.map(t=>t.path)};
}
export function delegate(g,s,left,opts={}){
 const data=opts.data??prepare(g,s);
 const sites=[...g.plates.keys()];
 let expanded=0;
 const ceiling=opts.ceiling??42000;
 const limit=()=>Math.min(ceiling-expanded,opts.limit??3000);
 const result=path=>({path,expanded});
 const fill=u=>sites.reduce((v,p)=>v+Number(u.b.includes(p)),0);
 let phase=[{s,path:[]}];
 for(let count=fill(s);count<sites.length;count++){
   const next=[];
   for(let {s:v,path}of phase){
     if(fill(v)>count){next.push({s:v,path});continue}
     const options=data.stations.filter(t=>g.plates.has(t.i)&&!v.b.includes(t.i)&&!g.plates.has(v.b[t.j])&&t.distance(v)<far);
     options.sort((a,b)=>a.value(v)-b.value(v));
     for(let t of options){
       if(expanded>=ceiling)break;
       const hold=u=>u.b[t.j]===t.i&&fill(u)>count;
       const order=u=>t.value(u,{mult:4})+g.w*(count-fill(u));
       const r=variants(g,v,left-path.length,{hold,order,limit:limit(),amount:count===sites.length-1?6:1,
         avoid:path.length?undefined:opts.avoid});
       expanded+=r.expanded;
       for(let p of r.paths)next.push({s:p.at(-1).edge.state,path:path.concat(p)});
       if(r.paths.length)break;
     }
   }
   if(!next.length)return result();
   phase=next.sort((a,b)=>a.path.length-b.path.length).slice(0,6);
 }
 const work=[];
 for(let {s:v,path}of phase){
   const teams=data.tasks.filter(t=>g.need[t.j]>1&&v.b[t.j]!==t.i&&t.distance(v)<far);
   teams.sort((a,b)=>g.need[b.j]-g.need[a.j]||a.value(v)-b.value(v));
   for(let t of teams){
     if(expanded>=ceiling)break;
     const hold=u=>u.b[t.j]===t.i&&utility(g,u)>utility(g,v);
     const order=u=>3*(t.value(u)+5*g.w*(sites.length-fill(u)));
     const r=arrange(g,v,left-path.length,{data,order,hold,limit:limit(),avoid:path.length?undefined:opts.avoid});
     expanded+=r.expanded;
     if(!r.path)continue;
     work.push({s:r.path.at(-1).edge.state,path:path.concat(r.path)});
     break;
   }
 }
 work.sort((a,b)=>a.path.length-b.path.length);
 for(let {s:v,path}of work){
   if(expanded>=ceiling)break;
   if(goal(g,v))return result(path);
   const end=sequence(g,v,left-path.length,{data,mult:9,weights:[3],side:.2,
      focus:4*(g.w+g.h),limit:limit(),ceiling:Math.min(11000,ceiling-expanded)});
   expanded+=end.expanded;
   if(end.path)return result(path.concat(end.path));
 }
 return result();
}

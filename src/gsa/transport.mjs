import { featureSearch } from './feature-search.ts';
import { bestFirst } from './best-first.ts';

// From the external edge of a block to the selected position.
export function shiftCarrier(scene,state,i,q){
  const t=scene.carriers[i],p=state.x[i];
  if(!t||q<t.lo||q>t.hi||q===p||(q-t.lo)%scene.s)return;
  const reach=q<p?q-scene.s:q+t.size*scene.s;
  return [reach,t.y];
}
export function flow(scene,state,move,options={}){
  const {carriers,links,s}=scene;
  const x=state.x.slice(),slots=state.slots.slice();
  x[move.i]=move.q;
  const events=[],touched=options.oneHop?new Set():undefined;
  function seat(i,pos){
    const j=(pos-x[i])/s;
    return j>=0&&j<carriers[i].size?carriers[i].first+j:-1;
  }
  for(let pass=0;pass<=carriers.length;pass++){
    const before=events.length;
    for(const [id,link]of links.entries()){
      const {from,to,x:pos}=link;
      const a=seat(from,pos),b=seat(to,pos);
      if(a<0||b<0||!slots[a]||slots[b])continue;
      if(options.forward&&carriers[from].y>carriers[to].y)continue;
      if(touched?.has(a)||touched?.has(b))continue;
      touched?.add(a);touched?.add(b);
      const token=slots[a];
      slots[a]=0;slots[b]=token;
      events.push({id,a,b,token});
    }
    if(events.length===before)return {state:{x,slots},events};
  }
}
function topology(scene){
  const {n,carriers,links,s}=scene;
  const edges=Array.from({length:n},()=>[]),starts=[],owner=[];
  for(const [i,{first,size,lo,hi}]of carriers.entries()){
    for(let k=0;k<size;k++)owner[first+k]=i;
    starts.push(Array.from({length:1+(hi-lo)/s},(_,d)=>lo+d*s));
  }
  function each(i,x,run){
    const {first,size,lo,hi}=carriers[i];
    for(let d=0;d<size;d++){
      const at=x-d*s;
      if(at>=lo&&at<=hi)run(first+d,at);
    }
  }
  const distances=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity));
  for(const {from,to,x}of links)each(from,x,(a,u)=>each(to,x,(b,v)=>{
    distances[a][b]=1;
    edges[a].push({a,b,u,v});
  }));
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    distances[i][j]=Math.min(distances[i][j],distances[i][k]+distances[k][j]);
  }
  return {starts,edges,owner,distances};
}

function estimate(scene,graph,state){
  const {slots,x}=state,{edges,distances,owner}=graph;
  const prepare=({a,b,u,v})=>Number(x[owner[a]]!==u)+Number(x[owner[b]]!==v)+
    (slots[b]?1.75:0);
  const goals=scene.goals;
  const hidden=goals.filter(g=>g.want<0);
  if(hidden.length){
    let nearest=Infinity;
    for(const g of hidden){
      if(!slots[g.k])return 0;
      for(const e of edges[g.k])nearest=Math.min(nearest,prepare(e));
    }
    return nearest+1;
  }
  let sum=0;
  for(const {k,want}of goals){
    if(slots[k]===want)continue;
    let best=Infinity;
    for(let a=0;a<slots.length;a++){
      if(slots[a]!==want)continue;
      for(const e of edges[a]){
        const n=distances[e.b][k];
        if(!Number.isFinite(n))continue;
        const cost=n*1.25+prepare(e);
        best=Math.min(best,cost);
      }
    }
    if(slots[k]){
      let vacancy=Infinity;
      for(const e of edges[k])vacancy=Math.min(vacancy,prepare(e));
      best+=2+vacancy;
    }
    sum+=4+best;
  }
  return sum;
}


export function transport(scene,state,budget,options={}){
  if(options.visibleOnly)scene={...scene,goals:scene.goals.filter(g=>g.want>0)};
  if(!scene.goals.length)return;
  const graph=topology(scene),simulate=options.reaction??flow;
  const hidden=scene.goals.filter(g=>g.want<0);
  const solved=p=>hidden.length?hidden.some(g=>!p.slots[g.k]):
    scene.goals.every(g=>p.slots[g.k]===g.want);
  const key=p=>String.fromCharCode(...p.x,...p.slots);
  let expanded=0,generated=0;
  // A pair of displacements can prepare one exchange. Try both orders.
  // A transfer (including an incidental one) interrupts the preparation.
  // This search is deliberately incomplete. An unrelated displacement
  // to prevent a later automatic effect may be missed.
  const moves=pose=>{
    const out=[],seen=new Set();
    expanded++;
    if(options.elementary){
      for(const [i,targets]of graph.starts.entries())for(const q of targets){
        if(pose.x[i]===q)continue;
        const step={i,q},result=simulate(scene,pose,step,options);
        if(result)out.push({pose:result.state,step:[step],price:1});
      }
      generated+=out.length;
      return out;
    }
    function attempt(list){
      let p=pose;
      const step=[];
      for(const a of list){
        if(p.x[a.i]===a.q)continue;
        const result=simulate(scene,p,a,options);
        if(!result)return;
        step.push(a);
        p=result.state;
        if(result.events.length){
          const id=key(p);
          if(!seen.has(id)){
            seen.add(id);
            out.push({pose:p,step,price:step.length});
          }
          return;
        }
      }
    }
    for(const bucket of graph.edges)for(const {a,b,u,v}of bucket){
      if(!pose.slots[a]||pose.slots[b])continue;
      if(options.forward&&scene.carriers[graph.owner[a]].y>scene.carriers[graph.owner[b]].y)continue;
      const p={i:graph.owner[a],q:u},q={i:graph.owner[b],q:v};
      attempt([p,q]);
      if(pose.x[p.i]!==u&&pose.x[q.i]!==v)attempt([q,p]);
    }
    generated+=out.length;
    return out;
  };
  const cost=p=>{
    const d=estimate(scene,graph,p);
    if(Number.isFinite(d))return (options.weight??3)*d;
  };
  // With irreversible exchanges only a forward model is justified.
  // The remaining command budget changes which continuations are legal.
  if(options.portfolio){
    const result=featureSearch({
      key:({pose,left})=>left+'/'+key(pose),
      solved:({pose})=>solved(pose),
      features({pose}){
        const correct=scene.goals.map(g=>g.want<0?!pose.slots[g.k]:pose.slots[g.k]===g.want);
        const remaining=correct.filter(ok=>!ok).length;
        const prefix=correct.indexOf(false);
        const mobile=scene.links.filter(link=>pose.x[link.from]===link.x||pose.x[link.to]===link.x).length;
        const atoms=pose.slots.flatMap((token,k)=>token?[token*scene.n+k]:[]);
        return {distance:cost(pose)??remaining,nearest:remaining,remaining,regions:0,
          inaccessible:0,mobility:mobile,landmarks:0,spread:0,atoms,
          prefixes:[prefix<0?correct.length:prefix,correct.length-remaining]};
      },
      *moves({pose,left}){
        if(left<=0)return;
        for(const edge of moves(pose))if(edge.price<=left)
          yield {actions:edge.step,state:{pose:edge.pose,left:left-edge.price}};
      }
    },{pose:state,left:budget},{limit:options.limit??50000,policies:['full','novelty','fa2']});
    if(result.status==='solved')return {steps:result.actions,expanded,generated,discover:hidden.length>0};
    return;
  }
  const steps=bestFirst(state,key,cost,solved,moves,budget,options.limit??50000);
  if(steps)return {steps:steps.flat(),expanded,generated,discover:hidden.length>0};
}

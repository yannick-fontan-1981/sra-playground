// A failed search is reusable only under restrictions of the same
// problem. The certificate is confined to this immutable relation.
import {contains,displacements,key,vector} from '../../factors/scene.mjs';

// Retain an exclusion for a fully explored simple coverage problem.
// The graph is unchanged, all later commands must extend a prefix of
// that problem and the number of remaining commands cannot increase.
export function inheritExclusion(state,from,to){
  const x=state.exclusion;
  if(!x)return;
  if(!x.admitted.has(to)||from!==x.at||state.visited.has(to)||
      !state.field.edges[from].some(e=>!e.barrier&&e.to===to)){
    state.exclusion=undefined;
    return;
  }
  x.left--;x.at=to;x.length++;
  x.admitted=new Set(state.field.edges[to].filter(e=>!e.barrier).map(e=>e.to));
}

export function consistentExclusion(state,allowed,remaining,goal,cost){
  const x=state.exclusion;
  if(!x)return;
  if(x.field!==state.field||x.goal!==goal||x.at!==state.where||remaining>x.left||
      !allowed.every(i=>x.admitted.has(i))||!cost.assess(1,allowed.length)){
    state.exclusion=undefined;
    return;
  }
  return {from:x.origin,at:x.at,extended:x.length,explored:x.explored};
}

export function exclude(state,allowed,remaining,goal,proof){
  if(!proof?.complete||!proof.required||proof.cut||proof.lack)return;
  state.exclusion={field:state.field,goal,at:state.where,origin:state.where,
    admitted:new Set(allowed),left:remaining,length:0,explored:proof.expanded};
}

// Change only ties in the order for search. Pixel inputs and laws are
// left untouched. The eight orders are not eight independent worlds.
export function orderSteps(points,edges,code){
  if(code==null)return;
  if(!Number.isInteger(code)||code<0||code>=8)throw Error('Unknown order');
  const i=code&1,j=1-i,a=(code&2)?-1:1,b=(code&4)?-1:1;
  for(const list of edges)list.sort(({to:x},{to:y})=>
    a*(points[x].p[i]-points[y].p[i])||b*(points[x].p[j]-points[y].p[j]));
}

// A competing direct control. It creates no extra forecast and can
// recover only after the current prediction has already failed.
export function reacquire(s,n,field,from,to,cost){
  const origin=field.points[from].p,target=field.points[to].p;
  const desired=key(vector(origin,target));
  if(!cost.assess(1,s.objects.length+n.objects.length))return;
  const pairs=displacements(s,n).pairs;
  if(!cost.test(pairs.length))return;
  const candidates=pairs.filter(({old,now,d})=>key(d)===desired&&contains(old.bbox,origin)&&
    contains(now.bbox,target)&&now.area<=384);
  const item=candidates.sort((a,b)=>Number(b.old.copies===1)-Number(a.old.copies===1)||
    b.old.area-a.old.area)[0];
  if(!item)return;
  const track={id:'observed',role:item.now.kind,offset:vector(target,item.now.p),anchor:item.now.p};
  return {track,from:item.old.p,to:item.now.p,matching:candidates.length};
}

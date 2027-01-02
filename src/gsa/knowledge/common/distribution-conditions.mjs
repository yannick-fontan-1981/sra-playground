// Derive contributions from an observed contact model. A rigid
// translation and the loss of coupling remain live contrasts.
import {transmit} from './transfer-search.mjs';
import {supportDomain} from './situated-supply.mjs';
import {assignment} from '../../factors/diverse-search.mjs';

export const sameDistribution=(a,b)=>!!a&&!!b&&a.agent===b.agent&&
  a.pool.length===b.pool.length&&a.pool.every((p,i)=>b.pool[i]===p);
export const reached=(x,a)=>x.destinations.every(j=>a.pool.includes(j));

export function propagate(x,s,d,mode='contact'){
  const t=x.next[s.agent]?.[d];
  if(!(t>=0))return;
  if(mode==='rigid'){
    const pool=s.pool.map(j=>x.next[j][d]);
    if(pool.some(j=>!(j>=0))||new Set(pool.concat(t)).size<=pool.length)return;
    return {agent:t,pool:pool.sort((a,b)=>a-b)};
  }
  const k=s.pool.indexOf(t);
  if(k<0)return {agent:t,pool:s.pool};
  if(mode==='static')return;
  const pair=transmit(x,[s.agent,t],d);
  if(!pair||s.pool.includes(pair[1]))return;
  const pool=s.pool.slice();pool[k]=pair[1];
  return {agent:t,pool:pool.sort((a,b)=>a-b)};
}

// A stationary resource may already meet its destination. Otherwise
// at least one support position must exist on the appropriate side
// for each transfer. Ignore other occupants when proving a lower bound.
export function distances(x,g,opts={}){
  const graph=new Map();
  if(!g.spend('links',2*x.sites.length*x.dirs.length))return;
  for(const j of x.sites)for(const d of x.dirs){
    const from=x.next[j][d],to=x.next[from]?.[d];
    if(from<0)continue;
    if(opts.anySide){
      if(!graph.has(from))graph.set(from,[]);
      graph.get(from).push(j);
    }else if(to>=0){
      if(!graph.has(to))graph.set(to,[]);
      graph.get(to).push(from);
    }
  }
  const rows=[];
  for(const end of x.destinations){
    const dist=new Map([[end,0]]),queue=[end];
    for(const q of queue){
      const adjacent=graph.get(q)??[];
      if(!g.spend('comparisons',1+adjacent.length))return;
      for(const j of adjacent)if(!dist.has(j)){
        queue.push(j);dist.set(j,dist.get(q)+1);
      }
    }
    rows.push(dist);
  }
  return rows;
}
export function available(x,rows,ctx,g,opts={}){
  const end=ctx.remaining;
  const price=x.destinations.length*x.state.pool.length;
  if(!g.spend('formed',price+x.state.pool.length+x.destinations.length))return;
  const stock=x.state.pool.map(id=>({id}));
  const roles=x.destinations.map(id=>({id,subject:id,beneficiary:'common-finish',
    from:end,until:end,requires:[['can-arrive']]}));
  const facts=roles.flatMap((r,i)=>stock.map(m=>({
    predicate:'can-arrive',args:{role:r.id,subject:r.subject,beneficiary:r.beneficiary,resource:m.id},
    from:0,until:end,seen:0,recheck:0,scope:'current',origin:m.id,kind:'projection',
    model:'contact',visibility:'visible',positive:rows[i].has(m.id)&&rows[i].get(m.id)<=end
  })));
  // The direct control retains the very same account while substituting
  // a second algorithm for the atlas shortage calculation.
  const shared=ctx.cost;
  const bill=opts.directCapacity?{get available(){return shared.available},
    budget:shared.budget,assess:(n,edges)=>shared.assess(n,edges)}:shared;
  return supportDomain({scope:'current',now:0,complete:true,stock,roles,facts},bill,
    {inherited:opts.stockOnly,within:'contact',reverse:opts.reverseEvidence,noIdentity:opts.localOnlyFit});
}

// Work items share a search account and a cache of assignment bounds.
// A state label is interchangeable only for the carried objects.
// Replacing the actor by the same permutation would lose contact access.
const stateKey=s=>s.agent+'/'+s.pool.join('/');
function evidenceOf(node){
  const list=[];
  for(let k=node;k.parent;k=k.parent)list.push({d:k.d,after:k.s});
  return list.reverse();
}
function frontier(){
  const at=new Map();
  let best=Infinity;
  return {
    add(v){if(!at.has(v.price))at.set(v.price,[]);at.get(v.price).push(v);best=Math.min(v.price,best)},
    next(){
      const vs=at.get(best);
      if(!vs)return;
      const v=vs.pop();
      if(!vs.length){
        at.delete(best);best=Infinity;
        for(const k of at.keys())if(k<best)best=k;
      }
      return v;
    }
  };
}

export function distribute(x,rows,ctx,g,opts,trace){
  const {cost,remaining}=ctx,b=cost.budget;
  if(reached(x,x.state)){trace.stop='already-established';return}
  if(!b.walks||!b.search||cost.available<=4||!g.spend('formed',1,1)){
    trace.stop='unavailable';return;
  }
  b.walks--;
  const stats={expanded:0,arcs:0,invalid:0,pruned:0,estimates:0,peak:1,cut:false};
  trace.effort=stats;
  const estimate=new Map(),known=new Map(),open=frontier();
  function bound(pool){
    const k=pool.join('/');
    if(estimate.has(k))return estimate.get(k);
    const n=pool.length;
    const loose=opts.localBound||n>8;
    if(!g.spend('constraints',n*n+(loose?0:n*2**(n-1))))return;
    stats.estimates++;
    const matrix=rows.map(r=>pool.map(j=>r.get(j)??Infinity));
    const result=loose?matrix.reduce((v,r)=>v+Math.min(...r),0):assignment(matrix,n);
    estimate.set(k,result);
    return result;
  }
  const s=x.state,h=bound(s.pool);
  if(h==null){trace.stop='bound-budget';return}
  if(h>remaining){trace.stop='insufficient-approach';return}
  const key=stateKey(s);
  known.set(key,0);open.add({s,price:h,steps:0,key,h});
  const dirs=opts.reverseDirections?[...x.dirs].reverse():x.dirs;
  let limited=false;
  for(;;){
    const u=open.next();
    if(!u){trace.stop=limited?'horizon':'no-joint-completion';return}
    if(known.get(u.key)!==u.steps)continue;
    if(!b.search){trace.stop='development-budget';stats.cut=true;return}
    b.search--;stats.expanded++;
    const depth=u.steps+1;
    for(const d of dirs){
      if(!g.spend('links',2+s.pool.length)){trace.stop='transition-budget';stats.cut=true;return}
      stats.arcs++;
      const v=propagate(x,u.s,d,opts.forceRigid?'rigid':'contact');
      if(!v){stats.invalid++;continue}
      const key=stateKey(v);
      if(known.get(key)<=depth)continue;
      const h=v.pool===u.s.pool?u.h:bound(v.pool);
      if(h==null){trace.stop='bound-budget';stats.cut=true;return}
      if(depth+h>remaining){
        if(Number.isFinite(h))limited=true;
        stats.pruned++;continue;
      }
      const next={s:v,d,steps:depth,parent:u,key,h,price:depth+(opts.unitWeight?1:2)*h};
      if(reached(x,v)){
        if(!g.spend('formed',depth,1)){trace.stop='projection-budget';return}
        return evidenceOf(next);
      }
      known.set(key,depth);open.add(next);
      stats.peak=Math.max(stats.peak,known.size);
    }
  }
}

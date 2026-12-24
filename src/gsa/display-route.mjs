// Search over continuations rather than geometric positions. Two arrivals
// at a cell are incomparable if a symbol, store, acquired demand, available
// supply or future coincidence differs.
import {effect,position,equalFace,residual} from './symbolic-transitions.mjs';
import {bestFirst} from './best-first.ts';

const dirs=[1,2,3,4];
export const now=m=>({p:m.current.pos,mask:m.current.face.mask,paint:m.current.face.paint,
  quantity:m.current.quantity,used:m.used,acquired:m.acquired,time:m.tick});
function advances(m,p,d){
  if(m.denied.has(p+'/'+d))return;
  const q=m.neighbors(p)[d];
  if(!m.floorAt.has(q))return;
  let to=q;
  const force=m.bands.get(q);
  if(force){
    while(m.floorAt.has(m.neighbors(to)[force]))to=m.neighbors(to)[force];
  }
  return {to,contact:q,force};
}
export function step(m,s,d){
  const a=m.edges[s.p]?.[d];
  if(!a)return;
  let count=s.quantity-m.rate,used=s.used;
  const bit=m.supply.get(a.to);
  if(bit&&!(s.used&bit)){used|=bit;count=m.full}
  const out={...s,p:a.to,quantity:count,used,time:s.time+1};
  const device=m.tools.find(t=>position(t,out.time)===out.p);
  let change;
  if(device){
    change=effect(m,device,s);
    out.mask=change.mask??s.mask;out.paint=change.paint??s.paint;
  }
  if(m.goals.some(t=>t.at===out.p&&t.guarded&&!equalFace(t.face,out)))return;
  const i=m.goals.findIndex(t=>t.at===out.p&&equalFace(t.face,out));
  if(i>=0)out.acquired|=1<<i;
  return {out,device,change,...a};
}
function distances(m){
  const lists=[];
  for(const i of m.cells){
    const found=new Array(m.cells.length).fill(Infinity),q=[i];
    found[i]=0;
    for(const p of q)for(const d of dirs){
      const a=m.edges[p]?.[d];
      if(a&&found[a.to]===Infinity){
        found[a.to]=1+found[p];
        q.push(a.to);
      }
    }
    lists.push(found);
  }
  return lists;
}
export function prepare(m){
  m.edges=m.cells.map(p=>m.neighbors(p).map((_,d)=>d?advances(m,p,d):undefined));
  m.dist=distances(m);
  m.limit=(1<<m.goals.length)-1;
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
function seek(m,from,left,test,estimate,bound){
  const repeat=m.tools.reduce((n,t)=>t.period?n*t.period/gcd(t.period,n):n,1);
  const phase=s=>s.time%repeat;
  const token=s=>[s.p,s.mask,s.paint,s.used,s.acquired,phase(s)].join('/');
  const frontier=new Map();
  const moves=s=>{
    const result=[];
    for(const d of dirs){
      const transition=step(m,s,d);
      if(!transition)continue;
      const {out:t}=transition;
      if(t.quantity<=0||s.quantity<=m.rate&&m.line.step!==1)continue;
      // Do not discard a later arrival with more reserve.
      const id=token(t);
      if((frontier.get(id)??[]).some(a=>a.time<=t.time&&a.quantity>=t.quantity))continue;
      if(!frontier.has(id))frontier.set(id,[]);
      frontier.get(id).push(t);
      result.push({pose:t,step:d,price:1});
    }
    return result;
  };
  const plan=bestFirst(from,s=>token(s)+'/'+s.quantity,estimate,test,moves,left,bound);
  m.expanded+=frontier.size;
  return plan;
}

function closeness(m,s,t){
  const missing=residual(s,t.face);
  let potential=m.dist[s.p][t.at],best=Infinity;
  for(const u of m.tools){
    if(missing[u.role]||u.role==='turn'&&missing.twist>0){
      for(const p of new Set(u.history))
        best=Math.min(best,m.dist[s.p][p]+m.dist[p][t.at]);
    }
  }
  if(Number.isFinite(best))potential=best;
  return potential+(missing.shape?2:0)+Math.max(0,(missing.twist??0)-1)+(missing.paint?1:0);
}

function value(m,s){
  let open=0,cost=Infinity;
  for(let i=0;i<m.goals.length;i++){
    if(s.acquired&(1<<i))continue;
    open++;cost=Math.min(cost,closeness(m,s,m.goals[i]));
  }
  if(!open)return 0;
  return (open-1)*15+1.25*(Number.isFinite(cost)?cost:5);
}
// A distant part of the model may still be missing. Search for a
// verifiable subgoal without losing a property already obtained. A detour
// also has to leave enough reserve to escape or to replenish it.
function progress(m,s,left){
  const open=m.goals.filter((_,i)=>!(s.acquired&(1<<i)));
  const safe=t=>t.quantity>m.rate&&(
    m.supply.size===0||open.some(g=>m.dist[t.p][g.at]*m.rate<t.quantity)||
    [...m.supply].some(([p,bit])=>!(t.used&bit)&&m.dist[t.p][p]*m.rate<t.quantity));
  const candidates=[];
  for(const g of open){
    const lacks=residual(s,g.face);
    for(const role of ['shape','turn','paint']){
      if(!(role==='turn'?lacks.twist:lacks[role]))continue;
      const available=m.tools.filter(t=>t.role===role);
      if(!available.length)continue;
      const improves=t=>{
        const left=residual(t,g.face);
        if(role==='shape'?left.shape:role==='turn'?left.twist!==0:left.paint)return false;
        if(!lacks.shape&&left.shape||!lacks.paint&&left.paint||lacks.twist===0&&left.twist!==0)return false;
        return safe(t);
      };
      const distance=t=>Math.min(...available.map(x=>m.dist[t.p][position(x,t.time)]));
      const path=seek(m,s,Math.min(left,Math.ceil(m.full/m.rate)),improves,t=>improves(t)?0:distance(t),6000);
      if(path?.length)candidates.push({path,score:path.length+(role==='shape'?-2:0)});
    }
  }
  return candidates.sort((a,b)=>a.score-b.score)[0]?.path;
}
function explore(m,s,left){
  // Seek reachable information in an occluded world. A cell outside the
  // current window is a question and cannot silently become a corridor.
  const free=[...m.floorAt];
  const unknown=i=>i!=null&&!m.wall.has(i)&&!m.floorAt.has(i);
  const options=[];
  for(const p of free){
    const cost=m.dist[s.p][p];
    if(!cost||!Number.isFinite(cost)||cost>left)continue;
    const exits=m.neighbors(p).slice(1).filter(unknown).length;
    const supply=!!(m.supply.get(p)&~s.used);
    const needed=m.full>s.quantity&&s.quantity<=m.full*0.6;
    const targets=m.goals.filter((_,i)=>!(s.acquired&(1<<i)));
    const useful=m.tools.some(t=>position(t,s.time+cost)===p&&
      (targets.length?targets.some(g=>residual(s,g.face)[t.role]):!m.sampled.has(t.icon)));
    const visits=m.visits.get(p)??0;
    if(exits||useful||supply){
      const gain=(exits?2+exits:0)+(supply&&needed?8:0)+(useful?10:0);
      // Estimate how much unseen space the next viewpoint could expose
      // while searching for an instrument missing from the visible map.
      const missingTypes=new Set();
      for(const g of targets){
        const needed=residual(s,g.face);
        for(const role of ['turn','shape','paint']){
          if((role==='turn'?needed.twist:needed[role])&&!m.tools.some(t=>t.role===role))
            missingTypes.add(role);
        }
      }
      let returnCost=0;
      if(m.fog&&missingTypes.size>1&&!useful){
        // Before committing to a detour for several still unlocated tools,
        // prefer information for which the return cost is bounded.
        const home=Math.min(...targets.map(g=>m.dist[p][g.at]));
        if(Number.isFinite(home))returnCost=0.38*home;
      }else if(m.fog&&missingTypes.size===1){
        let possible=0;
        for(const u of m.cells){
          if(!unknown(u))continue;
          const d=Math.abs(u%m.width-p%m.width)+Math.abs(Math.floor(u/m.width)-Math.floor(p/m.width));
          if(d<=3)possible+=4-d;
        }
        returnCost=-0.18*possible;
      }
      options.push({to:p,gain:gain-0.6*cost-4*visits-(supply&&!needed?4:0)-returnCost});
    }
  }
  for(const o of options.sort((a,b)=>b.gain-a.gain).slice(0,6)){
    const protectedAspect=t=>!m.fog||m.goals.every((g,i)=>{
      if(t.acquired&(1<<i))return true;
      const had=residual(s,g.face),has=residual(t,g.face);
      return !(!had.shape&&has.shape||had.twist===0&&has.twist!==0||!had.paint&&has.paint);
    });
    const path=seek(m,s,left,t=>t.p===o.to,t=>protectedAspect(t)?m.dist[t.p][o.to]:undefined,3000);
    if(path?.length)return path;
  }
}
export function itinerary(m,left){
  m.expanded=0;
  const s=now(m);
  const goal=m.goals.length&&s.acquired!==m.limit;
  const missing=m.goals.some((g,i)=>!(s.acquired&(1<<i))&&g.face.paint!==s.paint)&&
    m.tools.every(t=>t.role!=='paint');
  if(goal&&(!missing||m.goals.length>1)){
    const result=seek(m,s,left,t=>t.acquired===m.limit,t=>value(m,t),38000);
    if(result?.length)return {path:result,purpose:'fulfil'};
    if(m.goals.length>1){
      const first=seek(m,s,left,t=>t.acquired!==s.acquired,t=>value(m,t),12000);
      if(first?.length)return {path:first,purpose:'secure'};
    }
  }
  if(m.fog&&goal){
    const partial=progress(m,s,left);
    if(partial)return {path:partial,purpose:'preserve'};
  }
  const probe=explore(m,s,left);
  if(probe?.length)return {path:probe,purpose:'discover'};
}

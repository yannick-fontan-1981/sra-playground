// Geometric alternatives from public rasters. No game key or demonstration.
// A discrete track, a complementary socket, or a translated non-convex copy
// motivates a test. A shape match alone never establishes control.
export const dirs=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
const key=(x,y)=>x+','+y;
const at=(a,b)=>a.x===b.x&&a.y===b.y;
const step=(p,d,s)=>({x:p.x+dirs[d][0]*s,y:p.y+dirs[d][1]*s});
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export function parts(rows){
 const w=rows[0].length,h=rows.length,seen=new Set(),out=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const ink=rows[y][x],p=x+y*w;
  if(seen.has(p))continue;
  const cells=[p];seen.add(p);
  let l=x,r=x,b=y;
  for(const q of cells){
   const u=q%w,v=(q-u)/w;
   l=Math.min(l,u);r=Math.max(r,u);b=Math.max(b,v);
   for(let d=1;d<=4;d++){
    const i=u+dirs[d][0],j=v+dirs[d][1],s=i+j*w;
    if(rows[j]?.[i]!==ink||seen.has(s))continue;
    seen.add(s);cells.push(s);
   }
  }
  if(cells.length<3||cells.length>400||r-l>24||b-y>24)continue;
  const offsets=cells.map(q=>q-l-y*w).sort((a,b)=>a-b);
  out.push({ink,x:l,y,w:r-l+1,h:b-y+1,size:cells.length,shape:offsets.join('.')});
 }
 return out;
}
const square=a=>a.w===a.h&&a.w>=2&&a.w<=10;
const full=a=>a.size===a.w*a.h;
const relative=(a,b)=>[b.x-a.x,b.y-a.y];
function tracks(all,identity){
 const groups=new Map();
 for(const p of all)if(square(p)&&full(p)){
  const k=key(p.ink,p.w);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(p);
 }
 const options=[];
 for(const dots of groups.values()){
  if(dots.length<7)continue;
  const size=dots[0].w,origin=dots[0];
  const peers=all.filter(p=>square(p)&&p.w===size&&p.ink!==origin.ink);
  for(const pitch of [size*2]){
   const aligned=p=>relative(origin,p).every(v=>v%pitch===0);
   if(!dots.every(aligned))continue;
   const nodes=peers.filter(aligned);
   const gaps=nodes.filter(a=>a.size===size*size-1);
   const goals=nodes.filter(t=>full(t)&&(!identity||t.ink===identity.goal));
   const actors=gaps.length>1?gaps.filter(p=>p.ink===identity?.actor):gaps;
   if(actors.length!==1||goals.length!==1||goals[0].ink===actors[0].ink)continue;
   const start=actors[0],target=goals[0],tiles=[...dots,...gaps,target];
   // A graph must have an actual intervening bridge for each step.
   const bridges=all.filter(p=>square(p)&&p.w===size&&full(p)&&!aligned(p));
   if(!bridges.length)continue;
   const edges=[];
   for(const p of tiles)for(const d of [1,2,3,4]){
    const q=step(p,d,pitch),mid=step(p,d,size);
    if(tiles.some(t=>at(t,q))&&bridges.some(t=>at(t,mid)))edges.push([p.x,p.y,d]);
   }
   if(edges.length<2*(tiles.length-1))continue;
   options.push({kind:'bridge',start,target,pitch,edges,risks:gaps.filter(t=>t!==start)});
  }
 }
 return options;
}
export function interpretations(rows,identity){
 const all=parts(rows),options=tracks(all,identity);
 for(const a of all){
  if(a.w<3||a.h<3)continue;
  if(square(a)&&a.size===a.w*a.h-1&&a.w>=4){
   const possible=all.filter(b=>b.ink===a.ink&&b.size===4*(a.w-1)&&b.w===a.w&&b.h===a.h&&
    relative(a,b).every(d=>d%a.w===0)&&distance(a,b)>=a.w*2);
   if(possible.length===1)options.push({kind:'socket',start:a,target:possible[0],pitch:a.w});
  }
  if(a.size<12||a.size>=a.w*a.h*.83)continue;
  const copies=all.filter(b=>b.ink!==a.ink&&b.shape===a.shape);
  if(copies.length!==1)continue;
  const b=copies[0];
  // A second figure mirrored across a separator is evidence for an
  // indirect actuator. The copy at rest and the copy in motion compete.
  if(distance(a,b)<Math.max(a.w,a.h))continue;
  const siblings=all.filter(t=>t.w===a.w&&t.h===a.h&&t!==a&&t!==b);
  const twin=siblings.find(t=>t.ink!==a.ink&&t.ink!==b.ink&&
    ((t.x===a.x&&a.y!==t.y)||(t.y===a.y&&t.x!==a.x))&&
    Math.abs(t.size-a.size)<=a.size/4);
  if(twin)options.push({kind:'copy',start:a,target:b,twin});
 }
 return options;
}
export function route(m,max){
 const q=[{p:m.current,path:[],cost:0}],seen=new Set();
 while(q.length){
  if(m.risks?.length)q.sort((a,b)=>a.cost-b.cost);
  const {p,path,cost}=q.shift();
  if(at(p,m.target))return path;
  if(path.length>=max||seen.size>3000||seen.has(key(p.x,p.y)))continue;
  seen.add(key(p.x,p.y));
  const moves=[1,2,3,4].filter(d=>!m.forbidden.has([p.x,p.y,d].join())&&
    (!m.edges||m.edges.some(([x,y,a])=>p.x===x&&p.y===y&&a===d)));
  const rank=d=>{
    const q=step(p,d,m.pitch);
    return distance(q,m.target)+(m.kind==='socket'?Math.abs(Math.abs(q.x-m.target.x)-Math.abs(q.y-m.target.y))*.1:0);
  };
  moves.sort((a,b)=>rank(a)-rank(b));
  for(const d of moves){
   const next=step(p,d,m.pitch);
   if(next.x<0||next.y<0||next.x+m.start.w>m.width||next.y+m.start.h>m.height)continue;
   if(path.length+1+distance(next,m.target)/m.pitch<=max){
    // An unbound peer could occupy its own cell or the immediate approach.
    const danger=m.risks?.reduce((s,r)=>s+(distance(next,r)<=m.pitch?4:0)+
      (distance(next,r)===m.pitch&&at(step(next,d,m.pitch),r)?4:0),0)??0;
    q.push({p:next,path:[...path,d],cost:cost+1+danger});
   }
  }
 }
}
const inverse=d=>d%2?d+1:d-1;
const axis=d=>d<=2?'y':'x';
export class RelationSearch {
 constructor(detours){this.detours=detours}
 landmarks(proposal){
  const m=this.model;
  if(!m?.pitch||!proposal)return;
  return {actor:m.start,target:m.target,pitch:m.pitch,sign:{...m.sign},support:proposal.support};
 }
 history=new Map();
 boundary(){this.model=undefined;this.done=false}
 propose(board){
  if(this.done||!board.left||![1,2,3,4].every(d=>board.o.available_action_refs.includes('ACTION'+d)))return;
  if(!this.model){
   const options=interpretations(board.rows,this.identity);
   if(options.length!==1){this.done=true;return}
   const a=options[0];
   const prior=this.history.get(a.kind);
   this.model={...a,current:a.start,sign:{...prior},confirmed:new Set(),forbidden:new Set(),
     width:board.rows[0].length,height:board.rows.length,prior:!!prior,miss:0};
  }
  const m=this.model;
  if(m.ref&&m.ref!==board.o.observation_ref){this.done=true;return}
  if(m.axisTest){
    const {axis:k}=m.axisTest;
    const distance=m.target[k]-m.current[k];
    const id=(k==='x'?3:1)+Number(distance>0);
    const stride=m.axisTest.stride;
    if(!distance||(stride&&Math.abs(distance)<stride)){
      m.axisTest=undefined;m.select=true;
    }else{
     const prev=m.current;
     return {command:{action_ref:'ACTION'+id,data:{}},cost:1,support:14,rule:'causal-axis',
       operations:['C01'],induction:{experiment:{kind:'axis',origin:[prev.x,prev.y],target:[m.target.x,m.target.y],
        hypotheses:['another axis is active','no control'],path:[id],terminal:false}},
       test:next=>{
        m.ref=next.o.observation_ref;
        const seen=parts(next.rows).filter(a=>a.ink===m.start.ink&&a.w===m.start.w&&a.h===m.start.h);
        if(seen.length===1){
          const change=seen[0][k]-prev[k];
          if(change*distance>0&&(!stride||stride===Math.abs(change))){
             m.axisTest.stride=Math.abs(change);m.current=seen[0];return true;
          }
          m.current=seen[0];
        }
        m.axisTest=undefined;m.select=true;
        return false;
       }};
    }
   }
   if(m.select){
    const t=m.twin,x=t.x+Math.floor(t.w/2),y=t.y+Math.floor(t.h/2);
    m.select=false;
    return {command:{action_ref:'ACTION6',data:{x,y}},cost:1,support:14,rule:'causal-select',
      operations:['C01'],induction:{experiment:{kind:'select',origin:[x,y],target:[m.target.x,m.target.y],
       hypotheses:['focus transfer','fixed axis'],path:[6],terminal:false}},test:next=>{
       m.ref=next.o.observation_ref;
       const changed=board.rows.slice(t.y,t.y+t.h).some((r,j)=>r.slice(t.x,t.x+t.w).some((v,i)=>next.rows[t.y+j][t.x+i]!==v));
       if(!changed)this.done=true;
       return changed;
      }};
   }
   const detours=m.kind==='socket'&&this.detours?.(m,board.left);
   const path=detours?.length?detours[0].path:m.pitch?route(m,board.left):[m.target.y!==m.start.y?(m.target.y>m.start.y?2:1):(m.target.x>m.start.x?4:3)];
  if(!path?.length){this.done=true;return}
  const desired=path[0],k=axis(desired),toAction=d=>m.sign[axis(d)]===-1?inverse(d):d;
  const id=toAction(desired),before=m.current,expect=m.pitch?step(before,desired,m.pitch):undefined;
  const hypotheses={bridge:['connected sites','solid gap'],socket:['receptacle','decoration or hidden wall'],
    copy:['indirect control','stationary exemplar']}[m.kind];
  const trace={kind:m.kind,hypotheses,origin:[before.x,before.y],target:[m.target.x,m.target.y],
    predicted:expect?[expect.x,expect.y]:null,sign:{...m.sign},reused:m.prior&&!m.confirmed.has(k)&&!!m.sign[k],
    path:path.map(toAction),terminal:!!expect&&at(expect,m.target)};
  return {command:{action_ref:'ACTION'+id,data:{}},cost:path.length,support:14,
    rule:'causal-'+m.kind,operations:['C01','R03','S03'],induction:{experiment:trace,
      ...(detours?.length?{strategy:{kind:'detour',mode:'minTurns',at:key(before.x,before.y),target:key(m.target.x,m.target.y),
        forecast:trace.path,terminal:trace.terminal,excluded:m.forbidden.size,
        candidates:detours.map(p=>['minTurns',p.path[0],p.path.length,p.turns])}}:{})},
    test:next=>{
      m.ref=next.o.observation_ref;
      // On contact two same-colour regions can become one component.
      // Verify both footprints independently before following the route.
      if(detours?.length&&expect&&distance(expect,m.target)===m.pitch){
        const mass=p=>next.rows.slice(p.y,p.y+m.start.h)
         .flatMap(r=>r.slice(p.x,p.x+m.start.w)).filter(v=>v===m.start.ink).length;
        if(mass(expect)===m.start.size&&mass(m.target)===m.target.size&&mass(before)<m.start.size){
          m.current=expect;m.lastDirection=desired;return true;
        }
      }
      const all=parts(next.rows);
      const candidates=all.filter(a=>a.ink===m.start.ink&&a.w===m.start.w&&a.h===m.start.h&&(a.size===m.start.size||(m.kind==='copy'&&a.size<m.start.size&&a.size>=m.start.size*.78&&Math.abs(m.target.x-a.x)<a.w&&Math.abs(m.target.y-a.y)<a.h)));
      if(candidates.length!==1||(!all.some(a=>at(a,m.target)&&a.ink===m.target.ink)&&
         !(m.kind==='copy'&&Math.abs(candidates[0].x-m.target.x)<m.start.w&&Math.abs(candidates[0].y-m.target.y)<m.start.h))){
        this.done=true;return false;
      }
      if(m.risks?.length)m.risks=m.risks.map(r=>all.find(a=>a.ink===r.ink&&a.w===r.w&&a.h===r.h)??r);
      const seen=candidates[0];
      // Repeated opening after several moves may be a forced restart.
      // Preserve failed transitions, never impose them on another layout.
      if(m.kind==='socket'&&at(seen,m.start)&&distance(before,seen)>m.pitch){
        m.current=seen;m.miss=0;m.lastDirection=undefined;return false;
      }
      if(at(seen,before)){
        if(m.twin&&!m.selected&&board.o.available_action_refs.includes('ACTION6')){
          const other=k==='x'?'y':'x';
          if(!m.pitch&&before[other]!==m.target[other])m.axisTest={axis:other};
          else m.select=true;
          m.selected=true;return false;
        }
        if(!m.pitch||++m.miss>6){this.done=true;return false}
        m.forbidden.add([before.x,before.y,desired].join());
        return false;
      }
      const delta=seen[k]-before[k],other=k==='x'?'y':'x';
      if(seen[other]!==before[other]||(m.pitch&&Math.abs(delta)!==m.pitch)){
        this.done=true;return false;
      }
      const sign=Math.sign(delta)*(id%2?-1:1);
      if(m.confirmed.has(k)&&sign!==m.sign[k]){this.done=true;return false}
      const ok=expect?at(seen,expect):sign===1;
      m.pitch=Math.abs(delta);m.sign[k]=sign;m.confirmed.add(k);
      m.current=seen;m.lastDirection=desired;
      if(m.kind==='bridge')this.identity={actor:m.start.ink,goal:m.target.ink};
      this.history.set(m.kind,{...m.sign});
      return ok;
    }};
 }
}

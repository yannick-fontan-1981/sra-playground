// A consequence of an operation can provide a reference frame for a
// DIFFERENT operation. Learn relative addresses from sequences that
// were actually seen. Earlier actors and point locations are local.
import {edits} from './relative-edits.mjs';
import {at,contains,key,midpoint,taxicab,vector} from './scene.mjs';
import {opKey} from './effects.mjs';

const cardinals=[[1,0],[-1,0],[0,1],[0,-1]];
const inFrame=(s,p)=>p.every(Number.isInteger)&&contains([0,0,s.w-1,s.h-1],p);
const compare=(a,b)=>b.mass-a.mass||b.voters-a.voters;
const channel=c=>c.p?'point':c.d===5?'press':'move';
export function responseRegions(before,after,{maxEdits=1536,patches=18}={}){
  const changes=edits(before,after,maxEdits);
  if(!changes?.length)return [];
  const pending=new Map(changes.map(t=>[t[1]*after.w+t[0],t]));
  const groups=[];
  for(const [i,t]of pending){
    const queue=[t],from=t[2],to=t[3];pending.delete(i);
    let [x,y]=t,r=x,b=y;
    for(const p of queue){
      x=Math.min(x,p[0]);y=Math.min(y,p[1]);r=Math.max(r,p[0]);b=Math.max(b,p[1]);
      for(const [dx,dy]of cardinals){
        const a=p[0]+dx,h=p[1]+dy;
        if(a<0||a>=after.w)continue;
        const j=h*after.w+a,v=pending.get(j);
        if(v&&v[2]===from&&v[3]===to){pending.delete(j);queue.push(v)}
      }
    }
    const box=[x,y,r,b],p=midpoint(box);
    const w=r-x+1,h=b-y+1;
    const old=before.label(t),next=after.label(t);
    const area=queue.length,shape=w+'x'+h+'/'+(area===w*h?'full':
      queue.map(([a,y0])=>(y0-y)*w+a-x).sort((a,b)=>a-b).join('.'));
    const span=Number(old?.area===area)+2*Number(next?.area===area);
    groups.push({p,box,w,h,shape,area,from,to,span,near:x===0||y===0||r===after.w-1||b===after.h-1});
  }
  return groups.sort((a,b)=>b.area-a.area).slice(0,patches);
}
const lenses=['change','figure','source','effect','scale','role'];
function project(t,u,v,type){
  if(type==='change'&&(u.from!==v.from||u.to!==v.to))return;
  if(type==='source'&&(u.from!==v.from||u.shape!==v.shape))return;
  if(type==='effect'&&(u.to!==v.to||u.shape!==v.shape))return;
  if(type==='figure'&&u.shape!==v.shape)return;
  if(type==='role'&&(u.span!==v.span||u.near!==v.near||u.w*v.h!==v.w*u.h))return;
  if(type==='scale'){
    if(u.w*v.h!==v.w*u.h||u.span!==v.span||u.area*v.w*v.h!==v.area*u.w*u.h)return;
    // A centre can fall between pixels. Rebase relative offsets rather
    // than rescaling an absolute point or rounding outside the support.
    return at(v.p,vector(u.p,t.p).map((x,j)=>x*(j?v.h/u.h:v.w/u.w)));
  }
  return at(v.p,vector(u.p,t.p));
}
function witness(s,c,context,leading){
  const anchor=context.regions.slice().sort((u,v)=>taxicab(u.p,c.p)-taxicab(v.p,c.p)).slice(0,leading);
  const end=s.label(c.p);
  return {p:c.p,hue:end.color,kind:end.kind,anchors:anchor,prior:context.c};
}
function targetWeight(s,p,t,cache){
  if(!inFrame(s,p))return 0;
  const id=key(p);
  if(!cache.has(id))cache.set(id,s.label(p));
  const obj=cache.get(id);
  return obj?.kind===t.kind?4:obj?.color===t.hue?2:1;
}
export function combineRankings(lists,limit=8){
  const votes=new Map();
  for(const list of lists)for(const [i,c]of list.entries()){
    const id=opKey(c),row=votes.get(id)??{c,mass:0,voters:0};
    row.mass+=1/(i+1);row.voters++;
    votes.set(id,row);
  }
  return [...votes.values()].sort(compare).slice(0,limit).map(t=>t.c);
}
export class EffectArguments{
  constructor({retained=96,leading=3,patches=18,maxEdits=1536}={}){
    if(![retained,leading,patches,maxEdits].every(x=>Number.isInteger(x)&&x>0))
      throw Error('Require bounded history, region and patch budgets');
    this.config={retained,leading,patches,maxEdits};
    this.lessons=[];this.cut();
  }
  cut(){this.previous=undefined}
  observe(s,c,next,credit){
    if(!c||!Number.isInteger(c.d)||c.d<1||c.d>6){this.cut();return}
    if(c.p&&this.previous?.regions.length&&inFrame(s,c.p)){
      const t=witness(s,c,this.previous,this.config.leading);
      t.changed=credit||!!next&&next.rows.some((r,y)=>r.some((v,x)=>s.rows[y]?.[x]!==v));
      this.lessons.push(t);
      if(this.lessons.length>this.config.retained)this.lessons.shift();
    }
    if(!next||credit){this.cut();return}
    this.previous={c,regions:responseRegions(s,next,this.config)};
  }
  offer(s,menu,{limit=8,context=this.previous}={}){
    if(!Number.isInteger(limit)||limit<1)throw Error('Invalid number of offers');
    const out={direct:[],commands:[],effects:[],positive:[]};
    if(!menu.includes(6)||!context?.regions.length)return out;
    const {regions,c}=context;
    const cache=new Map(),pool=new Map();
    const add=(type,p,mass)=>{
      if(!mass)return;
      const id=key(p);
      if(!pool.has(id))pool.set(id,{c:{d:6,p},direct:0,commands:0,effects:0,positive:0,voters:{}});
      const v=pool.get(id);v[type]+=mass;v.voters[type]=(v.voters[type]??0)+1;
    };
    for(const [i,v]of regions.entries())add('direct',v.p,1/(i+1));
    for(const t of this.lessons){
      const weight=t.changed?1:.1;
      if(c.p&&t.prior.p){
        const p=at(c.p,vector(t.prior.p,t.p));
        add('commands',p,weight*targetWeight(s,p,t,cache));
      }
      // A learned relation may have several matching witnesses or be
      // rediscovered by several lenses. One occurrence has one vote.
      const seen=new Set(),ballot=new Map();
      for(const lens of lenses){
        const local=new Map();
        for(const u of t.anchors)for(const v of regions){
          const p=project(t,u,v,lens);
          if(!p)continue;
          const m=targetWeight(s,p,t,cache);
          if(m)local.set(key(p),{p,m});
        }
        const id=[...local.keys()].sort().join('/');
        if(!local.size||seen.has(id))continue;
        seen.add(id);
        let total=0;for(const t of local.values())total+=t.m;
        for(const [k,{p,m}]of local){
          const vote=ballot.get(k)??{p,mass:0};
          vote.mass+=m/total;ballot.set(k,vote);
        }
      }
      if(!ballot.size)continue;
      const strength=(channel(c)===channel(t.prior)?1:.5)/seen.size;
      for(const v of ballot.values()){
        const amount=strength*v.mass;
        add('effects',v.p,weight*amount);
        if(t.changed)add('positive',v.p,amount);
      }
    }
    for(const k of Object.keys(out))out[k]=[...pool.values()].filter(t=>t[k]>0)
      .map(t=>({c:t.c,mass:t[k],voters:t.voters[k]})).sort(compare).slice(0,limit).map(t=>t.c);
    return out;
  }
}

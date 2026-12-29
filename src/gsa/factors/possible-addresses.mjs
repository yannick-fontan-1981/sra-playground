// A component representative samples only part of the action domain.
// Empty spaces can be eligible recipients and the centre of an outline
// is a different experiment from its visible stroke.
import {contains,key,midpoint,by} from './scene.mjs';
import {frames} from './lattice.mjs';
import {ConditionalEvidence,encodeContext} from './conditional-worlds.mjs';
export const addressCounts=()=>Object.fromEntries(
  'asked available common extended groups totals activated issued credits effective unaffected interrupted withheld replacements holes midpoint corners neighbors spans interiors learned'.split(' ').map(k=>[k,0]));
function pixel(s,[x,y]){return s.rows[y]?.[x]}
function interior(s,p){
  const [x,y]=p,c=pixel(s,p);
  return pixel(s,[x+1,y])===c&&pixel(s,[x-1,y])===c&&pixel(s,[x,y+1])===c&&pixel(s,[x,y-1])===c;
}
function crossings(s,emit){
  // Pair two rays separated by equal intervals. An unpainted middle
  // point between repeated instances can play the role of a site.
  for(const d of [0,1]){
    const h=1-d;
    const lines=by(s.objects,t=>t.p[h]);
    for(const a of lines.values()){
      a.sort((u,v)=>u.p[d]-v.p[d]);
      for(let j=1;j<a.length;j++){
        const u=a[j-1],v=a[j];
        if(u.shape!==v.shape||v.p[d]-u.p[d]<=u.scale)continue;
        emit(midpoint([...u.p,...v.p]),'spans',.32);
      }
    }
  }
}
function blanks(s,emit){
  for(const g of frames(s)){
    const q=g.members.map(g.place);
    const present=new Set(q.map(key));
    const end=[0,1].map(j=>Math.max(...q.map(p=>p[j])));
    if(end[0]*end[1]>3*g.members.length)continue;
    for(let y=0;y<=end[1];y++)for(let x=0;x<=end[0];x++){
      if(present.has(key([x,y])))continue;
      const contacts=[[1,0],[0,1],[-1,0],[0,-1]].filter(([u,v])=>present.has(key([x+u,y+v]))).length;
      if(contacts<2)continue;
      const p=[x,y].map((z,j)=>g.start[j]+g.step[j]*z+Math.floor((g.size[j]-1)/2));
      emit(p,'holes',.42+.12*contacts);
    }
  }
}
// Maximal axial clearances find interiors even when an arbitrary
// background region has no representative point in the object list.
export function centers(s,emit){
  const {w,h,rows}=s;
  const l=new Uint16Array(w*h),r=l.slice(),u=l.slice(),v=l.slice();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    if(x&&rows[y][x]===rows[y][x-1])l[i]=1+l[i-1];
    if(y&&rows[y][x]===rows[y-1][x])u[i]=1+u[i-w];
  }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
    const i=y*w+x;
    if(x+1<w&&rows[y][x]===rows[y][x+1])r[i]=1+r[i+1];
    if(y+1<h&&rows[y][x]===rows[y+1][x])v[i]=1+v[i+w];
    if(!l[i]||!u[i]||r[i]-l[i]<0||r[i]-l[i]>1||v[i]-u[i]<0||v[i]-u[i]>1)continue;
    const bounded=Number(l[i]<x)+Number(r[i]<w-x-1)+Number(u[i]<y)+Number(v[i]<h-y-1);
    if(bounded>=3)emit([x,y],'interiors',.16+.08*bounded);
  }
}
export function candidates(s){
  const points=new Map();
  const add=(p,kind,worth)=>{
    if(!Array.isArray(p)||!p.every(Number.isInteger)||!contains([0,0,s.w-1,s.h-1],p))return;
    const k=key(p),old=points.get(k);
    if(!old)points.set(k,{p,kind,worth,forms:new Set([kind])});
    else{
      old.forms.add(kind);
      if(worth>old.worth)Object.assign(old,{worth,kind});
    }
  };
  for(const t of s.objects){
    add(t.point,'common',.55);
    if(key(t.p)!==key(t.point))add(t.p,'midpoint',t.encloses.length ? .6 : .72);
    if(t.a>=4&&t.b>=4){
      for(const x of [t.x+1,t.r-1])for(const y of [t.y+1,t.s-1])
        if(s.label([x,y])!==t)add([x,y],'corners',.24);
    }
    if(t.a>=2&&t.b>=2&&t.margin>0)for(const [dx,dy]of [[t.a,0],[0,t.b],[-t.a,0],[0,-t.b]]){
      const p=[t.p[0]+dx,t.p[1]+dy],n=s.label(p);
      if(n&&!n.bounded)add(p,'neighbors',.18);
    }
  }
  crossings(s,add);blanks(s,add);centers(s,add);
  return points;
}
const position=t=>key(t.p);
export function profile(s,t){
  const u=s.label(t.p);
  return encodeContext([!!u?.bounded,!!u?.margin,t.forms.has('common'),
    t.forms.size>1,interior(s,t.p),!!u&&u.neighbors.size>1]);
}

const label=c=>c.p&&key(c.p);
const pointFamily=p=>!p||!p.route&&p.relation==='responseTo'&&p.command.d===6;
const empty=()=>({yes:0,no:0});
export class AddressSpace{
  constructor(counts=addressCounts()){
    this.counts=counts;this.learning=new ConditionalEvidence();this.history=new Map();this.boundary();
  }
  boundary(){
    this.responses=new Map();this.stall=0;this.remembered=undefined;
    this.pending=undefined;this.delay=0;this.last=undefined;
  }
  propose(s,menu,plan,left,tried){
    const r=this.counts;
    if(!menu.includes(6)||!pointFamily(plan)||!left)return;
    r.asked++;
    const depleted=!plan||plan.utility<-.8;
    const prior=plan&&this.responses.get(label(plan.command));
    const inert=prior&&prior.no>0&&!prior.yes;
    if(!depleted&&this.delay>0){this.delay--;return}
    if(!depleted&&this.stall<2&&!inert&&!this.remembered)return;
    const available=candidates(s),views=new Set();
    let best;
    for(const t of available.values()){
      const common=t.forms.has('common');r.totals++;
      if(common){r.common++;continue}
      r.extended++;
      const addr=position(t),command={d:6,p:t.p};
      if(tried(command)||addr===label(plan?.command??{})||this.responses.get(addr)?.no)continue;
      const observation=profile(s,t);
      if(observation===undefined)continue;
      views.add(observation);
      const vote=this.learning.forecast(observation),e=this.history.get(t.kind)??empty();
      const familiar=this.remembered===t.kind;
      const trust=(1+e.yes)/(2+e.yes+e.no);
      const score=t.worth+.09*(t.forms.size-1)+.38*(trust-.5)+
        .35*(vote.probability-.5)+.09*vote.information+Number(familiar)*.22;
      if(!best||score>best.score)best={t,command,score,observation,familiar};
    }
    r.groups+=views.size;r.available+=Number(!!best);
    if(!best)return;
    if(!depleted&&!best.familiar&&(best.score<.3||this.stall<3&&!inert)){
      r.withheld++;return;
    }
    if(!depleted&&this.stall===0&&!inert&&(!best.familiar||best.score<.72))return;
    r.activated++;r.replacements+=Number(!!plan);
    const {command,t,score,observation}=best;
    this.pending=best;
    return {...command,proof:{relation:'candidateAddress',kind:t.kind,observation,score,
      alternatives:[...views],actions:[],outstanding:available.size,via:[],cost:1}};
  }
  observe(s,command,event,credit){
    const t=this.pending,r=this.counts;this.pending=undefined;
    if(t&&label(t.command)!==label(command)){r.interrupted++;return}
    if(!command.p){this.stall=0;this.remembered=undefined;return}
    const clear=credit||event?.public?.effect?.clear;
    if(t){r.issued++;r[t.t.kind]++;if(credit)r.credits++}
    if(typeof clear!=='boolean'){if(t)r.interrupted++;return}
    const k=label(command),a=this.responses.get(k)??empty();
    a[clear?'yes':'no']++;this.responses.set(k,a);
    if(clear)this.stall=0;
    else this.stall++;
    if(t){
      const h=this.history.get(t.t.kind)??empty();
      h[clear?'yes':'no']++;this.history.set(t.t.kind,h);
      r[clear?'effective':'unaffected']++;
      this.remembered=clear?t.t.kind:undefined;
      this.delay=clear?0:1;
      if(t.familiar&&clear)r.learned++;
    }else if(clear)this.remembered=undefined;
    const x=t?.observation??profile(s,{p:command.p,forms:new Set(['common'])});
    this.learning.observe(x,Number(clear));
  }
}

import {orientations} from '../../../src/gsa/visual-axes.mjs';
import {splitWorld,meet} from '../../../src/gsa/split-lab.mjs';
import {act,click,numberOf} from '../../../src/gsa/law-program.mjs';
import {durations} from '../../../src/gsa/quantized-reserve.mjs';
import {protectedIntervals} from '../../../src/gsa/protected-intervals.mjs';

const byNumber=(a,b)=>a-b;
export const locations=a=>[...new Set(a)].sort(byNumber);
export const initialRoles=g=>({p:g.pair,u:g.small,focus:-1});
export const gates=(g,s)=>[...g.gate].filter(([,value])=>s.p.some(p=>g.press.get(p)===value)).map(([x])=>x).sort(byNumber);
const tile=(g,p,r)=>r.slice(Math.floor(p/g.w),Math.floor(p/g.w)+g.n)
  .flatMap(a=>a.slice(p%g.w,p%g.w+g.n));

export function relationship(rows){
  const possible=[];
  for(const {basis,local,point,axes} of orientations(rows)){
    if(basis.reverseX||basis.reverseY)continue;
    const g=splitWorld(local);
    if(!g||new Set(g.pair).size!==2||!local[0].every(k=>k===g.floor)||
       !local.at(-1).every(k=>k===g.floor))continue;
    const ink=new Set(g.small.map(p=>tile(g,p,local)[g.n+1]));
    if(ink.size>1)continue;
    g.fleck=[...ink][0];
    g.places=[...g.open,...g.gate.keys()];
    possible.push({basis,point,axes,g,state:initialRoles(g),history:[],
      elapsed:0,ns:durations(g.w,4),signs:[1,-1]});
  }
  if(possible.length===1)return possible[0];
}

// Read role and position independently of the predicted transition. A
// dim pair and a highlighted inset express a change of control. Swapping
// sides is not swapping identities.
export function readRoles(m,rows){
  if(!rows)return;
  const r=orientations(rows,m.basis).next().value.local;
  const {g}=m,active=[],dim=[],small=[],focus=[],opened=[];
  for(const p of g.places){
    const a=tile(g,p,r),v=a[0],u=a[g.n+1];
    if(a.every(k=>k===v)){
      if(v===g.ink)active.push(p);
      else if(v===g.floor){
        if(g.gate.has(p))opened.push(p);
      }else if(v!==g.press.get(p)&&v!==g.gate.get(p))dim.push(p);
    }else if(a.every((k,i)=>{
      const x=i%g.n,y=Math.floor(i/g.n);
      return k===(!x||!y||x===g.n-1||y===g.n-1?g.floor:u);
    })){
      small.push(p);
      if(u!==g.fleck)focus.push(p);
    }else return;
  }
  const live=active.length>0&&dim.length===0;
  if((!live&&(active.length||!dim.length))||focus.length!==(live?0:1)||small.length!==g.small.length)return;
  const sides=[r[0],r.at(-1)].map(a=>a.filter(v=>v!==g.floor).length);
  return {p:locations(live?active:dim),u:locations(small),selected:live?null:focus[0],
    mask:locations(opened),left:sides[0]===sides[1]?g.w-sides[0]:undefined};
}
const centre=(m,p)=>m.point([p%m.g.w+(m.g.n>>1),Math.floor(p/m.g.w)+(m.g.n>>1)]);
export function localInput(m,command){
  const id=numberOf(command);
  if(id!==6)return {d:id===5?5:m.axes.indexOf(id)+1};
  const {x,y}=command.data;
  const select=m.g.places.find(p=>{
    const [a,b]=m.point([p%m.g.w,Math.floor(p/m.g.w)]);
    return x>=a&&x<a+m.g.n&&y>=b&&y<b+m.g.n;
  });
  return {select};
}
export function respond(g,s,input,sign,config={}){
  const {d,select}=input;
  let {p,u,focus}=s;
  const before=gates(g,s);
  const accepts=x=>g.open.has(x)||before.includes(x);
  let hazard=false,blocked=[],service=[];
  if(!d){
    if(p.includes(select))focus=-1;
    else if(u.includes(select))focus=u.indexOf(select);
  }else if(d<=4&&focus>=0){
    const x=u[focus]+g.dirs[d-1];
    if(accepts(x)&&!p.includes(x)&&!u.includes(x)&&!g.press.has(x))u=u.map((w,j)=>j===focus?x:w);
  }else if(d<=4){
    const attempt=p.map((x,j)=>{
      const reverse=d>=3&&(sign<0)!==!!j;
      return x+g.dirs[reverse?6-d:d-1];
    });
    hazard=attempt.some(x=>g.danger.has(x));
    const next=attempt.map((x,j)=>{
      if(!accepts(x)||u.includes(x)){
        blocked.push({j,at:x,kind:u.includes(x)?'auxiliary':g.gate.has(x)?'closed':'wall'});
        return p[j];
      }
      if(before.includes(x)){
        const provider=p.findIndex(v=>g.press.get(v)===g.gate.get(x));
        service.push({provider,j,to:x,using:p[provider]});
      }
      return x;
    });
    if(!config.lockstep||!blocked.length)p=next;
  }
  const state=hazard?initialRoles(g):{p,u,focus};
  const mask=gates(g,state).filter(x=>!state.p.includes(x)&&!state.u.includes(x));
  return {state,mask,blocked,service,hazard,won:state.p[0]===state.p[1]};
}
export const sameSet=(a,b)=>locations(a).join()===locations(b).join();
export function fits(e,o,w){
  if(!o)return false;
  const s=e.state;
  return e.won===w&&sameSet(s.p,o.p)&&sameSet(s.u,o.u)&&(s.u[s.focus]??null)===o.selected&&sameSet(e.mask,o.mask);
}

export function rendezvous(m,left,config={}){
  const {g,state:s}=m;
  if(s.focus>=0)return {path:[{select:s.p[0],p:s.p}],holds:[]};
  const scene={...g,pair:s.p,small:s.u};
  if(config.noPressure)scene.press=new Map();
  const path=meet(scene,left,!config.noHelper);
  if(!path?.length)return;
  const holds=protectedIntervals([s.p,...path.map(t=>t.p)],(j,k,a,b,t)=>
    b.flatMap((x,i)=>i!==j&&x!==a[i]&&g.press.has(k)&&g.gate.get(x)===g.press.get(k)?
      [{time:t,to:x,beneficiary:i}]:[]));
  return {path,holds};
}
export function external(m,t,sign){
  if(t.select!=null)return click(centre(m,t.select));
  const d=t.d>2&&t.unit==null&&sign<0?7-t.d:t.d;
  return act(m.axes[d-1]);
}

import {act,click,numberOf} from './law-program.mjs';
import {advance,copy,initialize,grounded,free,tick,refresh,linked,inside,portalNormal,terrain,touches,half,Q} from './ballistic-links.mjs';

export const channel=(m,k)=>click(m.point([m.buttons[k].x,m.buttons[k].y]));
export const carry=m=>click(m.point([m.icon.x,m.icon.y]));
export const shot=(m,i)=>click(m.point(m.panels[i].where));
export const motion=(m,d)=>act(m.axes[d-1]);

// A ray to the exposed center can pass a grille. A grip cannot. Neither
// implies that the full body fits through a free line of sight.
function clearRay(m,s,x,y,grip){
  const a=s.bodies[0],u=a.x/Q,v=a.y/Q;
  const steps=Math.ceil(8*Math.hypot(x-u,y-v));
  const raster=grip?m.solid:m.screen;
  for(let k=1;k<steps;k++){
    const i=Math.floor(u+(x-u)*k/steps),j=Math.floor(v+(y-v)*k/steps);
    if(raster[j*m.w+i])return false;
    for(let l=0;l<m.doors.length;l++){
      const b=m.doors[l];
      if(!s.open[l]&&i>=b.x&&i<b.b&&j>=b.y&&j<b.bottom)return false;
    }
  }
  return true;
}
export function aim(m,s,p){
  if(portalNormal(p,s.bodies[0])<=0)return false;
  return clearRay(m,s,p.x+0.2*p.dx,p.y+0.2*p.dy,false);
}
export function grasp(m,s){
  if(s.holding>0)return;
  const a=s.bodies[0];
  let k,best=Infinity;
  for(let i=1;i<s.bodies.length;i++){
    const b=s.bodies[i],d=Math.hypot(b.x-a.x,b.y-a.y);
    if(d<=6*Q&&d<best&&clearRay(m,s,b.x/Q,b.y/Q,true)){best=d;k=i}
  }
  return k;
}
function lower(m,s,i,trace){
  const a=s.bodies[0],b=s.bodies[i];
  const release=(x,y)=>{
    Object.assign(b,{x,y,vx:0,vy:0,lock:-1});
    s.holding=-1;
    b.ground=grounded(m,s,i);a.ground=b.ground&&grounded(m,s,0);
    return true;
  };
  for(let dy=0;dy<=half*2;dy+=Q/4){
    const y=a.y-dy;
    if(touches(m,s,0,a.x,y)!==-1)break;
    if(touches(m,s,i,a.x,y+a.h+half,0)!==-1)continue;
    let stop=y;
    if(dy){
      let lo=0,hi=Q/4;
      while(hi-lo>1){
        const mid=(lo+hi)>>1;
        if(touches(m,s,i,a.x,y+a.h+half+mid,0)===-1)lo=mid;
        else hi=mid;
      }
      stop+=lo;
      if(trace)for(let k=1;k<=Math.ceil((a.y-stop)/Q);k++)trace(s,{x:a.x,y:Math.max(stop,a.y-k*Q)});
      a.y=stop;a.vx=0;a.vy=0;
    }
    const result=release(a.x,stop+a.h+half);
    if(trace)trace(s);
    return result;
  }
  for(const side of [s.face,-s.face])for(let dx=half*2;dx<=6*Q;dx+=Q/2){
    const x=a.x+dx*side,y=a.y+a.h-half;
    if(terrain(m,s,x,y,half))break;
    if(touches(m,s,i,x,y)===-1&&clearRay(m,s,x/Q,y/Q,true))return release(x,y);
  }
  return false;
}
function react(m,s,deposit,trace){
  refresh(m,s);
  const falling=[];
  for(let i=1;i<s.bodies.length;i++)if(free(s,i)){
    const onMouth=linked(s)&&s.endpoint.some(j=>{
      const p=m.panels[j];
      return p.dy===-1&&inside(p,s.bodies[i])&&Math.abs(portalNormal(p,s.bodies[i])-half)<=1;
    });
    if(onMouth||i===deposit&&!grounded(m,s,i))falling.push(i);
  }
  if(!falling.length)return;
  for(let k=0;k<128&&!s.fatal&&!s.credit;k++){
    tick(m,s,0,falling,trace);
    if(falling.every(i=>s.bodies[i].ground))break;
  }
}
export function addressed(m,c){
  const id=numberOf(c);
  if(id!==6)return {d:id>4?id:m.axes.indexOf(id)+1};
  const near=(x,y,w,h)=>{
    const [a,b]=m.point([x,y]);
    const [dx,dy]=m.basis.swap?[c.data.y-b,c.data.x-a]:[c.data.x-a,c.data.y-b];
    return Math.abs(dx)<=w&&Math.abs(dy)<=h;
  };
  for(const [i,t] of m.buttons.entries())if(near(t.x,t.y,t.r+1,2))return {slot:i};
  if(near(m.icon.x,m.icon.y,4,2))return {grip:true};
  const choices=m.panels.map((p,index)=>{
    const mid=(p.a+p.b-1)/2,x=p.row?mid:p.k,y=p.row?p.k:mid;
    if(!near(x,y,p.row?(p.span+1)/2:1,p.row?1:(p.span+1)/2))return;
    const [a,b]=m.point([x,y]);
    return {index,dist:Math.hypot(a-c.data.x,b-c.data.y)};
  }).filter(Boolean);
  return choices.sort((a,b)=>a.dist-b.dist)[0]??{};
}
export function execute(m,start,input,trace){
  if(input.d===7)return {s:initialize(m),event:'restart'};
  const s=copy(start);
  for(const t of s.bodies)t.lock=-1;
  let event='miss';
  if(input.d>=1&&input.d<=4){
    advance(m,s,input.d,trace);event='physical';
  }else if(input.slot!=null){
    s.slot=input.slot;event='select';
  }else if(input.grip||input.d===5){
    if(s.holding>0){
      const i=s.holding;
      if(lower(m,s,i,trace)){event='deposit';react(m,s,i,trace)}
      else event='blocked-release';
    }else{
      const i=grasp(m,s);
      if(i!=null){s.holding=i;event='lift';refresh(m,s)}
      else if(input.d===5){s.slot=1-s.slot;event='toggle'}
    }
  }else if(input.index!=null){
    const i=input.index;
    if(aim(m,s,m.panels[i])){
      if(s.endpoint[1-s.slot]===i)return {s,event:'occupied'};
      s.endpoint[s.slot]=i;
      event='place';
      react(m,s,-1,trace);
    }else event='obstructed';
  }
  return {s,event};
}

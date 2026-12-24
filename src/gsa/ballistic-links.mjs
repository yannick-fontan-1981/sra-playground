// Fixed-point latent motion. Positions and speeds are proposals checked
// by raster projections, including the film between successive actions.
export const Q=256;
export const half=384;
const gravity=36,terminal=1100,walk=180,impulse=660,adjust=12;
const abs=Math.abs;
export const intersects=(a,r)=>a.x+half>r.x*Q&&a.x-half<r.b*Q&&a.y+a.h>r.y*Q&&a.y-a.h<r.bottom*Q;
export const situated=(x,y,actor=false)=>({x:Math.round(x*Q),y:Math.round(y*Q),
  vx:0,vy:0,h:actor?512:half,ground:true,lock:-1,actor});
export const copy=s=>({...s,bodies:s.bodies.map(t=>({...t})),open:s.open.slice(),
  endpoint:s.endpoint.slice(),pressed:s.pressed.slice(),events:[],ticks:0});
export const free=(s,i)=>s.holding!==i;
export function initialize(m){
  const p=m.player;
  const bodies=[situated(p.x,p.y,true),...m.loads.map(([x,y])=>situated(x,y+0.5))];
  const s={bodies,holding:-1,slot:p.slot,face:p.face,endpoint:[-1,-1],
    open:m.doors.map(t=>t.open),pressed:[],events:[],ticks:0};
  refresh(m,s);
  return s;
}
export function refresh(m,s){
  for(const [j,p] of m.plates.entries()){
    s.pressed[j]=s.bodies.some((t,i)=>free(s,i)&&t.x>=p.x*Q&&t.x<p.b*Q&&
      t.vy>=0&&abs(t.y+t.h-p.y*Q)<=0.8*Q);
  }
  for(const [j,door] of m.doors.entries()){
    s.open[j]=door.requires.every(k=>s.pressed[k])||
      s.open[j]&&s.bodies.some((t,i)=>free(s,i)&&intersects(t,door));
  }
}
export function terrain(m,s,x,y,h){
  const left=(x-half)>>8,right=(x+half-1)>>8,top=(y-h)>>8,bottom=(y+h-1)>>8;
  if(left<0||top<m.lo||right>=m.w||bottom>=m.hi)return true;
  for(let j=top;j<=bottom;j++)for(let k=j*m.w+left;k<=j*m.w+right;k++)if(m.solid[k])return true;
  for(let i=0;i<m.doors.length;i++)if(!s.open[i]&&intersects({x,y,h},m.doors[i]))return true;
  return false;
}
export function touches(m,s,i,x,y,ignore=-1){
  const h=s.bodies[i].h;
  if(terrain(m,s,x,y,h))return -2;
  for(let j=0;j<s.bodies.length;j++)if(j!==i&&j!==ignore&&free(s,j)){
    const b=s.bodies[j];
    if(abs(x-b.x)<2*half&&abs(y-b.y)<h+b.h)return j;
  }
  return -1;
}
export function grounded(m,s,i){
  const t=s.bodies[i];
  return touches(m,s,i,t.x,t.y+1)!==-1;
}
export function bearing(m,s,i,depth=0){
  if(depth>s.bodies.length)return false;
  const a=s.bodies[i],contact=touches(m,s,i,a.x,a.y+1);
  return contact===-2||contact>0&&bearing(m,s,contact,depth+1);
}
export const portalNormal=(p,t)=>(t.x-p.x*Q)*p.dx+(t.y-p.y*Q)*p.dy;
export const lateral=(p,t)=>(t.y-p.y*Q)*p.dx-(t.x-p.x*Q)*p.dy;
export const inside=(p,t)=>abs(lateral(p,t))+(p.dx?t.h:half)<=p.span*Q/2;
export function emergence(t,a,b){
  const u=t.vx*a.dx+t.vy*a.dy,v=t.vy*a.dx-t.vx*a.dy;
  if(u>=0||!inside(a,t))return;
  const offset=lateral(a,t),depth=(b.dx?half:t.h)+Math.round(0.06*Q);
  if(abs(offset)+(b.dx?t.h:half)>b.span*Q/2)return;
  return {x:b.x*Q+depth*b.dx+offset*b.dy,y:b.y*Q+depth*b.dy-offset*b.dx,
    vx:-u*b.dx+v*b.dy,vy:-u*b.dy-v*b.dx};
}
export const linked=s=>s.endpoint[0]>=0&&s.endpoint[1]>=0&&s.endpoint[0]!==s.endpoint[1];
function transfer(m,s,i,dx,dy){
  if(!linked(s))return false;
  const t=s.bodies[i];
  for(let k=0;k<2;k++){
    const id=s.endpoint[k],exit=s.endpoint[1-k],a=m.panels[id],b=m.panels[exit];
    const travel=a.dx*dx+a.dy*dy;
    if(travel>=0||id===t.lock)continue;
    const delta=portalNormal(a,t)-(a.dx?half:t.h);
    if(delta<0||delta+travel>0)continue;
    const result=emergence(t,a,b);
    if(!result||touches(m,s,i,result.x,result.y)!==-1)continue;
    s.events.push({effect:'transport',i,id,exit,tick:s.ticks,entry:[t.vx,t.vy],
      leave:[result.vx,result.vy],offset:lateral(a,t)});
    Object.assign(t,result,{lock:exit,ground:false});
    return true;
  }
  return false;
}
function stepUp(m,s,a,block,dx){
  if(block<=0||!a.actor||a.vy<0||!bearing(m,s,block))return false;
  const dest=s.bodies[block].y-half-a.h;
  if(dest>=a.y||a.y-dest>2*half+1)return false;
  for(let y=a.y;y>dest;y-=64)if(touches(m,s,0,a.x,y)!==-1)return false;
  if(touches(m,s,0,a.x+dx,dest)!==-1)return false;
  s.events.push({effect:'step-up',block,tick:s.ticks,x:a.x,y:a.y,dest,at:a.x+dx});
  a.y=dest;a.vy=0;a.x+=dx;a.ground=true;
  return true;
}
function axis(m,s,i,d,horizontal){
  if(!d)return false;
  if(transfer(m,s,i,horizontal?d:0,horizontal?0:d))return true;
  const a=s.bodies[i],x=a.x,y=a.y;
  const hit=touches(m,s,i,horizontal?x+d:x,horizontal?y:y+d);
  if(hit===-1){
    if(horizontal)a.x+=d;else a.y+=d;
    return false;
  }
  if(horizontal&&stepUp(m,s,a,hit,d))return false;
  let lo=0,hi=abs(d);
  const sign=Math.sign(d);
  while(hi-lo>1){
    const q=(lo+hi)>>1;
    if(touches(m,s,i,horizontal?x+sign*q:x,horizontal?y:y+sign*q)===-1)lo=q;
    else hi=q;
  }
  if(horizontal){a.x+=lo*sign;a.vx=0}
  else{a.y+=lo*sign;a.vy=0;if(d>0)a.ground=true}
  return false;
}
function integrate(m,s,i){
  const a=s.bodies[i];
  if(a.ground&&!a.actor)a.vx=0;
  a.ground=false;
  a.vy=Math.min(terminal,a.vy+gravity);
  const n=Math.max(1,Math.ceil(Math.max(abs(a.vx),abs(a.vy))/80));
  for(let k=0;k<n;k++){
    const shift=v=>Math.round(v*(k+1)/n)-Math.round(v*k/n);
    if(axis(m,s,i,shift(a.vx),true)||axis(m,s,i,shift(a.vy),false))break;
  }
}
export function tick(m,s,dir,priority,trace){
  s.ticks++;
  refresh(m,s);
  const a=s.bodies[0];
  if(!dir){if(a.ground&&!priority)a.vx=0}
  else if(a.ground||abs(a.vx)<=walk)a.vx=walk*dir;
  else if(Math.sign(a.vx)!==dir)a.vx+=adjust*dir;
  const count=s.events.length;
  if(priority)for(const i of priority)integrate(m,s,i);
  if(!priority)integrate(m,s,0);
  for(let i=1;i<s.bodies.length;i++)if(free(s,i)&&!priority?.includes(i))integrate(m,s,i);
  if(priority)integrate(m,s,0);
  refresh(m,s);
  if(trace){
    for(let i=count;i<s.events.length;i++){
      const ev=s.events[i];
      if(ev.effect==='step-up'){
        const steps=Math.ceil((ev.y-ev.dest)/Q);
        for(let k=1;k<=steps;k++)trace(s,{x:ev.x,y:Math.max(ev.dest,ev.y-k*Q)});
        trace(s,{x:ev.at,y:ev.dest});
      }else trace(s);
    }
    trace(s);
  }
  if(s.bodies.some((b,i)=>free(s,i)&&(b.y+b.h>=m.hi*Q-2||m.pits.some(t=>intersects(b,t)))))s.fatal=true;
  else if(a.ground&&intersects(a,m.goal))s.credit=true;
}
export function advance(m,s,d,trace){
  const a=s.bodies[0];
  a.ground=grounded(m,s,0);
  if(d===1&&a.ground){a.vy=-impulse;a.ground=false}
  const dir=d===3?-1:d===4?1:0;
  if(dir)s.face=dir;
  for(let k=0;k<6&&!s.fatal&&!s.credit;k++)tick(m,s,dir,null,trace);
  return s;
}

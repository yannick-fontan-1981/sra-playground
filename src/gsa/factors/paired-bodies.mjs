// Competing pairs of touching, solid regions and framed goals. On
// contact, subtract the observed fixed mask before finding orientation.
import {by,contains,unit} from './scene.mjs';
export const screen=(t,regions)=>regions.some(q=>contains(q,t.p));
export function agents(s,panels){
  const objects=s.objects.filter(t=>t.bounded&&!screen(t,panels));
  const pairs=[];
  for(const t of objects)for(const k of t.neighbors){
    const u=s.all[k];
    if(k<t.i||!u?.bounded||screen(u,panels))continue;
    const cover=[Math.min(t.x,u.x),Math.min(t.y,u.y),Math.max(t.r,u.r),Math.max(t.s,u.s)];
    const a=cover[2]-cover[0]+1,b=cover[3]-cover[1]+1;
    const colors=[t.color,u.color].sort((a,b)=>a-b);
    const body=t.rectangular&&u.rectangular&&t.area+u.area===a*b;
    const inner=t.rectangular&&!u.rectangular?t:u.rectangular&&!t.rectangular?u:undefined;
    pairs.push({t,u,colors,cover,a,b,body,inner});
  }
  const agents=[];
  for(const list of by(pairs,p=>p.colors.join()).values()){
    const bodies=list.filter(p=>p.body);
    const goals=list.filter(p=>p.inner&&p.inner.area>=p.a*p.b/4);
    if(bodies.length!==1||goals.length!==1)continue;
    const p=bodies[0],goal=goals[0],{t,u}=p;
    const [x,y]=p.cover;
    const [i,j]=[Math.sign(t.p[0]-u.p[0]),Math.sign(t.p[1]-u.p[1])];
    const d=unit.findIndex(([a,b])=>a===i&&b===j);
    if(d<1)continue;
    agents.push({x,y,a:p.a,b:p.b,inks:p.colors,d,front:t.color,rear:u.color,goal:goal.inner.bbox,target:goal.cover});
  }
  return agents;
}
export function observeBody(s,m){
  const pixels=[];
  for(const t of s.all)if(m.inks.includes(t.color))for(const [x,y]of t.mask){
    const a=x+t.x,b=y+t.y;
    if(!m.fixed.has(b*s.w+a)&&!m.panels.some(box=>contains(box,[a,b])))pixels.push([a,b,t.color]);
  }
  if(!pixels.length)return;
  const x=Math.min(...pixels.map(p=>p[0])),y=Math.min(...pixels.map(p=>p[1]));
  const a=Math.max(...pixels.map(p=>p[0]))+1-x,b=Math.max(...pixels.map(p=>p[1]))+1-y;
  if(pixels.length!==a*b)return;
  const front=pixels.filter(p=>p[2]===m.leading);
  if(front.length===0||front.length===pixels.length)return;
  const [dx,dy]=[0,1].map((d)=>Math.sign(front.reduce((n,p)=>n+2*p[d],0)-front.length*(d?2*y+b-1:2*x+a-1)));
  const d=unit.findIndex(([u,v])=>dx===u&&dy===v);
  if(d<=0)return;
  return {x,y,a,b,d};
}
function reference(s,panels,p){
  const fixed=new Set(),goal=s.label(p.goal);
  const leading=p.inks.find(t=>t!==goal.color);
  for(const c of p.inks)for(const t of s.inks.get(c))for(const [u,v]of t.mask){
    const x=t.x+u,y=t.y+v;
    if(contains(p.target,[x,y]))fixed.add(y*s.w+x);
  }
  const m={origin:[p.x,p.y],inks:p.inks,goal:p.goal,target:p.target,leading,fixed,panels};
  if(observeBody(s,m))return m;
}

export function attendance(s,panels){
  const list=agents(s,panels).map(p=>reference(s,panels,p)).filter(Boolean);
  if(list.length===1)return list[0];
}

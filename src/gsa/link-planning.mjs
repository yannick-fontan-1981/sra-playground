import {bestFirst} from './best-first.ts';
import {Q,free,linked} from './ballistic-links.mjs';
import {aim,grasp,execute,addressed,shot,channel,carry,motion} from './ballistic-controls.mjs';

const dist=(x,y,u,v)=>Math.hypot(x-u,y-v);
const xy=b=>[b.x/Q,b.y/Q];
const point=p=>[p.x+2*p.dx,p.y+2*p.dy];
// Which cut still separates the receiver even allowing any remote
// opening? Follow open cells back from the exit to its possible suppliers.
export function bottleneck(m,s){
  const w=m.w,visited=new Set(),q=[],cut=new Set();
  const add=(x,y)=>{
    const i=y*w+x;
    if(x<0||x>=m.w||y<m.lo||y>=m.hi||visited.has(i)||m.solid[i])return;
    visited.add(i);
    const j=m.doors.findIndex(t=>x>=t.x&&x<t.b&&y>=t.y&&y<t.bottom);
    if(j>=0){cut.add(j);return}
    q.push([x,y]);
  };
  add(m.goal.x,m.goal.y);
  for(const [x,y] of q){
    add(x+1,y);add(x-1,y);add(x,y+1);add(x,y-1);
  }
  const accessible=([x,y])=>visited.has(Math.floor(y)*w+Math.floor(x));
  const supplied=accessible(xy(s.bodies[0]))||m.panels.some(p=>accessible(point(p)));
  return supplied?[]:[...new Set([...cut].flatMap(i=>m.doors[i].requires))];
}
function providers(m,s){
  return m.jobs.map(k=>{
    const t=m.plates[k];
    return s.bodies.findIndex((b,i)=>i>0&&free(s,i)&&b.ground&&b.x>=t.x*Q&&b.x<t.b*Q&&
      Math.abs(b.y+b.h-t.y*Q)<=0.8*Q);
  });
}
function tasks(m,s){
  const fixed=providers(m,s);
  const open=m.jobs.filter((_,j)=>fixed[j]===-1);
  const loose=s.bodies.flatMap((t,i)=>i&&free(s,i)&&!fixed.includes(i)?[i]:[]);
  if(!open.length||(!loose.length&&s.holding<0))
    return {name:'stable-reception',sites:[[(m.goal.x+m.goal.b)/2,m.goal.bottom-2]],fixed,loose};
  if(s.holding>0)return {name:'delegate',sites:open.map(i=>{
    const t=m.plates[i];
    return [(t.x+t.b)/2,t.y-2];
  }),fixed,open,loose};
  return {name:'retrieve',sites:loose.map(i=>xy(s.bodies[i])),fixed,open,loose};
}
function key({s,armed,coverage}){
  const v=[Number(!!s.credit),Number(armed),coverage,...s.open.map(Number),s.holding,...s.endpoint.slice().sort()];
  for(const [i,a] of s.bodies.entries())if(free(s,i))
    v.push(Math.round(a.x/64),Math.round(a.y/64),Math.round(a.vx/24),Math.round(a.vy/24),Number(a.ground));
  return v.join();
}
const eventful=s=>s.events.some(t=>t.effect==='transport');
// Compile a change of endpoints at the last responsible pose. Reuse the
// selected channel or keep an existing half-link whenever possible.
function install(m,cur,i,j){
  const actions=[];
  let s=cur;
  function apply(t,c){
    const a=execute(m,s,t);
    if(a.s.fatal||a.event==='obstructed')return false;
    s=a.s;actions.push(c);return true;
  }
  if(s.endpoint.includes(i)&&s.endpoint.includes(j))return;
  const needed=[i,j].filter(t=>!s.endpoint.includes(t));
  for(const n of needed){
    const peer=n===i?j:i;
    const slot=s.endpoint[s.slot]===peer?1-s.slot:s.slot;
    if(s.slot!==slot&&!apply({slot},channel(m,slot)))return;
    if(!apply({index:n},shot(m,n)))return;
    if(eventful(s)||s.credit)break;
  }
  return {s,actions};
}
function offerLinks(m,s,vision,prior){
  const result=[];
  for(let i=0;i<m.panels.length;i++)for(let j=0;j<i;j++){
    const bit=(1<<i)|(1<<j);
    if((bit&prior)===bit)continue;
    if([i,j].some(k=>!(vision&(1<<k))&&!s.endpoint.includes(k)))continue;
    const a=install(m,s,i,j);
    if(a)result.push(a);
    if(!linked(s))continue;
    const b=install(m,s,j,i);
    if(b&&(!a||eventful(b.s)||eventful(a.s)))result.push(b);
  }
  return result;
}
const bound=(a,t)=>Math.min(...t.map(p=>dist(...a,...p)));
function reach(m,s,job,budget,jump=false,limit=22000){
  const count=job.fixed.filter(t=>t>=0).length;
  const achieved=t=>t.credit||job.name==='retrieve'&&t.holding>0||
    job.name!=='stable-reception'&&providers(m,t).filter(v=>v>=0).length>count;
  const price=({s})=>{
    if(achieved(s))return 0;
    const a=xy(s.bodies[0]);
    const sites=job.name==='retrieve'?job.loose.map(i=>xy(s.bodies[i])):job.sites;
    let estimate=bound(a,sites);
    if(linked(s))for(let i=0;i<2;i++){
      const start=m.panels[s.endpoint[i]],end=m.panels[s.endpoint[1-i]];
      estimate=Math.min(estimate,dist(...a,...point(start))+bound(point(end),sites));
    }
    return estimate/3;
  };
  let expanded=0;
  const steps=bestFirst({s,coverage:0,armed:false},key,price,v=>achieved(v.s),v=>{
    expanded++;
    const s=v.s,options=[];
    const offer=(next,actions,armed,coverage)=>{
      if(next.fatal||job.fixed.some((id,j)=>id>=0&&providers(m,next)[j]!==id))return;
      options.push({pose:{s:next,armed,coverage},step:actions,price:actions.length});
    };
    if(job.name==='retrieve'&&job.loose.includes(grasp(m,s))){
      offer(execute(m,s,{grip:true}).s,[carry(m)],false,0);
      return options;
    }
    if(job.name==='delegate'&&job.open.some(i=>s.pressed[i]||Math.abs(m.plates[i].y-s.bodies[0].y/Q)<6)){
      const t=execute(m,s,{grip:true}).s;
      if(achieved(t))offer(t,[carry(m)],false,0);
    }
    if(options.length)return options;
    let vision=0;
    if(!v.armed){
      for(const [i,p] of m.panels.entries())if(aim(m,s,p))vision|=1<<i;
      if(vision!==v.coverage)for(const a of offerLinks(m,s,vision,v.coverage))
        offer(a.s,a.actions,!eventful(a.s),0);
    }
    for(const d of jump?[2,3,4,1]:[2,3,4]){
      const t=execute(m,s,{d}).s;
      offer(t,[motion(m,d)],v.armed&&!eventful(t),eventful(t)?0:vision);
    }
    return options;
  },budget,limit);
  return {actions:steps?.flat(),expanded};
}
export function itinerary(m,start,budget){
  let s=start,expanded=0;
  const actions=[],phases=[];
  for(let k=0;k<2*s.bodies.length+4&&!s.credit;k++){
    const job=tasks(m,s);
    let a=reach(m,s,job,budget-actions.length);
    expanded+=a.expanded;
    if(!a.actions?.length){
      a=reach(m,s,job,budget-actions.length,true);
      expanded+=a.expanded;
    }
    if(!a.actions?.length)return {expanded,phases,blocked:job};
    phases.push({...job,at:actions.length,length:a.actions.length});
    actions.push(...a.actions);
    for(const c of a.actions)s=execute(m,s,addressed(m,c)).s;
  }
  return {actions:s.credit?actions:undefined,expanded,phases};
}

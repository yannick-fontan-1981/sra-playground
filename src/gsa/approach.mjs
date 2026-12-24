// Work backwards through a disconnected target, a change in the pose
// of a reflector, an approach to its pushing face, and the resources a
// participant would need on that approach. This is a hypothesis generator.
// The forward search below still pays for every required transition.
import { bestFirst } from './best-first.ts';
import { relayAxes } from '../sic/observed-relay-plan.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { partitions, origins } from './rendezvous.mjs';
import { walks } from './crossing.mjs';
import { stepsUsed } from './conditional-surfaces.mjs';
import { attend, serializeGoals } from './serial-planning.mjs';

const distance=(a,b)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));
const key=({s:x,who})=>[x.actors,x.loads,x.reflectors,x.supports,x.subjects??[],who].join('/');
const stands=(m,s,p)=>m.floor.has(p)||s.supports.includes(p);
const gated=(m,r,{span,at:q},p)=>m.gates.some(g=>
  relayAxes.some(a=>[p,q].includes(r+span*a)&&(g.cell-r)/a>=1&&(g.cell-r)/a<=span&&
    Number.isInteger((g.cell-r)/a)));

export function approach(m,s,target){
  const stepCost=m.floor.size+m.water.size+1;
  const paths=s.actors.map(start=>bestFirst(start,p=>p,p=>distance(p,target),p=>p===target,p=>
    (m.routeAxes??relayAxes).map(a=>p+a).filter(q=>(m.floor.has(q)||m.water.has(q))&&!s.reflectors.includes(q))
      .map(q=>({pose:q,step:q,price:stands(m,s,q)?1:stepCost+1})),
    stepCost*stepCost,stepCost*2)).filter(Boolean);
  const price=xs=>xs.reduce((a,p)=>a+(stands(m,s,p)?1:stepCost+1),0);
  paths.sort((a,b)=>price(a)-price(b));
  if(!paths.length)return;
  const path=paths[0];
  const gap=path.filter(p=>!stands(m,s,p));
  const controls=m.gates.filter(g=>path.includes(g.cell)&&!g.closedWhenPressed&&g.control!=null).map(g=>g.control);
  return {path,gap,controls:[...new Set(controls)]};
}

export function alignments(m,s) {
  const group=partitions(m,s);
  if(!s.reflectors.length||s.actors.some(p=>group.has(p))||origins(m,s,group).size)return [];
  const plans=[];
  for(const [i,r] of s.reflectors.entries())for(const axis of m.poseAxes??relayAxes){
    const at=r+axis,stance=r-axis;
    if(!stands(m,s,at)||!stands(m,s,stance)||s.reflectors.includes(at))continue;
    const next={...s,reflectors:s.reflectors.map((v,k)=>i===k?at:v)};
    const sites=origins(m,next,group);
    for(const [p,directions] of sites)for(const d of directions){
      if(d.via!==at)continue;
      const way=approach(m,s,stance);
      if(!way||way.gap.length>s.loads.length)continue;
      const needs=gated(m,at,d,p);
      plans.push({from:r,to:at,stance,source:p,arrival:d.at,needs,...way});
    }
  }
  const rank=p=>(p.needs?m.floor.size:0)+p.gap.length*3+p.controls.length*2+p.path.length;
  return plans.sort((p,q)=>rank(p)-rank(q));
}

// A detour to test an independent control should preserve the material
// needed later. Avoid stranding a displaced load on an edge.
export function reserveTest(m,s,who,left,guard,sites,plan,bounds){
  const trials=[];
  const mobile=(x,p)=>[1,64].some(d=>stands(m,x,p+d)&&stands(m,x,p-d));
  for(const at of sites){
    const close=s.loads.filter(q=>relayAxes.includes(q-at));
    for(const actor of s.actors.keys()){
      const path=attend({...m,trigger:''},s,actor,at,Math.min(left,22),t=>{
        if(!guard(t)||!close.every(q=>t.after.loads.includes(q)))return false;
        if(t.after.loads.length<t.before.loads.length&&t.after.loads.length<plan.gap.length){
          const route=approach(m,t.after,plan.stance);
          if(!route||route.gap.length>t.after.loads.length)return false;
        }
        const p=t.before.actors[actor],d=t.after.actors[actor]-p;
        if(d&&t.before.loads.includes(p+d)&&t.before.loads.includes(p+d+d)&&bounds[actor].min<2)return false;
        return t.after.loads.every(q=>t.before.loads.includes(q)||mobile(t.after,q));
      },2600);
      if(path?.length&&stepsUsed(path,who)<=left)trials.push({at,purpose:'reserve',path});
    }
  }
  return trials.sort((a,b)=>stepsUsed(a.path,who)-stepsUsed(b.path,who))[0];
}

export function bridge(m,s,who,left,guard,plan,limit=11000) {
  const {gap,stance,controls,to}=plan;
  let nodes=0;
  const rank=({s:x})=>{
    const missing=gap.filter(p=>!x.supports.includes(p));
    const transport=minimumAssignment(missing,x.loads.map(q=>new Map(missing.map(t=>[t,distance(q,t)]))),65);
    const near=t=>Math.min(...x.actors.map(p=>distance(t,p)));
    const hold=controls.reduce((a,p)=>a+(x.loads.includes(p)?0:near(p)),0);
    return transport*5+missing.length*23+near(stance)*3+hold*2;
  };
  const expand=walks({...m,trigger:''},guard);
  const prefix=bestFirst({s,who},key,rank,x=>x.s.reflectors.includes(to),x=>{
    nodes++;
    return expand(x).filter(t=>{
      const v=t.pose.s;
      return v.loads.length>=gap.filter(p=>!v.supports.includes(p)).length;
    });
  },left,limit)?.flat();
  if(!prefix?.length)return;
  const last=prefix.at(-1);
  const rest=serializeGoals(m,last.after,last.actor,left-stepsUsed(prefix,who),guard,{cap:2800});
  if(rest)return {nodes,path:prefix.concat(rest),prefix:stepsUsed(prefix,who)};
}

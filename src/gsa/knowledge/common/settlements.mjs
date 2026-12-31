// A disclosure must predate its corresponding action. At a credit without
// an image nothing can be inferred about the balance, even if it won.
import {canonical} from './knowledge.mjs';
import {comparePositions} from './stand-in.mjs';
import {order} from './contrast-terms.mjs';

const same=(p,q)=>canonical(p)===canonical(q);
const add=(list,i)=>{if(!list.includes(i))list.push(i)};
export function measuredSettlement(log,timed=false){
  function expect({report:v,pending,last},scene,command,cost){
    if(!cost.assess(0,v.jobs.length+6))return;
    if(command.d===7&&v.canUndo&&last){
      return {index:last.i,view:{change:'restore',open:last.open,quantity:last.before[1]}};
    }
    if(pending){
      if(command.d!==v.staged.finish)return;
      return {index:pending.i,view:{change:'settlement',...pending,duration:2}};
    }
    if(command.d!==6||!v.quantity||!log.next)return;
    const i=v.open.find(i=>same(v.jobs[i].p,command.p));
    if(i==null)return;
    const price=log.next.remaining,forecast=log.next.terms[i];
    const before=[v.open.length,v.quantity];
    const alternatives=[false,true].map(value=>[before[0]-1,before[1]-1+Number(value)]);
    return {index:i,test:!log.next.confirmed.includes(i),
      view:{change:'possible-settlement',i,forecast,open:v.open.slice(),left:price,before,alternatives,
        rivals:['same-state','hold-until-further-operation','credit'],duration:1}};
  }
  function revise(item,scene,after,r,cost,ordinary,menu){
    delete log.next;
    const v=item.report;
    const next=comparePositions(item,after,cost);
    if(next.lack)return {status:'unmeasured',stop:next.lack};
    if(!cost.assess(0,2*v.open.length+5))return {status:'unmeasured',stop:'checking-limit'};
    const i=r.index;
    const response={reading:[next.quantity,...next.open]};
    const {view}=r;
    if(view.change==='restore'){
      if(!same(next.open,view.open)||next.quantity!==view.quantity)
        return {...response,status:'contradicted',stop:'unverified-undo'};
      v.canUndo=false;v.last=null;item.last=null;add(v.blocked,i);
      Object.assign(v,next);
      return {...response,status:'confirmed',revision:'physical-restoration-only',index:i};
    }
    const held=same(v.open,next.open);
    const alternative=menu.filter(t=>t!==6&&t!==7);
    if(view.change==='possible-settlement'&&held&&next.quantity===v.quantity-1&&
      !menu.includes(6)&&alternative.length===1){
      v.quantity=next.quantity;
      v.staged={index:i,finish:alternative[0]};
      const {change,...pending}=view;
      item.pending=pending;
      v.canUndo=false;
      return {...response,status:'confirmed',revision:'outstanding-intermediate',index:i};
    }
    if(held&&next.quantity===v.quantity&&!item.pending){
      add(v.blocked,i);
      return {...response,status:'contradicted',revision:'ineffective-here',index:i};
    }
    const final=[next.open.length,next.quantity];
    const index=view.alternatives.findIndex(t=>same(t,final));
    if(!same(next.open,v.open.filter(j=>j!==i))||index<0)
      return {...response,status:'contradicted',stop:'unexpected-accounting'};
    const {domain,facts}=v.jobs[i],{forecast,before,alternatives,duration,left}=view;
    if(!log.shape){
      // Dependence group. No coordinates, time, colour names, or actuation
      // preferences. The grouping is never delivered to a future policy.
      log.shape=order(v.jobs.map(job=>{
        const {wide,...relative}=job.facts;
        return [job.domain,relative];
      }));
    }
    log.measurements.push({domain,facts,before,after:final,forecast,alternatives,duration,left});
    v.staged=null;item.pending=null;
    v.last=i;item.last=view;
    v.canUndo=menu.includes(7)&&index===0;
    const signal=Boolean(index);
    add(v.durations,duration);
    v.observed.push({index:i,signal,...timed&&{duration}});
    if(!signal)add(v.spent,i);
    Object.assign(v,next);
    const refuted=forecast!==null&&forecast!==signal;
    return {...response,status:refuted?'contradicted':'confirmed',
      revision:refuted?'revoke-local-prediction':forecast===null?'new-outcome':'supported',
      index:i,signal,forecast,duration};
  }
  return [expect,revise];
}

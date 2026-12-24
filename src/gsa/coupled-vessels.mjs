import {Investigation,licensed,click,numberOf} from './law-program.mjs';
import {readVessels,observeVessels} from './vessel-view.mjs';
import {components,stock,advance,operators,meets,lights,itinerary,forbid,poseKey} from './vessel-route.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const role=t=>!t.gate?'flow':'crossing';

export class CoupledVessels extends Investigation {
  constructor(k){super(k,'coupled-vessels')}
  recognize(b){
    if(!licensed(b,6))return;
    const m=readVessels(b.rows);
    if(!m)return;
    m.parts=components(m);
    m.controls=operators(m,this.invert);
    m.blocked=new Set();m.refused=new Set();
    m.history=[];
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    m.plan??=itinerary(m,b.left);
    if(!m.plan?.actions.length)return;
    const {actions,goal,required,assignments,expanded}=m.plan;
    const t=actions[0],next=advance(m,m.state,t);
    if(!next||actions.length>b.left)return;
    const nextGate=actions.find(t=>t.gate)?.gate;
    return {command:click(t.point),strength:0.98,cost:actions.length,
      law:t.gate?'transmission':nextGate?'bridge':'reservation',
      forecast:{...next,ready:lights(m,next.h),complete:meets(next,goal)},
      evidence:{purpose:t.gate?'pass':nextGate?'supply':'align',assignments,required,
        quantum:m.n,stock:stock(m.parts,m.state.h),goal,expanded,
        pending:nextGate&&[nextGate.a,nextGate.b,nextGate.required],
        permittedBy:this.experience.get(role(t)),remaining:actions.length}};
  }
  foresee(m,b,action,own){
    m.history.push({hash:b.o.frame_hash,state:m.state});
    m.issued=undefined;
    if(numberOf(action)!==6)return;
    const {x,y}=action.data;
    const t=own?m.plan.actions[0]:m.controls.find(t=>
      Math.abs(t.point[0]-x)<=m.n/2&&Math.abs(t.point[1]-y)<=m.n/2);
    if(!t)return;
    m.issued=t;
    const next=m.expected=advance(m,m.state,t)??m.state;
    const prior=this.experience.get(role(t));
    const questions=[
      {relation:'fronts',expect:next.h,read:v=>v?.h,prior,
        laws:['independent','bridge'],coherences:['C04','C18','C21'],
        rival:'unequal units or an obstructed transfer'},
      {relation:'conserved-per-component',expect:stock(m.parts,m.state.h),
        read:v=>v&&stock(m.parts,v.h),laws:['independent'],coherences:['C17','C18'],
        rival:'creation or consumption in one disconnected group'},
      {relation:'attachment',expect:next.owners,
        read:v=>v&&!v.owners.includes(-1)?v.owners:undefined,
        laws:t.gate?['transmission','reservation']:['independent'],coherences:['C05','C23','C26'],
        rival:'the identity travels with the fluid or only one of the two occupants crosses'}
    ];
    if(m.gates.length)questions.push({relation:'thresholds',expect:lights(m,next.h),read:v=>v?.signals,
      laws:['transmission','bridge'],coherences:['C06','C13','C21'],
      rival:'a single bank or equal local quantities suffice to enable passage'});
    if(own)questions.push({relation:'joint-alignment',expect:meets(next,m.plan.goal),
      onCredit:true,read:(_,b,credit)=>credit,laws:['reservation'],coherences:['C07','C10','C17','C27'],
      rival:'the target belongs to the other bank or an earlier alignment was latched'});
    return questions;
  }
  perceive(m,b,action,next,credit){
    if(!credit)return observeVessels(m,next.rows);
  }
  revise(m,b,action,next,credit,own,v,results){
    if(credit)return {objective:'credited'};
    if(!v||v.owners.includes(-1)){
      m.lost=true;
      return {reason:'surface or ownership not readable'};
    }
    const t=m.issued,before=m.state;
    m.state=v;
    if(!t||!own){m.plan=undefined;return}
    const moved=poseKey(v)!==poseKey(before);
    if(moved&&same(m.expected.h,v.h)&&same(m.expected.owners,v.owners)){
      const result=results.find(r=>r.relation===(t.gate?'attachment':'fronts'));
      if(result?.matched)this.experience.set(role(t),result.proof);
    }
    const failed=results.some(t=>t.matched===false);
    const notes=[];
    if(!moved){
      m.blocked.add(forbid(before,t));
      if(!t.gate&&before.h[t.from]>0){
        const tank=m.tanks[t.to],cap=before.owners.includes(t.to)?'loadedCap':'cap';
        tank[cap]=Math.min(tank[cap],before.h[t.to]);
        notes.push({limit:t.to,cap,quantity:tank[cap]});
      }
    }else if(!t.gate&&v.h[t.from]>before.h[t.from]&&v.h[t.to]<before.h[t.to]){
      this.invert=!this.invert;
      m.controls=operators(m,this.invert);
      notes.push({orientation:'opposite transfer'});
    }
    if(meets(v,m.plan.goal)){
      m.refused.add(m.plan.goal.map(t=>t.id).join());
      notes.push({refuted:'bank assignment'});
    }
    if(failed||!moved){
      m.plan=itinerary(m,next.left);
      if(!m.plan&&moved){
        m.blocked.add(forbid(before,t));
        return {notes,learned:true,blocked:true,back:1,reason:'failed constraint with no affordable continuation'};
      }
    }else m.plan.actions.shift();
    return {learned:failed||!!notes.length,notes};
  }
  restore(m,b,control){
    const i=control.host==='reset'?0:m.history.length-1;
    if(m.history[i]?.hash!==b.o.frame_hash)return false;
    m.state=m.history[i].state;
    m.history.length=i;
    m.lost=false;m.plan=undefined;
    return true;
  }
}

import {Vistas,calibration,consistent,homeward,examineDetour} from './visible-windows.mjs';
import {Versions,compareEffect} from './versions.mjs';
import {ReturnPaths} from './return-paths.mjs';
import {variation,readings} from './variables.mjs';
import {sameSlot,form,distinctForms as unique} from './orbits.mjs';
import {atSite,destination} from './carrier.mjs';
import {Activations} from './contact-phases.mjs';
import {Deferred} from './deferred.mjs';
import {considerSharing,checkAcquisition} from './acquisitions.mjs';
import {key} from './scene.mjs';

const descriptor=x=>[x.p,x.a,x.b,x.scale];
const local=(s,t)=>unique(readings(s).filter(r=>sameSlot(r,t)));
const groupOf=g=>[g.rate,g.parts.map(t=>t.shape)];
const unchanged=(a,b)=>form(a)===form(b);

// Keep the history of a reference separate from the history of a variable
// being changed to agree with it. Neither one certifies a local delivery.
export class References{
  constructor(windows,safeViews,acquisitions){
    this.acquisitions=acquisitions;
    this.safeViews=safeViews;
    if(windows)this.vistas=new Vistas();
  }
  versions=new Versions();
  paths=new ReturnPaths();
  visible=new Map();
  axis=new Map();
  accepted=new Map();
  reopened=new Map();
  interrupt(){
    this.versions.interrupt();
    if(this.vistas)this.vistas=new Vistas();
    this.accepted.clear();this.reopened.clear();
    this.visible.clear();this.paths=new ReturnPaths();
  }
  inspect(s,v,groups){
    const slot=descriptor(v.target),scope=descriptor(v.display);
    const mounted=this.vistas?consistent(s,v.target):local(s,v.target);
    const visible=!v.recalled&&mounted.length===1&&unchanged(mounted[0],v.target);
    const k=JSON.stringify([slot,scope]);
    const prior=this.versions.read(slot,scope);
    const current=visible?this.versions.observe({slot,context:scope,value:form(v.target),
      ref:s.observation,visible}):undefined;
    const t=current?.current??prior??this.vistas?.forTarget(v.target);
    if(!t&&!v.recalled)return;
    if(visible){
      if(!this.visible.has(k)||current?.event==='revised')this.visible.set(k,new Map());
      for(const g of groups){
        const context=JSON.stringify(groupOf(g));
        if(!this.visible.get(k).has(context))this.visible.get(k).set(context,new Map());
        this.visible.get(k).get(context).set(key(g.center),g.center);
      }
    }
    return {key:k,visible,value:form(v.target),evidence:t,prior:prior?.number,
      event:visible?current?.event:'masked',compatible:t?form(v.target)===t.value:undefined};
  }
  // One simulation may support several independent arguments. Store a
  // shared projection in the current round only. The witnesses come from
  // the actual visible target and the agenda comes from the current plan.
  weigh(plans,price){
    if(!this.vistas)return;
    const tested=new Map();
    for(const plan of plans){
      const v=plan.slot,r=plan.calculation;
      if(!plan.excursion||!v?.reference||v.reference.visible)continue;
      if(!tested.has(plan.excursion)){
        // Stop at the first prospective change of state. If entering the
        // terminal would end the episode, ask for the last vantage before it.
        const last=r.kind==='arrival'?Math.max(1,r.length-1):r.length;
        const n=Math.min(last,r.contacts[0]?.after??Infinity,r.provisions[0]?.after??Infinity);
        const q=examineDetour(plan.excursion,this.vistas.origins(v.target),plan.route.slice(0,n),v.reference,price);
        tested.set(plan.excursion,q);
      }
      r.detour=tested.get(plan.excursion);
      plan.utility+=r.detour.gain;
    }
  }
  share(plan,s,price,mask){
    const {slot:v,calculation:r}=plan;
    if(!r||!v)return;
    const again=this.reopened.get(r.id);
    if(again&&v.reference?.visible&&r.want===again.value){
      r.reopened=again;
      plan.utility+=price;
    }
    const choices=[];
    for(const [id,item] of this.accepted){
      if(id===r.id||!sameSlot(v.display,item.display))continue;
      const visible=appearance(s,item.target,mask)==='uniform';
      const modifies=r.contacts[0]?.after===1&&r.expected.length>0&&r.expected.every(x=>x!==item.value);
      const q=considerSharing(item,{visible,modifies,retarget:r.want!==item.value,
        observable:!!calibration(s,v.display)});
      choices.push({id,...q});
    }
    if(choices.length){
      r.sharing=choices;
      plan.utility+=price*choices.reduce((n,t)=>n+t.gain,0)/choices.length;
    }
  }
  before(plan,left,s){
    const {calculation:r,slot:v,group}=plan;
    if(!r||!v)return;
    const contact=r.contacts?.find(t=>t.after===1);
    const axis=contact?.role??(!contact?'fixed':undefined);
    const locator=contact?.law;
    const counter=locator&&this.axis.get(locator);
    const window=this.vistas&&calibration(s,v.display);
    const expectation={axis,values:r.expected,locator,...window&&{window},
      ...counter&&{previous:{...counter}}};
    const ref=v.reference;
    if(ref){
      const {key:k,...support}=ref;
      if(!support.visible){
        const context=groupOf(group);
        const visible=this.visible.get(k)?.get(JSON.stringify(context));
        // A known sequence of displacements may exhaust the current reserve.
        // Re-use it only with a positive margin. Otherwise try a joint path
        // that includes an available refill and its consumption.
        const limit=this.safeViews&&r.budget?Math.min(left,r.budget.remaining-1):left;
        const home=this.paths.plan(context,group.center,visible&&[...visible.values()],limit);
        support.returnToView=home??null;
        support.sources=v.recalled?.refs;
        if(!home&&this.vistas){
          const origins=this.vistas.origins(v.target);
          support.revisit=homeward(plan.excursion,origins);
          if(!origins)support.originUnknown=true;
        }
      }
      expectation.requirement=support;
    }
    return expectation;
  }
  move(p,event,ref,groups){
    for(const g of groups){
      const d=destination(g,event.delta);
      if(d)this.paths.record(groupOf(g),g.center,p.c,d,ref);
    }
  }
  compare(plan,n,event,ref,credit,mask){
    const {calculation:r,slot:v,group}=plan;
    if(!r?.facets&&!this.accepted.size)return;
    const expected=r?.facets,observed=credit||!expected?[]:this.vistas?
      consistent(n,v.display,expected.window):local(n,v.display);
    const seen=observed.map(t=>({value:form(t),axis:unchanged(v.display,t)?'fixed':variation(v.display,t).mode}));
    const result=expected&&compareEffect(expected,seen);
    if(expected?.locator&&result.axis!=null){
      const score=this.axis.get(expected.locator)??{support:0,opposition:0,unknownValue:0,incorrectValue:0};
      score[result.axis?'support':'opposition']++;
      if(result.exact===false)score.incorrectValue++;
      if(result.exact==null)score.unknownValue++;
      this.axis.set(expected.locator,score);
    }
    if(credit)return {effect:result,closed:true};
    const reached=expected&&destination(group,event.delta);
    const arrival=reached&&key(reached)===key(r.arrival);
    const conditions=[];
    for(const [id,old]of this.accepted){
      const exposed=local(n,old.target);
      const at=local(n,old.display);
      if(this.acquisitions){
        const vacant=appearance(n,old.target,mask)==='uniform';
        const requested=exposed.length===1&&form(exposed[0])===old.value;
        const display=consistent(n,old.display);
        const changed=display.length===1?form(display[0])!==old.value:undefined;
        const report=checkAcquisition(old,ref,{vacant,requested,changed});
        if(report){
          conditions.push({id,...report});
          if(report.event==='returned'){
            this.accepted.delete(id);
            this.reopened.set(id,{ref,value:old.value,contact:old.contact});
          }
        }
        continue;
      }
      if(appearance(n,old.target,mask)==='uniform'){
        const changed=at.length>0&&at.every(t=>form(t)!==old.value);
        if(!old.proof||changed&&!old.verified)
          conditions.push({id,event:old.proof?'retained':'vacated',contact:old.contact,
            first:old.proof,afterChange:changed});
        old.proof??=ref;
        if(changed)old.verified??=ref;
      }else if(exposed.length===1&&form(exposed[0])===old.value){
        conditions.push({id,event:'returned',contact:old.contact,first:old.proof});
        this.accepted.delete(id);
      }
    }
    if(arrival&&r.aligned){
      this.reopened.delete(r.id);
      this.accepted.set(r.id,{contact:ref,value:r.want,display:v.display,target:v.target});
      conditions.push({id:r.id,event:'entered',contact:ref});
    }
    return result||conditions.length?{effect:result,...conditions.length&&{conditions}}:undefined;
  }
}
function appearance(n,t,mask){
  const [x,y,u,v]=t.bbox;
  const color=n.rows[y][x];
  if(color===mask)return;
  for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)if(n.rows[j][i]!==color)return;
  return 'uniform';
}

// Compare an uncovering with a re-entry without assuming a value for
// the formerly hidden support. A second uncovering is an independent
// witness. Only movements of the tracked assembly qualify.
const samePoint=(a,b)=>a&&b&&key(a)===key(b);
function differenceAt(scene,display){
  const values=consistent(scene,display);
  if(values.length===1)return form(values[0])!==form(display);
}
function former(group,delta){
  const places=[];
  for(const [j,t] of group.parts.entries()){
    const pair=delta.pairs.find(v=>v.now.signature===t.signature);
    if(!pair)return;
    places[group.members[j]]=pair.old.p;
  }
  if(group.consistent(places))return group.pose(places);
}
export class Reentries{
  add(plan,s,price){
    const {group:g,slot:v,calculation:r}=plan;
    const {previous:prior,pending}=this;
    if(!g||!v||!prior||samePoint(r.heading,r.next))return;
    if(pending&&samePoint(pending.at,g.center)&&sameSlot(pending.display,v.display)){
      r.testContact={phase:'release',site:pending.at,contact:pending.contact,
        expected:pending.marker,question:pending.book.ask({before:true,after:false})};
      return;
    }
    if(r.contacts[0]?.after!==1||!samePoint(former(g,prior.delta),r.next))return;
    const marker=atSite(s,g,r.next)?.structure;
    if(!marker||differenceAt(prior.s,v.display)!==false||differenceAt(s,v.display)!==false)return;
    const book=new Activations();
    book.observe({before:true,after:false,effect:false,ref:prior.ref});
    const question=book.ask({before:false,after:true});
    r.testContact={phase:'entry',site:r.next,marker,initial:prior.first,
      origin:prior.source,uncovered:prior.ref,question};
    // If a plan already needs this step, the contrast has no extra
    // command cost. Charge no bonus to an unplanned exploratory detour.
    plan.utility+=price*question.separation;
  }
  observe(p,n,event,ref){
    const {group:g,slot:v,calculation:r}=p.plan;
    const proposal=r?.testContact;
    const pending=this.pending;
    this.previous={s:p.s,delta:event.delta,source:p.ref,ref,first:!this.previous};
    this.pending=undefined;
    if(!proposal||!samePoint(destination(g,event.delta),r.next))return;
    const effect=differenceAt(n,v.display);
    if(effect==null)return;
    if(proposal.phase==='entry'){
      const {site:at,marker,uncovered,initial}=proposal;
      const book=new Activations();
      book.observe({before:true,after:false,effect:false,ref:uncovered});
      const test=book.observe({before:false,after:true,effect,ref});
      this.pending={at,display:v.display,uncovered,contact:ref,marker,book};
      return {phase:proposal.phase,initial,effect,test};
    }
    if(!pending)return;
    const exposed=atSite(n,g,pending.at)?.structure;
    const test=pending.book.observe({before:true,after:false,effect,ref});
    const cycle=pending.book.cycle({start:pending.uncovered,arrival:pending.contact,end:ref,
      initial:pending.marker,exposed});
    return {phase:proposal.phase,effect,test,cycle,exposed};
  }
}

// The request and the evidence for its target must both survive a change
// of strategy. A fresh path to the same operation can then be preferred
// over one whose objective is unsupported.
function taskOf(plan){
  const r=plan?.calculation,q=plan?.slot?.reference;
  if(!r||!q||!q.compatible)return;
  const call=r.contacts[0];
  return {target:r.id,value:r.want,version:q.evidence?.first,proof:q.evidence?.last,
    visible:q.visible,request:!!r.detour?.provenance,
    operation:r.station&&call?[r.station,call.law,call.role]:undefined};
}
export class Resumption{
  book=new Deferred();
  weigh(plan,price){
    const task=taskOf(plan);
    const old=task&&this.book.inspect(task);
    if(!old)return;
    const r=plan.calculation;
    const fresh=r.detour?.trust??Number(task.visible);
    const gain=old.diverted?price*fresh/(1+old.wait):0;
    r.commitment={...old,gain};
    plan.utility+=gain;
  }
  observe(p,event,ref,facets){
    const plan=p.plan,task=taskOf(plan);
    const engaged=this.book.execute(task,p.ref);
    if(!engaged)return;
    const r=plan.calculation;
    if(!task?.operation||r.contacts[0].after!==1)return {engaged};
    const pose=destination(plan.group,event.delta);
    const change=facets?.effect;
    if(!pose||change?.axis==null||!change.axes?.length)return {engaged};
    const effect=key(pose)===key(r.station)&&change.axis&&!change.axes.includes('fixed');
    const result=this.book.result(task,effect,ref);
    return {engaged,result};
  }
}

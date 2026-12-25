import {act,click,licensed,numberOf,Investigation} from './law-program.mjs';
import {fieldPanel,fieldInput,observeField} from './field-controls.mjs';
import {compact,pose,pinned,seenPins,falling,shortest,forecastRoute} from './adhesion-mechanics.mjs';

const joint={laws:['joint'],coherences:['C04','C07','C11','C23'],onCredit:true};
const reservation={laws:['reservation'],coherences:['C05','C06','C10','C27'],onCredit:true};
const setting={laws:['retrigger'],coherences:['C08','C13','C17','C25'],onCredit:true};
const restoration={laws:['bridge'],coherences:['C06','C10','C21','C28'],onCredit:true};
const control=t=>[t.axis,t.hold,t.remaining];
const final=(m,t,pins)=>[pose(t),pins,control(t)];
export function observeFall(m,n,won){
  const film=n.film?.length?n.film:[n.rows];
  const last=won&&n.o.state!=='WIN'?film.at(-2):film.at(-1);
  const stable=last&&observeField(m,last);
  if(!stable)return;
  // Stop the physical series at the public rest frame. Any later
  // warning animation or new scene is not a translation.
  const frames=[];
  for(const g of film){
    const s=observeField(m,g);
    if(!s)return;
    const prev=frames.at(-1);
    if(prev&&compact(m,s)===compact(m,prev)&&seenPins(s).join()===seenPins(prev).join()&&
      prev.remaining===s.remaining)break;
    frames.push(s);
  }
  return {frames,stable};
}
export function questions(m,z){
  return [
    {...joint,relation:'falling-positions',expect:z.frames.map(pose),read:v=>v&&v.frames.map(pose),
      rival:'only a single body moves, or a vacated site cannot be entered on that pulse'},
    {...reservation,relation:'direct-adhesion',expect:z.frames.map(t=>pinned(m,t)),read:v=>v&&v.frames.map(seenPins),
      rival:'a support transmits adhesion or a pillar receives every type'},
    {...setting,relation:'retained-axis',expect:z.frames.map(control),read:v=>v&&v.frames.map(control),
      rival:'a toggle clears the field, or each animation image consumes one credit'},
    {...restoration,relation:'final-field',expect:final(m,z.state,pinned(m,z.state)),
      read:v=>v&&final(m,v.stable,seenPins(v.stable)),
      rival:'undoing the setting restores the previous geometry or a failed final step persists'},
    {...restoration,relation:'joint-credit',expect:z.won,read:(_,n,w)=>w,
      rival:'rest at some edge suffices or the last paid command cannot complete the goal'}
  ];
}
export class CollectiveAdhesion extends Investigation{
  constructor(k,options={}){super(k,'collective-adhesion');this.options=options}
  recognize(b){
    if(![1,2,3,4,6].every(d=>licensed(b,d)))return;
    const m=fieldPanel(b.rows,licensed(b,5));
    if(!m)return;
    m.s=m.initial;m.history=[];m.rejected=new Set();
    return m;
  }
  decide(m,b){
    if(m.stopped)return;
    const s=m.s,budget=Math.min(s.remaining,b.left);
    if(!m.plan){
      const route=shortest(m,s,budget,this.options);
      if(!route.steps?.length){
        if(!licensed(b,7)||s.remaining===m.width)return;
        const start=shortest(m,m.initial,Math.min(b.left-1,m.width),this.options);
        if(!start.steps?.length)return;
        return {law:'bridge',command:act(7),cost:1+start.steps.length,strength:.996,
          evidence:{restart:true,knownOpening:start.steps,cut:!!route.cut,exhausted:!!route.exhausted}};
      }
      const verified=forecastRoute(m,s,route.steps);
      if(!verified)return;
      m.plan={...route,verified,index:0};
    }
    const {index,steps,verified,ways,first,expanded}=m.plan,d=steps[index];
    if(steps.length-index>budget||m.rejected.has(compact(m,s)+'/'+d))return;
    const pad=m.pads[d-1];
    const command=this.options.click?click(m.point([pad.i,pad.j])):act(m.axes[d-1]);
    if(fieldInput(m,command)!==d)return;
    const z=falling(m,s,d),stage=verified[index];
    return {law:d===5?'retrigger':stage.debt.length?'bridge':stage.contacts.length?'reservation':'joint',
      command,cost:steps.length-index,strength:.996,evidence:{
        origin:{ways,first,expanded},remaining:s.remaining,current:control(s),plan:steps.slice(index),
        releases:stage.released,restored:stage.restored,debt:stage.debt,dependencies:z.links,
        contactSchedule:verified.slice(index).map(t=>t.contacts),arrests:stage.stops},
      forecast:{settled:pose(z.state),pinned:pinned(m,z.state),axis:z.state.axis,won:z.won}};
  }
  foresee(m,b,c){
    const d=fieldInput(m,c);
    if(numberOf(c)===5&&!m.toggle)return;
    const z=m.pending=falling(m,m.s,d);
    return questions(m,z).map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return observeFall(m,n,w)}
  revise(m,b,c,n,w,own,v,checks){
    const z=m.pending,s=m.s;
    for(const t of checks)if(t.matched&&(t.relation!=='joint-credit'||w))
      this.experience.set(t.relation,t.proof);
    if(w)return;
    m.history.push(s);
    const wrong=!v||checks.some(t=>t.matched===false);
    m.s=wrong?v?.stable??s:z.state;
    if(!own||wrong||z.restored)m.plan=undefined;
    else if(m.plan&&++m.plan.index===m.plan.steps.length)m.plan=undefined;
    if(wrong){
      m.stopped=!v;
      m.rejected.add(compact(m,s)+'/'+fieldInput(m,c));
      if(own)return {blocked:true,learned:true,back:1,reason:'a collective displacement or a predicted support was contradicted'};
    }
  }
  restore(m,b,op){
    const actual=observeField(m,b.rows),t=op?.host==='reset'?m.initial:m.history.pop();
    if(!actual||!t||compact(m,t)!==compact(m,actual)||t.remaining!==actual.remaining||
       seenPins(actual).join()!==pinned(m,t).join())return false;
    if(op?.host==='reset')m.history=[];
    m.s=t;m.plan=undefined;m.stopped=false;
    return true;
  }
}

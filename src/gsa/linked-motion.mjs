import {Investigation,licensed} from './law-program.mjs';
import {chamber} from './aperture-view.mjs';
import {initialize,free} from './ballistic-links.mjs';
import {addressed,aim,grasp} from './ballistic-controls.mjs';
import {itinerary,bottleneck} from './link-planning.mjs';
import {observed,projected,positions,filmEvidence,underlying} from './aperture-evidence.mjs';

const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export class LinkedMotion extends Investigation {
  constructor(k){super(k,'linked-motion')}
  recognize(b){
    if(![1,2,3,4,5,6].every(i=>licensed(b,i)))return;
    const m=chamber(b.rows);
    if(!m)return;
    m.s=initialize(m);m.jobs=bottleneck(m,m.s);
    const v=observed(m,b.rows);
    if(!v||!eq(v.retained,positions(m.s))||!eq(v.services,[m.s.pressed,m.s.open]))return;
    m.history=[];
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    m.plan??=itinerary(m,m.s,b.left);
    const plan=m.plan;
    if(!plan.actions?.length||plan.actions.length>b.left)return;
    const command=plan.actions[0],input=addressed(m,command);
    const {event,s:t}=projected(m,m.s,input);
    const {s}=m;
    return {command,cost:plan.actions.length,strength:0.988,
      law:input.grip?'substitution':input.index!=null?'passage':t.events.length?'transport':'match-pose',
      evidence:{phases:plan.phases,expanded:plan.expanded,obligations:m.jobs,
        channels:s.endpoint,linesOfSight:m.panels.map(p=>aim(m,s,p)),grip:grasp(m,s),
        active:s.pressed,permissions:s.open,holding:s.holding,
        velocity:s.bodies.map((p,i)=>free(s,i)?[p.vx,p.vy]:null)},
      forecast:{event,pose:positions(t),events:t.events,credit:!!t.credit,ticks:t.ticks}};
  }
  foresee(m,b,c){
    const op=addressed(m,c),a=m.expected=projected(m,m.s,op);
    const tests=[
      {relation:'surface-channel',expect:a.switches,read:v=>v?.switches,
        laws:['passage','transport'],coherences:['C05','C09','C13','C20','C26'],
        prior:this.experience.get(a.event),
        rival:'changing channels changes the link, every screen blocks rays, or the button advances gravity'},
      {relation:'mobile-loads',expect:a.retained,read:v=>v?.retained,
        laws:['transport','match-pose','substitution'],coherences:['C05','C07','C08','C09','C14','C19','C20','C21','C23','C25'],
        prior:this.experience.get('mobile-loads'),
        rival:'a carried weight remains an independent obstacle, or a free weight cannot use a link'},
      {relation:'stable-reception',expect:!!a.s.credit,read:(_,n,credit)=>credit,onCredit:true,
        laws:['passage','match-pose','substitution'],coherences:['C05','C07','C08','C13','C14','C19','C23','C25','C26'],
        rival:'contact in the air, a gate opening or permanent pressure is sufficient'}
    ];
    if(m.plates.length)tests.push({relation:'maintained-service',expect:a.services,read:v=>v?.services,
      laws:['transport','substitution'],coherences:['C07','C08','C09','C19','C20','C21','C25'],
      rival:'only the agent can supply pressure, a collected object still weighs, or one plate latches the gate'});
    if(a.path.length)tests.push({relation:'oriented-flight',expect:a.path,onCredit:true,
      read:(_,next)=>filmEvidence(m,next.film,a),prior:this.experience.get('oriented-flight'),
      laws:['match-pose','transport'],coherences:['C05','C09','C14','C19','C20','C21','C23'],
      rival:'speed is discarded, the tangent is unchanged, or passage requires a separate action'});
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return observed(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    const {expected:a,s}=m;
    m.history.push({s,hash:b.o.frame_hash});
    if(v&&checks.filter(t=>t.relation!=='oriented-flight').every(t=>t.matched)&&!a.s.fatal){
      m.s=a.s;
      const learnedScreen=underlying(m,v);
      if(own&&!learnedScreen)m.plan.actions.shift();
      else m.plan=undefined;
      this.experience.set(a.event,checks[0].proof);
      if(a.path.length){
        this.experience.set('mobile-loads',checks[1].proof);
        if(checks.at(-1).matched)this.experience.set('oriented-flight',checks.at(-1).proof);
      }
      return {learned:true,learnedScreen,event:a.event,impulses:a.s.events};
    }
    m.plan=undefined;
    if(a.s.fatal&&v&&eq(v.retained,positions(initialize(m)))){
      m.s=initialize(m);return {learned:true,reason:'local restoration'};
    }
    m.lost=true;
    if(own)return {blocked:true,back:1,reason:'unexplained motion or channel'};
  }
  restore(m,b,control){
    const j=control.host==='reset'?0:m.history.length-1;
    if(m.history[j]?.hash!==b.o.frame_hash)return false;
    m.s=m.history[j].s;m.history.length=j;m.lost=false;m.plan=undefined;
    return true;
  }
}

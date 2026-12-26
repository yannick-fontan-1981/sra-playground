// A candidate course is conditional. A simultaneous hypothesis can
// borrow an observation without taking control of the gesture. Revoke
// the unapplied suffix as soon as its local prediction fails.
import {proposals,changed} from './visits.mjs';
import {proposals as junctions,measured} from './junctions.mjs';
import {locus} from './scene.mjs';
import {token} from './pursuit.mjs';

const theory=p=>p.proof.sense?p.proof.law+'/'+p.proof.sense:p.proof.law;
const matches=(a,b)=>a.d===b.d&&String(a.p)===String(b.p);
export function effect(s,n,step){
  if(!n||s.w!==n.w||s.h!==n.h)return;
  if(!changed(s.rows,n.rows,step.box))return false;
  if(step.stable?.some(b=>changed(s.rows,n.rows,b)))return false;
  if(step.ports){
    const {bg,after}=step.ports;
    return measured(n,step.box,bg).every((v,i)=>v===after[i]);
  }
  if(step.sites)return step.sites.every(([x,y])=>s.rows[y][x]!==n.rows[y][x]);
  if(step.into!=null){
    const [x,y]=step.command.p;
    return n.rows[y][x]===step.into;
  }
  return true;
}

export class Courses{
  constructor(options){
    this.options=options;
    this.experience=new Map();
    this.boundary();
  }
  boundary(){this.pool=undefined;this.offers=[]}
  progressing(left){
    return this.pool?.some(p=>p.confirmed>0&&p.steps.length>0&&p.steps.length<=left);
  }
  revoke(){this.pool=[];this.offers=[]}
  offer(s,menu,left,plans){
    if(this.options.noPlan)return;
    if(!this.pool){
      const batch=proposals(s,menu,left,this.options);
      if(this.options.balance)batch.push(...junctions(s,menu,left,this.options));
      this.pool=batch.map(p=>({...p,confirmed:0,source:s.observation}));
    }
    this.offers=[];
    for(const p of this.pool){
      if(!p.steps.length||p.steps.length>left)continue;
      const step=p.steps[0],{command}=step;
      if(!menu.includes(command.d))continue;
      const t=command.p&&locus(s,command.p);
      const route=p.steps.map(a=>token(a.command));
      const prior=this.experience.get(theory(p));
      const repetition=prior?Math.log2((1+prior.yes)/(1+prior.no)):0;
      // Pay for an unexplained degree of freedom. Prior successes can
      // only reinforce a fresh binding that satisfies this observation.
      const strength=Math.log2(1+p.support)+Math.log2(1+p.confirmed)+repetition;
      const course={relation:'itinerary',command,terms:t?[t]:[],route,
        utility:1+strength,course:p,receipt:{...p.proof,source:p.source,previous:p.previous,
          from:p.from??p.proof.start,to:step.to,scope:step.box,fixed:step.stable,into:step.into,ports:step.ports,sites:step.sites,
          confirmed:p.confirmed,prior:prior&&{...prior},support:p.support}};
      this.offers.push(course);plans.push(course);
    }
  }
  bind(plan,project,ask,facts,s){
    const p=plan.course;
    if(!p)return;
    const step=p.steps[0];
    if(p.steps.length===1){
      ask('allObligations',plan.terms[0],true,'a different condition is still necessary',()=>false);
      facts.at(-1).credit=true;
    }else project('localEffect',plan.terms[0],true,
      'the selected site stays put or another coordinate is changed',n=>effect(s,n,step));
  }
  observe(s,n,c,credit,ref,plan){
    if(!this.pool?.length)return;
    const readings=[];
    const keep=[];
    for(const offer of this.offers){
      const p=offer.course,step=p.steps[0],selected=p===plan.course;
      if(!matches(step.command,c))continue;
      const law=theory(p);
      const done=p.steps.length===1;
      const confirmed=credit?done:!done&&effect(s,n,step);
      readings.push({law,selected,done,confirmed,ref});
      if(!this.options.noCourseLearning&&(credit||!confirmed)){
        const h=this.experience.get(law)??{yes:0,no:0};
        if(credit&&done)h.yes++;else h.no++;
        h.ref=ref;
        this.experience.set(law,h);
      }
      if(confirmed&&!credit){
        p.confirmed++;p.previous=ref;p.from=step.to;
        p.steps.shift();
        keep.push(p);
      }
    }
    this.pool=keep;this.offers=[];
    if(readings.length)return readings;
  }
}

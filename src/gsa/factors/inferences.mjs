// Operational hypotheses learned from streams in other environments.
// The proposer has no notion of trial arm, donor, recipient or level.
import {locus} from './scene.mjs';
import {token} from './pursuit.mjs';
import {Attendance,arrangements,orbit} from './constellations.mjs';
import {Occupation} from './occupation.mjs';

const array=(a,n)=>Array.isArray(a)&&a.length>0&&a.length<=n;
const bounded=(k,n)=>Number.isSafeInteger(k)&&k>=0&&k<=n;
function shape(form){
  return array(form,5)&&form.length>1&&form.every(p=>Array.isArray(p)&&p.length===2&&
    p.every(v=>bounded(v,form.length-1)))&&new Set(form.map(p=>p.join('.'))).size===form.length&&
    JSON.stringify(form)===JSON.stringify(orbit(form)[0]);
}
function valid(v){
  if(v?.op==='occupy')return Object.keys(v).length===4&&bounded(v.n,1000)&&v.n>=2&&
    bounded(v.reply,1)&&array(v.forms,6)&&v.forms.every(shape);
  return false;
}
export function checkInferences(inferences){
  if(!Array.isArray(inferences)||inferences.length>64||!inferences.every(valid))throw Error('Invalid inference');
  return inferences;
}

export class Inferences{
  constructor(received,options){
    this.lessons=checkInferences(received);
    this.options=options;
    this.attendance=new Attendance();
    this.occupation=new Occupation();
    this.boundary();
  }
  boundary(){
    this.attendance.pending=undefined;
    this.occupation.boundary();
    this.count=0;
  }
  restore(){this.boundary()}
  offer(s,menu,left,plans){
    if(left<1||this.options.noPlan)return;
    if(menu.includes(6)){
      for(const [i,rule] of [...this.lessons,...(this.local??[])].entries()){
        if(rule.op!=='occupy')continue;
        const trial=this.occupation.offer(s,menu,rule,this.attendance.pending);
        if(!trial)continue;
        const {command,proof}=trial,t=locus(s,command.p);
        const prior=i<this.lessons.length;
        const utility=1+Math.log2(1+proof.examples)+Math.log2(1+proof.instances)+Math.log2(1+this.count);
        plans.push({command,terms:t?[t]:[],relation:'occupation',route:[token(command)],utility,
          inference:{...proof,prior,terminal:trial.terminal},trialInference:trial});
      }
    }
  }
  bind(plan,project,ask,facts){
    const trial=plan.trialInference;
    if(!trial)return;
    if(trial.terminal){
      ask('allObligations',plan.terms[0],true,'another arrangement is required',()=>false);
      facts.at(-1).credit=true;
    }else{
      project('retainedPlacement',plan.terms[0],true,'the site rejects or redirects the material',
        n=>this.occupation.effect(trial,n)?.placed);
      project('followingPlacement',null,trial.proof.ready?0:trial.rule.reply,
        'the number of concurrent replies differs',n=>this.occupation.effect(trial,n)?.others);
    }
  }
  observe(p,n,credit){
    // Use the same inducer locally, including in an empty-bank trial.
    this.attendance.see(p.s,p.c.p,n,credit,p.ref);
    if(credit)this.local=arrangements(this.attendance.samples);
    const trial=p.plan.trialInference;
    if(!trial)return;
    const feedback=this.occupation.observe(trial,n,credit);
    if(feedback.ok)this.count++;
    return feedback;
  }
}

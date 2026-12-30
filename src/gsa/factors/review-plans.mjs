// Question the priority of a proposal using only past transitions.
// A secondary surprise is not a failed commitment. A shorter route,
// departure from a familiar state or changed plan may explain a repeat.
import {opKey} from './effects.mjs';
import {planEvidence} from './plan-evidence.mjs';
export const flags='previousFailure secondary alone again unchanged returned repeated afterReturn spent familiar refused directed closer replan open wandering unsupported contradiction persistent stationary loop shrinking trapped unprepared'.split(' ');
export const planningState=(plan,c)=>({
  source:plan.relation,
  action:opKey(c),
  steps:plan.route?.length??0,
  seeking:!!plan.discovery||!plan.route?.length&&['response','responseTo','activation'].includes(plan.relation)
});
export class ReviewPlans{
  constructor(){this.reset()}
  reset(){
    this.gestures=new Map();
    this.previous=undefined;
    this.afterReturn=false;
    this.age=this.failures=this.wandering=this.stall=0;
  }
  restore(){
    this.afterReturn=true;
    this.previous=undefined;
    this.failures=this.wandering=this.stall=0;
  }
  check(frame,plan,c){
    const {source,action,steps,seeking}=planningState(plan,c);
    const old=this.previous,known=this.gestures.get(frame);
    const next=known?.get(action);
    const again=!!old&&old.source===source;
    const closer=!!again&&steps>0&&old.steps>steps;
    const unchanged=!!old?.unchanged;
    const repeated=!!next;
    const open=seeking;
    const previousFailure=!!old?.failed;
    const secondary=!!old?.secondary;
    const alone=secondary&&!!old.kept;
    const contradiction=again&&previousFailure&&!closer;
    const persistent=contradiction&&this.failures>=2;
    const refused=!!next?.unchanged;
    const stationary=again&&unchanged&&old.action===action&&!closer;
    const familiar=!!known;
    const loop=repeated&&!closer&&!this.afterReturn;
    const wandering=seeking&&this.wandering>=3;
    const trapped=loop&&(refused||next.failed||this.stall>=2);
    return {frame,source,action,steps,seeking,signals:{
      previousFailure,secondary,alone,again,unchanged,returned:familiar&&!unchanged,
      repeated,afterReturn:this.afterReturn,spent:this.stall>=2,familiar,refused,
      directed:steps>0,closer,replan:!!old&&!again,open,wandering,
      unsupported:!!old&&!old.kept&&!old.failed,contradiction,persistent,stationary,loop,
      shrinking:steps>0&&old?.steps>steps,trapped,unprepared:seeking&&!closer&&!this.afterReturn
    }};
  }
  record(trial,after,evidence){
    const {frame,action,source,steps,seeking,signals}=trial;
    const unchanged=frame===after;
    const {failed,kept,secondaryFailure:secondary}=evidence;
    this.failures=failed?(signals.again?this.failures:0)+1:0;
    this.wandering=seeking?this.wandering+1:0;
    this.stall=signals.closer?0:unchanged||this.gestures.has(after)?this.stall+1:0;
    if(!this.gestures.has(frame))this.gestures.set(frame,new Map());
    const record={source,steps,action,unchanged,failed,kept,secondary};
    this.gestures.get(frame).set(action,record);
    this.previous=record;
    this.age++;this.afterReturn=false;
  }
  observe(trial,after,plan,hypotheses,observed){
    const evidence=planEvidence(plan,hypotheses,observed);
    this.record(trial,after,evidence);
    return evidence;
  }
}

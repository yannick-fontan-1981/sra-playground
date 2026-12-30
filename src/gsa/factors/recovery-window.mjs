// A proposed experiment may be scored on every turn. Only open the
// authority to change it after recurring evidence of an impasse. Close
// it on a confirmed shorter route, a restoration or an episode change.
import {ReviewPlans} from './review-plans.mjs';
import {StalledCourse} from './stalled-course.mjs';
import {opKey} from './effects.mjs';

export const counts=()=>Object.fromEntries(
  'episodes decisions checked returned released either signaled openings allowed menus blocked changed executed interrupted progress restored credits afterChange'
    .split(' ').map(k=>[k,0]));

export class RecoveryWindow{
  constructor(totals,early=false){
    this.counts=totals;this.early=early;
    this.review=new ReviewPlans();
    this.monitor=new StalledCourse();
    this.boundary();
  }
  boundary(){
    this.monitor.reset();this.review.reset();
    this.used=this.active=this.alarmed=false;
    this.pending=undefined;
  }
  restore(){
    this.review.restore();this.active=false;this.pending=undefined;
    this.counts.restored++;
  }
  request(frame,plan,input,available){
    const trial=this.review.check(frame,plan,input),q=trial.signals;
    const claims=this.monitor.assess(q);
    const alarm=claims.released||this.early&&claims.openReturn;
    const intervene=(alarm||this.active)&&q.open&&!q.afterReturn&&!q.closer;
    const r=this.counts;
    r.decisions++;if(!this.review.age)r.episodes++;
    r.returned+=+claims.openReturn;r.released+=+claims.released;
    r.either+=+(claims.openReturn||claims.released);
    if(alarm&&!this.alarmed){this.alarmed=true;r.signaled++}
    if(alarm&&!this.active){this.active=true;r.openings++}
    if(intervene){
      r.allowed++;
      if(available?.length)r.menus++;else r.blocked++;
    }
    this.pending={trial,claims,alarm,intervene};
    return intervene;
  }
  propose(plan,input){
    const {trial,claims,intervene,alarm}=this.pending;
    const changed=opKey(input)!==trial.action;
    if(changed&&intervene){
      this.counts.changed++;
      this.pending.proposed=opKey(input);
    }
    if(!alarm&&!intervene)return;
    return {law:'reconsiderExploration',returned:claims.openReturn,released:claims.released,
      intervene,initial:trial.source,selected:plan.relation,changed};
  }
  observe(frame,plan,c,after,hypotheses,observed,credit){
    const {trial,claims,proposed}=this.pending;
    if(frame!==trial.frame)throw Error('Review observation mismatch');
    this.pending=undefined;
    this.monitor.accept(trial.signals,claims);
    const actual=this.review.check(frame,plan,c);
    const evidence=this.review.observe(actual,after,plan,hypotheses,observed);
    const r=this.counts;r.checked++;
    if(proposed){
      if(proposed===actual.action){this.used=true;r.executed++}
      else r.interrupted++;
    }
    if(credit){
      r.credits+=+this.alarmed;r.afterChange+=+this.used;
      this.boundary();
    }else if(this.active&&actual.signals.closer&&evidence.kept){
      this.active=false;r.progress++;
    }
  }
}

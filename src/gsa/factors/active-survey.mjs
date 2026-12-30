// Active study of a scoped forecast. The plan remains suspended until
// every public return has been checked. All attempts and returns cost
// real commands. A failed approach says nothing about the queried law.
import {key,scan} from './scene.mjs';
import {auditWider} from './other-witnesses.mjs';
import {SurveySource,catalogue,choice} from './study-source.mjs';

export const fields='monitored reversals eligible triggered prepared held changed contexts references laws informative departures consequences proposed deferred protected attempts moves blocked verified measurements challenged conditional claims retained returned undone abandoned finished credit';
export const studyCounts=()=>Object.fromEntries(fields.split(' ').map(t=>[t,0]));
const signature=b=>[b.o.frame_hash,b.o.levels_completed,b.o.state,b.o.available_action_refs.join(',')].join('/');
const ready=b=>b.o.state==='NOT_FINISHED';

export class ActiveSurvey{
  constructor(stats=studyCounts(),mode='record'){
    if(!['record','same','useful','explore'].includes(mode))throw Error('Unknown study');
    this.mode=mode;this.stats=stats;
    this.source=new SurveySource();this.boundary();
  }
  boundary(){
    this.source.clear();
    this.trial=this.active=this.report=undefined;
    this.lessons=[];this.invalid=false;
  }
  sample(input){
    const s=this.stats;
    s.monitored++;
    const changed=this.source.sample(input);
    if(!changed||this.active)return;
    s.reversals++;
    const {problem,poses,start,reserve}=changed;
    const answer=catalogue(problem,poses,start,reserve);
    if(!answer)return;
    s.eligible++;
    const {question:q,selected}=answer;
    this.report=q;
    s.prepared+=q.prepared;s.laws+=q.laws;s.contexts+=q.offers;
    s.references+=q.future;s.consequences+=q.related;s.informative+=q.possibilities;
    s.departures+=q.releases.length;
    if(!selected.length||q.status==='incomplete')return;
    s.triggered++;
    if(q.status==='ready')s.held++;else s.changed++;
    if(this.mode==='record'||this.mode==='same'&&q.status!=='ready'||this.mode==='useful'&&!q.related){
      s.deferred++;return;
    }
    this.active={...answer,tried:new Set(),failed:new Set(),stack:[]};
  }
  stop(){
    this.invalid=true;this.active=this.trial=undefined;this.stats.abandoned++;
  }
  propose(b){
    const v=this.active;
    if(!v)return;
    if(this.trial)throw Error('Unobserved measurement');
    const source=b.o.observation_ref,s=this.stats;
    const available=b.left-v.question.reserve;
    if(v.returning){
      if(!b.canUndo||!ready(b)||available<v.stack.length){this.stop();return}
      const expected=v.stack.at(-1);
      this.trial={source,expected};
      return {host:'undo',source,strategy:'reconsider',restoration:{
        reason:'compareConditionalEffects',expected:expected.split('/')[0],
        question:{open:v.stack.length,measured:v.measured,reserve:v.question.reserve}}};
    }
    if(!v.attempt){
      const next=choice(v,available);
      if(!next||!b.canUndo||!ready(b)){
        s.protected++;this.active=undefined;return;
      }
      v.attempt=next;v.tried.add(next.variant);v.last=v.root;
      s.proposed++;s.attempts++;
    }
    const {route,release,variant}=v.attempt;
    const step=route[v.stack.length],ref='ACTION'+step.action;
    if(!b.o.available_action_refs.includes(ref)||!ready(b)||!b.canUndo||
      available<2*route.length-v.stack.length){
      s.blocked++;
      if(!v.stack.length){this.active=undefined;return}
      v.returning=true;return this.propose(b);
    }
    const input=signature(b);
    v.stack.push(input);
    this.trial={source,input,step,completed:b.o.levels_completed,terminal:route.length===v.stack.length};
    const evidence={...v.question,variant,release,index:v.stack.length,length:route.length,
      goal:route.at(-1).position,expect:step.position,support:step.portion,
      predicts:step.votes.filter(Boolean).length,changes:v.conditions(step)};
    return {action:{action_ref:ref,data:{}},source,strategy:'factorized',prediction:true,
      modeling:{question:{relation:'testConditionalScope',investigation:evidence,terms:[],hypotheses:[]}}};
  }
  observe(b){
    const {trial:t,active:v,stats:s}=this;
    if(!v||!t||t.source===b.o.observation_ref)throw Error('Unpaired study input');
    this.trial=undefined;
    if(t.expected){
      s.returned++;
      if(signature(b)!==t.expected){this.stop();return {outcome:'refuted',returnFailed:true}}
      s.undone++;
      v.stack.pop();
      if(!v.stack.length){
        v.returning=false;
        v.attempt=undefined;
        if(v.measured){s.finished++;this.active=undefined}
      }
      return {outcome:'restored',remaining:v.stack.length};
    }
    s.moves++;
    if(b.o.levels_completed>t.completed){
      s.credit++;this.active=undefined;return {outcome:'credit'};
    }
    if(!ready(b)){this.stop();return {outcome:'refuted',interrupted:true}}
    const scene=scan(b.rows),actor=v.context.actor;
    const copy=scene.kinds.get(actor.kind)?.some(q=>key(q.p)!==key(t.step.position));
    const result=auditWider(v.context,t.step,v.last,b.rows);
    if(copy||!result.ok||result.response==null){
      s.blocked++;
      v.returning=true;v.failed.add(key(v.attempt.route.at(-1).position));
      return {outcome:'refuted',approach:true,reason:copy?'independent copy':result.reason,
        still:result.still,unchanged:t.input===signature(b)};
    }
    s.verified++;
    v.last=t.step;
    const accepted=t.step.votes.filter(x=>x===result.response).length;
    const fact={features:v.conditions(t.step),answer:result.response,compatible:accepted,
      alternatives:t.step.votes.length,disputed:!!t.step.split};
    this.lessons.push(fact);
    if(t.step.split){
      v.measured=true;
      s.measurements++;
      s.challenged+=t.step.votes.length-accepted;
      s.retained+=accepted;
      s.claims+=t.step.votes.length;
      if(v.attempt.release.length)s.conditional++;
    }
    if(t.terminal||v.measured)v.returning=true;
    return {outcome:accepted?'confirmed':'refuted',measured:fact};
  }
}

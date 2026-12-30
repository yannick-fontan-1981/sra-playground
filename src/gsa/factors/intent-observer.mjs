// A planner can state what this step is intended to establish. A separate
// observer can still issue independent geometric or statistical forecasts.
// None of the observers below determines which operations the actor sees.
import {opKey} from './effects.mjs';
import {planEvidence} from './plan-evidence.mjs';
import {CommitmentEffects,settlement} from './commitment-effects.mjs';
import {HistoryContrast} from './history-contrast.mjs';

export const intentFields=('prepared stated none unidentified judged held mixed refuted oldOpen oldMixed recovered '+
  'contrary silent challenged disputed limited offers eligible tried rejected solved changed paid '+
  'live proved forecast correct alarm recognized accurate measured').split(' ');
export const intentCounts=()=>Object.fromEntries(intentFields.map(k=>[k,0]));
const key=o=>JSON.stringify([o.frame_hash,o.state,o.available_action_refs]);
const truth=v=>v==='held'||v==='refuted';
export function promised(ask,facts){
  return (...args)=>{
    const start=facts.length;
    const id=ask(...args),f=facts.at(-1);
    if(facts.length!==start+1||!f||f.id!==id)throw Error('Unbound consequence');
    f.intended=true;
    return id;
  };
}

export function assessCommitments(plan,claims,observed){
  const old=settlement(plan,claims,observed);
  const given={...plan,declared:true};
  const state=settlement(given,claims,observed);
  const stated=claims.filter(t=>t.intended);
  const complete=stated.length>0&&claims.every((t,i)=>!(t.intended||t.credit)||observed[i].matched!=null);
  const evidence=planEvidence(given,claims,observed);
  return {old,state,complete,evidence};
}

export class IntentObserver{
  constructor(stats,settings={}){
    this.stats=stats;this.settings=settings;
    this.learner=new CommitmentEffects();
    this.memory=new HistoryContrast();
    this.boundary();
  }
  boundary(){
    this.memory.clear();this.restore();
  }
  restore(){
    this.learner.breakHistory();this.memory.restart();
    this.trial=this.rejected=this.question=undefined;
  }
  // One more observation is informative only if the same nominee would
  // otherwise be displaced after one silent, refuted intervention.
  clearChoice(){this.question=undefined}
  compare(id,proposal,peer,left,active){
    this.question=undefined;
    const r=this.rejected,m=this.stats;
    m.offers++;
    if(!r||!Number.isSafeInteger(left)||left<2||r.id!==id||r.input!==opKey(proposal.command)||
      opKey(peer.command)===r.input||r.tested||this.memory.over||this.memory.prior.length!==1)return false;
    const forecast=this.memory.forecast(r.state,proposal.command);
    if(forecast.prediction===false||forecast.status==='limited')return false;
    m.eligible++;
    this.question={prior:r.ref,input:r.input,opponent:opKey(peer.command),id:r.id,
      relation:proposal.relation,pledge:proposal.pledge??proposal.relation,
      predictions:{inert:false,prepared:true},cost:1,authorized:!!(active&&this.settings.use&&this.settings.retest)};
    return this.question.authorized;
  }
  begin(s,c,plan,claims,o,ref){
    const m=this.stats;
    m.prepared++;
    const stated=claims.flatMap(t=>t.intended?[t.id]:[]);
    m[stated.length?'stated':'none']++;
    const trial=this.question;this.question=undefined;
    const input=opKey(c);
    const retry=trial&&{...trial,selected:input,issued:trial.authorized&&input===trial.input&&trial.id===this.rejected?.id&&
      trial.relation===plan.relation&&trial.pledge===(plan.pledge??plan.relation)&&key(o)===this.rejected.state};
    const state=key(o);
    const forecast=this.memory.forecast(state,c);
    const study=this.learner.begin({...plan,declared:true},claims,s,c,ref);
    this.trial={input,ref,retry,study,state,forecast};
    return {stated,study,retry,history:forecast};
  }
  observe(c,plan,claims,observed,o,n,reading,credit){
    const trial=this.trial;
    this.trial=undefined;
    this.rejected=undefined;
    if(!trial||trial.input!==opKey(c)){
      this.restore();return {report:{status:'interrupted'}};
    }
    const given={...plan,declared:true},m=this.stats;
    const usable=!credit&&o.state==='NOT_FINISHED'&&n&&reading;
    const recognition=this.learner.end(given,claims,observed,n,usable?reading:undefined);
    const {old,state,complete,evidence}=assessCommitments(plan,claims,observed);
    const r=trial.retry;
    if(r?.issued){m.tried++;if(credit)m.solved++}
    if(!usable){
      this.memory.clear();return {report:{status:'boundary',credit}};
    }
    const now=key(o),changed=trial.state!==now;
    if(!changed)m.silent++;
    if(old==='unmeasured')m.oldOpen++;
    if(old==='mixed')m.oldMixed++;
    if(state==='unmeasured')m.unidentified++;
    else m[state]++;
    if(truth(state)){
      m.judged++;
      if(!truth(old))m.recovered++;
      if(truth(old)&&state!==old)m.contrary++;
      const success=state==='held';
      const predicted=trial.study.predicted?.value;
      if(typeof predicted==='boolean'){
        m.forecast++;m.correct+=+(predicted===success);
        m.alarm+=+(!predicted&&success);
      }
      const seen=recognition.recognized?.value;
      if(typeof seen==='boolean'){
        m.recognized++;m.accurate+=+(seen===success);
      }
    }
    const history=this.memory.observe(trial.state,c,now,trial.ref);
    if(history.status==='split')m.disputed++;
    if(history.status==='limited')m.limited++;
    if(trial.forecast.prediction!=null){
      m.live++;m.proved+=+(trial.forecast.prediction===changed);
    }
    if(r?.issued){
      m.measured++;m.changed+=+changed;m.paid+=+(state==='held');
      m.rejected+=+(!changed&&state==='refuted');
    }
    return {report:{status:state,previous:old,complete,changed,history:{status:history.status,support:history.support},recognized:recognition.recognized},
      authority:this.settings.use&&complete?evidence:undefined,
      incomplete:this.settings.use&&!complete&&claims.some(t=>t.intended),trial};
  }
  // Require an owned, measured failure in the same public state. Never
  // retain the learned permission after an unresolved or interrupted step.
  remember(id,judgement){
    const {trial,report}=judgement??{};
    if(!trial||!report?.complete||report.status!=='refuted'||report.changed)return;
    this.stats.challenged++;
    this.rejected={id,state:trial.state,ref:trial.ref,input:trial.input,tested:!!trial.retry?.issued};
  }
}

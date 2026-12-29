// A predicted repeat is a legitimate reason to compare two interventions.
// Prospective success is not identifiable from novelty alone.
import {calibrated} from './situated-effects.mjs';

export function arbitrate(fixed,trials,terminal){
  const inferred=trials.map(calibrated);
  const top=Math.max(...fixed);
  const leaders=fixed.map(x=>x===top);
  const allVisible=trials.every((t,i)=>!leaders[i]||t.q);
  const rank=(a,b)=>a.map((x,i)=>x===Math.max(...a)?b[i]:-Infinity);
  const local=rank(fixed,inferred);
  const votes=terminal.scores;
  const signal=rank(votes,inferred);
  const limit=top<.5;
  const refuted=inferred.some((v,i)=>leaders[i]&&v<0);
  const verified=trials.every((t,i)=>!leaders[i]||t.n>=2);
  const confirmed=inferred.some((v,i)=>leaders[i]&&v>0);
  return {fixed,local,terminal:votes,signal,
    complete:allVisible?local:fixed,
    weak:limit?local:fixed,
    affirmed:verified?local:fixed,
    disagreement:refuted&&confirmed?local:fixed,
    protected:terminal.opportunity?votes:limit||refuted?local:fixed,
    balanced:terminal.opportunity?votes:verified&&refuted?local:fixed,
    informed:terminal.opportunity?votes:allVisible?local:fixed};
}

import {opKey} from './effects.mjs';
import {features,nextContext,assess,quality} from './response-learning.mjs';
import {TerminalMemory} from './terminal-conditions.mjs';
import {selectTerminal} from './terminal-choice.mjs';
import {SituatedEffects} from './situated-effects.mjs';
const ordinary=p=>p&&!p.route&&['responseTo','response','activation'].includes(p.relation);
export const debateCounts=()=>Object.fromEntries(
  'considered alternatives opportunities local incomplete equal guarded suggested acted interrupted novel repeated credited failed'.split(' ').map(k=>[k,0]));

// The offline comparison can use every fork in a demonstration.
// Live play considers only ordinary untested alternatives of a similar
// value. Neither a verified sequence nor protected recovery is replaced.
export function chooseAmong(plans,initial,fixed,trials,terminal,stats){
  const score=arbitrate(fixed,trials,terminal);
  const top=Math.max(...fixed);
  if(fixed[0]<top){stats.guarded++;return}
  const complete=fixed.every((x,i)=>x!==top||!!trials[i]?.q);
  if(terminal.opportunity)stats.opportunities++;
  else if(!complete){stats.incomplete++;return}
  else stats.local++;
  let at=0,gain=0;
  for(let i=1;i<plans.length;i++){
    if(fixed[0]!==fixed[i])continue;
    stats.equal++;
    const price=initial.utility-plans[i].utility;
    if(price<0||!Number.isFinite(price)||price>.2)continue;
    const margin=score.informed[i]-score.informed[0]-price;
    if(terminal.opportunity){
      if(!terminal.changed||terminal.hints[i]<=terminal.hints[0])continue;
    }else if(!trials[i].n||!trials[0].n)continue;
    if(margin>gain&&margin>(terminal.opportunity?.08:.10)){
      at=i;gain=margin;
    }
  }
  if(at)return {at,gain,terminal:!!terminal.opportunity};
}

export class ProjectedChoice{
  constructor(prior){
    this.prior=prior;this.actions=new SituatedEffects();
    this.memory=new TerminalMemory();this.counts=debateCounts();this.boundary();
  }
  boundary(){
    this.actions.boundary();this.previous=undefined;this.pending=undefined;
  }
  propose(s,initial,options,left,tried,realize){
    this.actions.start(s);
    const m=this.counts;
    const choices=[initial],keys=new Set([opKey(realize(initial.command,initial))]);
    if(options&&ordinary(initial)&&left>=2){
      for(const p of options){
        const cost=initial.utility-p.utility;
        if(cost<0||cost>.2||!ordinary(p)||p.relation!==initial.relation||tried(p.command))continue;
        const key=opKey(realize(p.command,p));
        if(keys.has(key))continue;
        keys.add(key);choices.push(p);
        if(choices.length>=12)break;
      }
    }
    const args=choices.map(p=>features(s,realize(p.command,p),this.previous));
    const trials=args.map(t=>this.actions.predict(s,t.command));
    this.pending={arg:args[0],prediction:trials[0]};
    if(choices.length<2)return;
    m.considered++;m.alternatives+=choices.length-1;
    const fixed=args.map(q=>assess(this.prior,undefined,q).fixed);
    const terminal=selectTerminal(this.memory,args,this.prior);
    const choice=chooseAmong(choices,initial,fixed,trials,terminal,m);
    if(!choice)return;
    const {at,gain}=choice;
    this.pending={arg:args[at],prediction:trials[at],switched:true};
    m.suggested++;
    const proof={law:'projectedChoice',terminal:choice.terminal,gain,
      alternatives:choices.length,reading:trials[at].q?.path,
      expected:trials[at].mode,experiences:trials[at].n??0};
    return {choice:choices[at],proof};
  }
  observe(s,c,n,credit,failed){
    const p=this.pending,m=this.counts;this.pending=undefined;
    const match=p&&opKey(p.arg.command)===opKey(c);
    const witness=match?p.prediction:undefined;
    const arg=match?p.arg:features(s,c,this.previous);
    const qualitySeen=quality(this.actions.seen,n?.rows,credit,failed);
    this.actions.observe(s,n,c,credit,failed,witness);
    if(p?.switched){
      if(!match)m.interrupted++;
      else{
        m.acted++;
        m[credit?'credited':failed?'failed':qualitySeen?'novel':'repeated']++;
      }
    }
    this.memory.record(arg,credit);
    this.previous=n&&!credit&&!failed?nextContext(arg,qualitySeen>0,this.previous):undefined;
  }
}

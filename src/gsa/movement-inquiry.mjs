// Issue a directional experiment only on uncommitted exploration.
// The public movement witness and the question that motivates the trial
// remain distinct from one another and from the result to be explained.
import {observedCommandKey as key} from '../sic/observed-command-frontier.ts';
import {EffectInquiry} from './conditional-effect.mjs';
import {projectContexts,proposeExperiments,poseQuestions} from './alternative-probes.mjs';
import {priorLaws} from './intervention-relations.mjs';
import {grounding,attach} from './coherence-invention.mjs';
import {discriminate,valueOfProbe} from './attention.mjs';

const direction=id=>/^ACTION[1-4]$/.test(id);
const pick=ids=>['C11','C24'].find(c=>ids.includes(c));
const roots=(k,claim,sign)=>k.beliefs.byClaim.get(sign?claim:'against/'+claim)??[];
function witnesses(k,claim,sign){
  return roots(k,claim,sign).filter(t=>!t.premises.length&&t.source.kind==='displacement'&&
    !k.beliefs.suspended.has(t.id));
}

function movement(k,claim,before,ref,action){
  const measured=[];
  for(const match of [true,false]){
    for(const {id:proof,source:s}of witnesses(k,claim,match)){
      if(s.before===before&&s.ref===ref&&s.action===action)measured.push({proof,match});
    }
  }
  if(measured.length>1)throw Error('Ambiguous displacement');
  return measured[0]??null;
}

// Frequency control. The same visibility, commands, counterexample,
// coherence and action budget, with no geometric conditions or induced
// predicates available to the choice. Ties follow the positive majority
// convention used in the prequential experiments.
export function frequencyExperiments(observation,laws){
  const {at,left,source,previous,allowed,actor,chosen}=observation;
  const options=[];
  for(const command of new Set(allowed)){
    if(command===chosen||!direction(command))continue;
    const choices=laws.filter(t=>t.command===command&&left.has(t.track));
    const focused=choices.filter(t=>t.track===actor);
    const targets=focused.length?focused:choices;
    if(targets.length!==1)continue;
    const t=targets[0];
    if(!(t.at<at)||t.origin===source||!t.tally[0]||!t.tally[1]||t.last!==false||t.tally[0]<t.tally[1])continue;
    const questions=poseQuestions(source,t,previous);
    options.push({command,claim:t.claim,proof:t.proof,track:t.track,priorAt:t.at,
      vector:t.vector,focused:!!focused.length,previous:t.last,majority:true,history:t.tally.slice(),
      questions,confidence:t.tally[0]/(t.tally[0]+t.tally[1])});
  }
  return options.sort((a,b)=>b.confidence-a.confidence);
}

export class MovementInquiry{
  constructor(world,mode){
    if(!['observe','act','reverse','frequency'].includes(mode))throw Error('Unknown inquiry');
    this.world=world;
    this.mode=mode;
    this.at=0;
    this.boundary();
  }
  boundary(){
    if(this.pending)throw Error('Unreviewed motion inquiry');
    this.learners=[0,1,2,3].map(()=>new EffectInquiry());
    this.byReturn=new Map();
    this.observed=new Set();
    this.assumed=new Set();
    this.hypotheses=new Map();
    this.spent=new Set();
    this.offerMade=undefined;
  }
  current(){
    const suspended=this.world.knowledge.beliefs.suspended;
    // Withdraw the experimental authority while any of its measurements
    // is contested. A later restoration can reinstate the same versions.
    return ![...suspended].some(id=>this.assumed.has(id));
  }
  laws(command){
    const {knowledge:k,scope,left}=this.world;
    const list=[];
    for(const l of priorLaws(k,scope,command)){
      if(!left.has(l.track))continue;
      const root=k.beliefs.proofs.get(l.proof);
      const at=this.byReturn.get(root.source.ref);
      if(!at)continue;
      const latest=p=>this.byReturn.get(p?.source.ref)??0;
      const yes=witnesses(k,l.claim,true),no=witnesses(k,l.claim,false);
      list.push({...l,scope,at,origin:root.source.before,tally:[yes.length,no.length],
        last:latest(yes.at(-1))>latest(no.at(-1))});
    }
    return list;
  }

  offer(b,choice,run,log,free){
    if(this.pending||this.offerMade)throw Error('Unreviewed opportunity');
    if(!free||!['frontier','repeat'].includes(choice.p.rule)||!direction(choice.id)||
       b.left<3||this.spent.size>=3||!this.current())return;
    const frequency=this.mode==='frequency',turn=frequency?null:this.mode==='reverse'?2:0;
    if(!frequency&&!this.learners[turn].sequence)return;
    const {active:actor,left,observation:source}=this.world;
    if(b.o.observation_ref!==source)throw Error('Stale observation');
    const shape=b.o.frame_hash;
    const menu=new Map(b.inputs.filter(c=>direction(key(c))).map(c=>[key(c),c]));
    const allowed=[...menu.keys()].filter(c=>!this.observed.has(shape+'/'+c));
    const laws=allowed.flatMap(c=>this.laws(c));
    const situation={at:this.at+1,frame:b.rows,left,source,shape,
      previous:log.at(-1)?.effect??'opening',allowed,actor,chosen:choice.id};
    const options=frequency?frequencyExperiments(situation,laws):proposeExperiments(this.learners,situation,laws);
    for(const option of options){
      if(!frequency&&(option.predictions[turn]!==true||option.previous!==false))continue;
      const index=frequency?0:option.outcomes[turn].findIndex(t=>t.expected===true);
      const model=frequency?null:option.outcomes[turn][index],q=option.questions[index];
      const ticket=JSON.stringify([option.claim,model?.source??'frequency']);
      if(this.spent.has(ticket))continue;
      const id=option.command;
      if(!discriminate(run,id,'other','nominal')||!valueOfProbe(run,id,'other','nominal',b.left))continue;
      const selected=this.mode!=='observe';
      this.offerMade={original:choice.id,rule:choice.p.rule,source,selected,turn,index,ticket,option};
      if(!selected)return;
      this.spent.add(ticket);
      return {id,kind:'investigation',p:{command:menu.get(id),rule:'question-motion',
        cost:1,support:model?.source.length??option.history[0],program:'motion/'+q.schema.coherence,
        operations:['T01','T02','K04','L08']}};
    }
  }

  issue(view,b,trial){
    if(this.pending)throw Error('Unreviewed motion');
    const at=++this.at;
    const {knowledge:k,scope,graph,active,left}=this.world;
    const opportunity=this.offerMade;
    this.offerMade=undefined;
    const {command,source}=trial,shape=b.o.frame_hash;
    this.pending={source,command,shape};
    if(source!==b.o.observation_ref||source!==this.world.observation)throw Error('Motion on a stale frame');
    const result=opportunity?{opportunity}:{};
    if(opportunity&&(opportunity.source!==source||
        (opportunity.selected?opportunity.option.command:opportunity.original)!==command))
      throw Error('Unbound motion choice');
    const programs=view.investigation?.programs??[];
    let program;
    if(opportunity?.selected){
      const q=opportunity.option.questions[opportunity.index];
      const claim=k.expect({scope,relation:'predicts-indicator',subject:q.schema.path,object:q.schema.indicator,
        when:q.schema.when,alternative:q.alternative});
      program=[claim,q.schema.coherence,q.probe,q.forecast];
    }else{
      const id=pick(programs.map(t=>t[1]));
      if(id)program=programs.find(t=>t[1]===id);
    }
    if(!direction(command)||!program||!this.current())return opportunity?result:undefined;
    const options=this.laws(command),focus=options.filter(t=>t.track===active);
    const targets=focus.length?focus:options;
    if(targets.length!==1)return opportunity?result:undefined;
    const law=targets[0],g=grounding(k,program);
    if(k.beliefs.claims.get(g.claim).scope!==scope)throw Error('Foreign investigation');
    const facts=projectContexts(b.rows,left,law);
    const basis={at,frame:shape,claim:g.claim,coherence:g.schema.coherence,schema:g.schema,
      track:scope+'/'+law.track,law:[law.claim,law.at,law.proof]};
    const votes=this.learners.map((q,i)=>q.propose({...basis,facts:facts[i]}));
    if(opportunity?.selected&&(opportunity.option.claim!==law.claim||
      (opportunity.turn===null?law.tally[0]<law.tally[1]:votes[opportunity.turn].expected!==true)))throw Error('Prediction changed at commitment');
    const concepts=votes[0].source.map(v=>this.hypotheses.get(v));
    for(const id of concepts)attach(k,graph,id,g.claim);
    Object.assign(this.pending,{basis,law,votes,concepts});
    return {...result,basis,vector:law.vector,previous:law.last,counts:law.tally,facts,votes,concepts};
  }

  settle(event){
    const p=this.pending;
    if(!p||p.source!==event.before.o.observation_ref||p.command!==event.trial.command)
      throw Error('Unexpected motion response');
    this.pending=undefined;
    const ref=event.after.o.observation_ref;
    if(this.byReturn.has(ref))throw Error('Repeated return');
    this.byReturn.set(ref,this.at);
    this.observed.add(p.shape+'/'+p.command);
    if(!p.basis)return;
    const {knowledge:k,graph,scope}=this.world;
    const claim=p.law.claim;
    // A credit boundary, an occlusion or withdrawn evidence is not a failed prediction.
    const response=event.credit||!this.current()?null:movement(k,claim,p.source,ref,p.command);
    const revisions=this.learners.map(q=>q.record(response));
    const change=revisions[0],result={response,revisions};
    if(response){
      this.assumed.add(p.law.proof);
      this.assumed.add(response.proof);
      if(!p.votes[0].transfer&&typeof change.matched==='boolean'){
        result.verdicts=p.concepts.map(id=>k.justify(id,change.matched,
          {kind:'tested-motion-condition',before:p.source,ref,action:p.command,
            prediction:p.votes[0].expected,measurement:response.proof,question:p.basis.claim,
            requiresObservations:[...new Set([response.proof,p.law.proof,
              ...k.beliefs.claims.get(id).when.examples.flatMap(t=>[t.origin,t.proof])])]},
          [claim,'against/'+claim]));
      }
    }
    if(change.created){
      const t=change.created;
      const id=k.expect({scope,relation:'conditional-motion',subject:claim,object:t.rules,
        when:{coherence:t.coherence,examples:t.examples},alternative:'variable displacement or omitted condition'});
      this.hypotheses.set(t.id,id);
      attach(k,graph,id,claim);
      attach(k,graph,id,p.basis.claim);
      result.created=id;
    }
    if(change.retired)result.retired=this.hypotheses.get(change.retired);
    return result;
  }
}

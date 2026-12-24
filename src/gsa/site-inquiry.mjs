// Observe all decision makers, including peers. No plan, private skill
// state, expert prediction or future choice enters this learner.
import {expectationFor} from '../sic/expected-coherences.ts';
import {observedCommandKey} from '../sic/observed-command-frontier.ts';
import {attach,grounding} from './coherence-invention.mjs';
import {relationPath} from './relational-path.mjs';
import {atContact,signalAfter,sample,sameSites,inducePatterns,predictedSites,changesAgainst} from './site-patterns.mjs';

const includes=(points,p)=>points.some(([x,y])=>x===p[0]&&y===p[1]);
const valid=(k,id)=>k.beliefs.proofs.has(id)&&!k.beliefs.suspended.has(id);
const rival='stationary selection, incidental decoration or another precondition';
const shape=field=>field.size.split('/').map(v=>Number(v)/field.unit).join('/');
const supported=(k,t)=>t&&!t.retired&&t.training.every(id=>valid(k,id));
const latest=t=>t.at(-1);

export function signalPrograms(k,scope,source,command,root,positive,pair){
  if(!positive?.changed||!valid(k,positive.proof))return [];
  const p=k.beliefs.proofs.get(positive.proof);
  if(p.claim!==root||p.source.kind!=='signal-change'||p.source.ref!==positive.ref)
    throw Error('A prior signal change is required');
  const q=expectationFor('C11',source,['intervention','contact/'+root,positive.proof],
    ['changement','signal/'+root,positive.proof]);
  const questions=[q];
  if(pair){
    const [a,b]=pair;
    if(![a,b].every(t=>valid(k,t.proof)&&t.changed&&k.beliefs.proofs.get(t.proof).claim===root)||
      a.ref!==b.source||b.ref!==source||!includes(a.newSites,b.at))
      throw Error('Disconnected site sequence');
    questions.push(expectationFor('C05',source,['bout',a.proof,a.ref],['départ',b.proof,b.source]));
  }
  return questions.map(question=>{
    if(!question)throw Error('Ungrounded site question');
    const id=k.expect({scope,subject:relationPath(question,questions,command,'change'),
      relation:'predicts-indicator',object:question.forecasts[0][0],
      when:{probe:question.probe[0],root},alternative:rival});
    const program=[id,question.id,question.probe,question.forecasts[0]];
    grounding(k,program);
    return {program,evidence:question.evidence};
  });
}

export class SiteInquiry{
  constructor(knowledge,{transfer=true}={}){
    this.k=knowledge;
    this.transfer=transfer;
    this.archive=new Map();
    this.boundary();
  }
  boundary(){
    if(this.pending)throw Error('Unfinished contact');
    this.local=new Map();
    this.forward=undefined;
  }
  consider(s,programs,graph){
    const {k}=this;
    if(!s.examples.length||!programs.length||s.tried===s.examples.length)return;
    s.tried=s.examples.length;
    const training=s.examples.map(t=>t.proof);
    if(!training.every(id=>valid(k,id)))return;
    const rules=inducePatterns(s.examples.flatMap(t=>t.rows));
    if(!rules.length)return;
    const question=programs[0].program[0];
    const id=k.expect({subject:s.root,scope:s.scope,relation:'projects-signal',object:rules,
      when:{coherence:'C11',question,training,unit:'site spacing'},alternative:rival});
    s.current={id,rules,training,source:s,certificates:new Set(),seen:new Set(s.examples.map(t=>t.frame))};
    attach(k,graph,id,s.root);
    return {id,training,rules,question};
  }
  issue(b,trial,scope,graph){
    if(this.pending||trial.source!==b.o.observation_ref||trial.command!==observedCommandKey(trial.action))
      throw Error('Unbound signal contact');
    const prior=this.forward;
    this.forward=undefined;
    const f=atContact(b.rows,trial.action);
    if(!f)return;
    const {source,command}=trial,{k}=this;
    const key=JSON.stringify([scope,f.size,f.ink,f.unit]);
    if(!this.local.has(key)){
      const root=k.expect({scope,subject:'surface/'+this.local.size,relation:'redistributes',
        object:'repeated public signal',when:{size:f.size,spacing:f.unit},alternative:rival});
      this.local.set(key,{root,scope,events:[],examples:[],archiveKey:shape(f)});
    }
    const s=this.local.get(key);
    const previous=latest(s.events),first=s.events.at(-2);
    const consecutive=first?.changed&&previous.changed&&first.ref===previous.source&&
      previous.ref===source&&includes(first.newSites,previous.at)&&includes(previous.newSites,f.at)&&
      [first,previous].every(t=>valid(k,t.proof));
    const imported=this.transfer&&!s.events.length?this.archive.get(s.archiveKey):undefined;
    const cross=!!(supported(k,imported)&&imported.source.scope!==scope&&
      [...imported.certificates].some(p=>valid(k,p)&&k.beliefs.explain(imported.id).proofs.some(t=>t.proof===p&&t.valid)));
    const basis=cross?imported.source:s;
    const positive=basis.events.findLast(t=>t.changed&&valid(k,t.proof));
    const questions=signalPrograms(k,scope,source,command,basis.root,positive,consecutive?[first,previous]:null);
    const created=!s.current&&this.consider(s,questions,graph);
    const candidate=cross?imported:s.current;
    const proposal={at:f.at,root:s.root,spacing:f.unit,sites:f.positions.length,marks:f.marks,
      questions,...(created?{created}:{})};
    if(supported(k,candidate)&&questions.length){
      const expected=predictedSites(f,candidate.rules);
      const plan={concept:candidate.id,origin:basis.root,transfer:cross,
        fresh:!candidate.seen.has(b.o.frame_hash),witness:positive.proof};
      for(const {program}of questions)attach(k,graph,candidate.id,program[0]);
      if(expected){
        plan.expected=expected;
        if(questions.some(q=>q.program[1]==='C05')){
          plan.then=expected.flatMap(at=>{
            const next=predictedSites(f,candidate.rules,at);
            return next?[{at,expected:next}]:[];
          });
        }
      }
      proposal.plan=plan;
    }
    if(prior&&prior.ref===source&&prior.root===s.root){
      const continuation=prior.then.find(t=>includes([t.at],f.at));
      if(continuation)proposal.continuation={from:prior.from,concept:prior.concept,
        first:prior.first,expected:continuation.expected};
    }
    this.pending={s,f,source,candidate,proposal,command,frame:b.o.frame_hash};
    return proposal;
  }

  settle(event){
    const p=this.pending;
    if(!p)return;
    this.pending=undefined;
    if(event.trial.source!==p.source||event.trial.command!==p.command||event.before.o.frame_hash!==p.frame)
      throw Error('Wrong contact return');
    const {f,s,proposal:issued,frame,candidate,source,command}=p;
    const {plan,continuation}=issued;
    if(event.credit)return {status:'credit'};
    const {k}=this;
    const ref=event.after.o.observation_ref;
    const actual=signalAfter(event.after.rows,f);
    const m=sample(f,actual);
    const result={status:m?'measured':'layout-changed',actual:actual.marks};
    if(plan?.expected)result.exact=sameSites(plan.expected,actual.marks);
    if(continuation)result.pair=continuation.first&&sameSites(continuation.expected,actual.marks);
    if(!m)return result;
    const newSites=actual.marks.filter(t=>!includes(f.marks,t));
    const proof=k.justify(s.root,m.changed,{kind:'signal-change',before:source,ref,action:command,
      author:event.trial.author,at:f.at,newSites,removed:f.marks.filter(t=>!includes(actual.marks,t))});
    result.proof=proof;
    const reading={source,ref,frame,proof,changed:m.changed,newSites,at:f.at};
    s.events.push(reading);
    s.examples.push({proof,frame,rows:m.rows});
    if(plan?.expected&&supported(k,candidate)){
      const id=plan.transfer?k.expect({scope:s.scope,subject:plan.concept,relation:'also-projects',
        object:s.root,when:{question:issued.questions[0].program[0]},alternative:'different surface law'}):plan.concept;
      const verdict=k.justify(id,result.exact,{kind:'signal-projection',before:source,ref,
        action:command,author:event.trial.author,requiresObservations:[...new Set([...candidate.training,plan.witness,proof])],
        novel:plan.fresh,transfer:plan.transfer},[plan.origin]);
      result.verdict={id,proof:verdict};
      if(!plan.transfer){
        candidate.seen.add(frame);
        if(result.exact&&plan.fresh){
          candidate.certificates.add(verdict);
          if(candidate.certificates.size>=2)this.archive.set(s.archiveKey,candidate);
        }
      }
      if(plan.then?.length)this.forward={from:source,ref,concept:plan.concept,root:s.root,
        first:result.exact,then:plan.then};
    }
    if(continuation){
      const id=k.expect({scope:s.scope,subject:continuation.concept,relation:'composes',
        object:s.root,when:{coherence:'C05',from:continuation.from},alternative:'the first click reshaped the field'});
      const first=s.events.at(-2);
      if(!first||first.ref!==source)throw Error('Missing first contact');
      const receipt=k.justify(id,result.pair,{kind:'signal-chain',before:source,ref,
        author:event.trial.author,action:command,requiresObservations:[first.proof,proof]});
      result.sequence={id,proof:receipt};
    }
    // A failure in a different setting must not retire the source law.
    if(s.current&&changesAgainst(s.current.rules,m.rows)){
      result.retired=s.current.id;
      s.current.retired=true;
      s.current=undefined;
    }
    return result;
  }
}

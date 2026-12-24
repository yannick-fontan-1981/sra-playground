// Seek a public experiment when a conditional law and another plausible
// explanation imply different outcomes. A preview cannot teach a rule.
import { expectationFor } from '../sic/expected-coherences.ts';
import { Knowledge } from './knowledge.mjs';
import { grounding } from './coherence-invention.mjs';
import { intervention } from './intervention-relations.mjs';
import { relationPath } from './relational-path.mjs';
import { scenes } from './world-families.mjs';

const alternatives=Object.values(scenes);
export function poseQuestions(source,law,previous){
  const {command,track,proof,origin,scope}=law;
  if(!source||!proof||!scope||!origin||!track||!law.claim||!/^ACTION[1-4]$/.test(command))
    throw Error('Unwitnessed experiment');
  const repeated=expectationFor('C11',source,['intervention',command,proof],['changement',track,proof]);
  const compared=expectationFor('C24',source,['origine',proof,origin],['utilisation',command,proof]);
  // Both queries use the same movement witness and the same control.
  // A co-probe is context, not an independent repeat of the evidence.
  const jobs=[repeated,compared];
  const k=new Knowledge();
  return jobs.map(q=>{
    if(!q||q.probe[1]!==command||q.source!==source)throw Error('Unbound control');
    const path=relationPath(q,jobs,command,previous);
    const id=k.expect({scope,subject:path,relation:'predicts-indicator',object:q.forecasts[0][0],
      when:{probe:q.probe[0]},alternative:alternatives.find(s=>s.links.includes(q.id))?.rival});
    const question=grounding(k,[id,q.id,q.probe,q.forecasts[0]]);
    return {schema:question.schema,claim:'probe/'+law.claim+'/'+source+'/'+id,scope,alternative:question.alternative,
      evidence:q.evidence,probe:q.probe,forecast:q.forecasts[0]};
  });
}

// Rotating the scene while keeping the prediction fixed is equivalent
// to applying the inverse turn to the vector in the original scene.
export function projectContexts(frame,left,law){
  let vector=law.vector;
  return [0,1,2,3].map(()=>{
    const probe=intervention({}, {frame,left,command:law.command,laws:[{...law,vector}]});
    if(probe.links.length!==1)throw Error('No visible movement projection');
    vector=[vector[1],-vector[0]];
    return probe.features;
  });
}

export function consensus(votes){
  const set=new Set(votes.map(t=>t.expected).filter(v=>v!==undefined));
  return set.size===1?[...set][0]:null;
}

export function discrimination(votes,history){
  const rulings=votes.filter(v=>v!==null);
  if(!rulings.length)return null;
  const divided=new Set(rulings).size>1;
  // The history of the same law is a single competing model. Do not
  // count its last observation and majority as two votes for one side.
  const jury=[...rulings,history];
  const p=jury.filter(Boolean).length/jury.length;
  const entropy=p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
  return {divided,entropy,support:rulings.length};
}

export function proposeExperiments(learners,observation,laws){
  const {at,frame,left,source,shape,previous,allowed,actor,chosen}=observation;
  const options=[];
  for(const command of new Set(allowed)){
    if(command===chosen||!/^ACTION[1-4]$/.test(command))continue;
    const possible=laws.filter(t=>t.command===command&&left.has(t.track));
    const focus=possible.filter(t=>t.track===actor);
    const targets=focus.length?focus:possible;
    if(targets.length!==1)continue;
    const law=targets[0];
    if(!law.tally?.[0]||!(law.at<at)||law.origin===source||typeof law.last!=='boolean')
      throw Error('A probe must rely on a prior movement');
    const questions=poseQuestions(source,law,previous);
    const facts=projectContexts(frame,left,law);
    const outcomes=learners.map((learner,j)=>questions.map(q=>learner.preview({
      at,frame:shape,claim:q.claim,coherence:q.schema.coherence,schema:q.schema,
      track:law.scope+'/'+law.track,law:[law.claim,law.at,law.proof],facts:facts[j],
    })));
    const predictions=outcomes.map(consensus);
    const interest=discrimination(predictions,law.last);
    if(!interest)continue;
    options.push({command,track:law.track,claim:law.claim,proof:law.proof,priorAt:law.at,
      vector:law.vector,focused:!!focus.length,previous:law.last,
      majority:law.tally[0]>=law.tally[1],history:law.tally.slice(),questions,facts,outcomes,predictions,interest});
  }
  return options.sort((a,b)=>Number(b.interest.divided)-Number(a.interest.divided)||
    b.interest.entropy-a.interest.entropy||b.interest.support-a.interest.support);
}

import {createHash} from 'node:crypto';
import {measuredObservation} from '../src/sic/measured-observation.ts';

// Project only the supplementary clause from archived public frames. A
// stored sentence, or any later step, must never supply an observation.
export function measuredStep(row,entry){
  const {summary:s,receipt:r,decision,publicBefore,publicAfter}=row;
  if(!s?.reasoning || !s.choice || !r || !publicBefore?.frame || !publicAfter?.frame)return s;
  const {observation, ...original}=s.reasoning;
  const step=observation?{...s,reasoning:original}:s;
  if(s.reasoning.evidenceRef!==r.nativeCheck?.observationRef || s.command!==r.command
    || s.action!==r.sequence || s.choice.capturedAt.observationRef!==row.decisionRef
    || JSON.stringify(s.choice)!==JSON.stringify(decision?.resolutionEvidence?.choice))return step;
  const clause=measuredObservation(r,decision,!!s.completed,{
    entry,before:publicBefore.frame,after:publicAfter.frame,frames:publicAfter.frames});
  return clause?{...step,reasoning:{...original,observation:clause}}:step;
}

// Keep a verified level entry only for an unbroken stream, starting with
// the first command of the session or a public level transition.
export function measurementStream(){
  let previous;
  return row=>{
    const {sessionId,sequence,level,publicBefore,receipt:r}=row;
    const follows=previous && previous.sessionId===sessionId && previous.sequence+1===sequence
      && previous.toLevel===level;
    const start=(sequence===1 && level===1) || (follows && previous.level!==level);
    const entry=follows && !start ? previous.entry : undefined;
    const frame=publicBefore?.frame;
    const bound=start && frame && r?.sessionId===sessionId && row.decisionRef?.startsWith(sessionId+':epoch:'+level+':')
      && row.decisionRef.endsWith(':frame:'+createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16));
    previous={sessionId,sequence,level,toLevel:r?.toLevel,entry:bound?frame:entry};
    return measuredStep(row,r?.sessionId===sessionId ? entry : undefined);
  };
}

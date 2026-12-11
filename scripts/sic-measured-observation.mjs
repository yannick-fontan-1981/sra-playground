import {measuredObservation} from '../src/sic/measured-observation.ts';

// Project only the supplementary clause from archived public frames. A
// stored sentence, or any later step, must never supply an observation.
export function measuredStep(row){
  const {summary:s,receipt:r,decision,publicBefore,publicAfter}=row;
  if(!s?.reasoning || !s.choice || !r || !publicBefore?.frame || !publicAfter?.frame)return s;
  const {observation, ...original}=s.reasoning;
  const step=observation?{...s,reasoning:original}:s;
  if(s.reasoning.evidenceRef!==r.nativeCheck?.observationRef || s.command!==r.command
    || s.action!==r.sequence || s.choice.capturedAt.observationRef!==row.decisionRef
    || JSON.stringify(s.choice)!==JSON.stringify(decision?.resolutionEvidence?.choice))return step;
  const clause=measuredObservation(r,decision,!!s.completed,{
    before:publicBefore.frame,after:publicAfter.frame,frames:publicAfter.frames});
  return clause?{...step,reasoning:{...original,observation:clause}}:step;
}

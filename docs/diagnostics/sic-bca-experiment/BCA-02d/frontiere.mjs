// Cost sensitivity, not an input channel from the fixture.
// Horizon counts additional gestures through the bank, excluding submission.
// Assumptions: a new read needs a separate exit as in the witnessed visit,
// and trying the opening itself cannot submit. No world-specific parameters.
import {decide,idea} from './acces.mjs';

export function compare(p,horizon=Infinity,remove=null) {
  const wait=idea('hold',null,'uncertain');
  const stop=idea('hold',null,'budget');
  const baseline=decide(p,remove);
  if(p.phase!=='board') return {choice:baseline};
  const doors=p.candidates.filter(c=>c.changed && remove!=='change' && !(c.resume && remove==='visit'));
  const door=doors.length===1?doors[0]:null;
  const open=door?idea('open',door.control,'open'):null;
  const probe=p.contrast?.proposal && remove!=='split'?
    idea('probe',p.contrast.proposal,'probe'):null;
  const visit=baseline.kind==='read'?baseline:null;
  const served=p.cues.length===1 && p.facts.some(f=>f.source===p.cues[0]);
  const testedExit=p.options.some(c=>c.activation?.visit);
  const choices=[{action:wait,throughBank:null,spent:0}];
  if(open) choices.push({action:open,throughBank:1,spent:1});
  if(visit) choices.push({action:visit,throughBank:3,spent:1});
  if(probe) choices.push({action:probe,throughBank:3,spent:1});
  const affordable=horizon>=3 || remove==='budget';
  // Prioritise preserving a response under a request switch. When only a
  // direct attempt can still fit, report that gamble explicitly. Never
  // promote a conditional match to an unconditional submission.
  let choice=baseline,trade='as_observed';
  if(horizon<1) { choice=stop; trade='no_attempt'; }
  else if(visit && !affordable) {
    choice=served && open?open:stop;
    trade=choice===open?'accept_possible_loss':'no_supported_shortcut';
  } else if(probe && open && served && !visit && !p.missing.length && testedExit) {
    choice=affordable?probe:open;
    trade=affordable?'test_before_closure':'accept_unchecked_stability';
  }
  return {choice,trade,choices};
}

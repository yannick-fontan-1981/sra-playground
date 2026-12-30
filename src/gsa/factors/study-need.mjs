// Existing testable interventions make another independent action
// search optional. Count only commands that can actually be proposed.
// A score, an observation or a disabled recommendation is insufficient.
export function coveredByTest(plans,menu,left){
  if(left<1)return false;
  for(const p of plans){
    const trial=p.trialInference;
    if(!trial||!p.command||!menu.includes(p.command.d)||!Number.isFinite(p.utility))continue;
    if(trial.terminal)return true;
    if(p.study&&typeof p.study.effect==='function'&&trial.proof)return true;
  }
  return false;
}

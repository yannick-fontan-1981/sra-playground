// Offline preparation only. Compare exclusion of every claim after any miss
// against a scoped update. Neither policy is assumed to be the production one.
// Values are local verdicts, NOT a model of an episode or its future reward.
export function proposeRule(episodes) {
  const opportunities=[], safeguards=[];
  for(const [i,verdicts] of episodes.entries()) {
    const kept=[], blocked=[];
    for(const [j,state] of verdicts.entries()) {
      if(state==='confirmed') kept.push(j);
      else blocked.push(j);
    }
    if(!kept.length && verdicts.includes('suspended')) safeguards.push(i);
    if(kept.length && blocked.length && verdicts.includes('contradicted'))
      opportunities.push({i,kept,blocked});
  }
  if(!opportunities.length)return null;
  return {version:1,enabled:false,scope:'within one observed transition',
    hypothesis:'preserve individually witnessed effects when a sibling prediction fails',
    rival:'discard the entire result after any mismatch',
    refusal:'suspend every dependent claim on loss of a shared binding',
    test:'withdraw the sole surviving witness, then restore it and compare the next proposal',
    opportunities,safeguards};
}

// Reverting the last experiment and restarting the episode are separate
// candidates. Prior observations stay with the learner. The host must
// still verify the actual returned image before any continuation is used.
export function recoverable(b,initial,previous,{measure=()=>1,accept=()=>true}={}){
  const alternatives=[];
  for(const [host,enabled,before] of [['undo',b.canUndo,previous],['reset',b.canReset,initial]]){
    if(!enabled||!before?.hash||before.hash===b.o.frame_hash||!accept(before,host))continue;
    const remaining=measure(before,host);
    if(!Number.isFinite(remaining)||remaining<0||remaining+1>b.left)continue;
    alternatives.push({host,before,remaining});
  }
  return alternatives.sort((a,b)=>a.remaining-b.remaining);
}

export class RevisableStudy{
  #reason;
  constructor(reason){this.#reason=reason}
  recovery(b,initial,previous){
    if(!this.resume||!previous||b.o.frame_hash===previous.hash)return;
    const candidate=recoverable(b,initial,previous)[0];
    if(candidate)return {host:candidate.host,before:candidate.before,rationale:this.#reason};
  }
  restored(){this.paused=true}
}

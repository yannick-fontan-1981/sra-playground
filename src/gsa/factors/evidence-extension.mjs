// A refinement is compared on the SAME observations as its incumbent.
// Missing predictions do not count as refutations. Keep every supported
// prediction, explain at least one more, and add no contradiction.
// An alternative which only explains more cases by being less precise
// must clear the separate compatibility check at the point of use.
export function extendsEvidence(witnesses,incumbent,candidate,evaluate,compatible){
  const proof={retained:0,gained:0,lost:0,newErrors:0,conflicts:0,preserved:0,undetermined:0};
  for(const w of witnesses){
    const a=evaluate(incumbent,w),b=evaluate(candidate,w);
    if(a===true){
      if(b===true)proof.retained++;
      else proof.lost++;
    }else if(b===true)proof.gained++;
    if(b===false&&a!==false)proof.newErrors++;
    if(a==null&&b==null)proof.undetermined++;
  }
  for(const answer of compatible(incumbent,candidate)){
    if(answer===true)proof.preserved++;
    else proof.conflicts++;
  }
  proof.allowed=!!(proof.gained&&!proof.lost&&!proof.conflicts&&!proof.newErrors&&
    proof.retained&&proof.preserved);
  return proof;
}

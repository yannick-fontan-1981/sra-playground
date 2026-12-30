// Compare assumptions on the part of a program that was rewritten.
// For each transition the producer names only the still possible causes
// read by that transition. If they all predict its reported successor,
// induction certifies the whole trace for any admissible local choices.
export const reviewLimit=512;
export const reviewStats=()=>({considered:0,checks:0,peak:0,cut:0,sensitive:0,added:0,
  removed:0,closed:0,unresolved:0,declined:0,retained:0});

export function assumptions({path,initial,identify,rivals},next,counts=reviewStats(),limit=reviewLimit){
  if(!Number.isInteger(limit)||limit<0||limit>reviewLimit)throw RangeError('Invalid review bound');
  if(!rivals||!next?.length)return;
  counts.considered++;
  const at=(steps,i)=>i===0?initial:steps[i-1].edge.state;
  const same=(a,b)=>identify(a)===identify(b);
  let start=0,left=path.length,right=next.length;
  while(start<Math.min(left,right)&&path[start].command===next[start].command&&
    same(at(path,start+1),at(next,start+1)))start++;
  // Only a suffix with the same inputs *and states* has the same
  // assumptions. Identical input words alone do not make a join.
  while(left>start&&right>start&&path[left-1].command===next[right-1].command&&
    same(at(path,left),at(next,right))&&same(at(path,left-1),at(next,right-1))){
    left--;right--;
  }
  let checks=0,cut=false;
  const inspect=(steps,end)=>{
    const disputes=new Map();
    for(let i=start;i<end;i++){
      const {command,edge}=steps[i],s=at(steps,i);
      for(const {key,predict} of rivals(s,command)){
        if(checks>=limit){cut=true;return disputes}
        checks++;
        const z=predict();
        if(z!=null&&same(z,edge.state))continue;
        if(!disputes.has(key))disputes.set(key,{key,offset:i,command,blocked:z==null});
      }
    }
    return disputes;
  };
  const changed=inspect(next,right);
  const original=!cut&&changed.size?inspect(path,left):new Map();
  const extra=[...changed.values()].filter(t=>!original.has(t.key));
  const saved=[...original.values()].filter(t=>!changed.has(t.key));
  counts.checks+=checks;counts.peak=Math.max(counts.peak,checks);
  if(cut)counts.cut++;
  else{
    if(changed.size)counts.sensitive++;
    else counts.closed++;
    counts.added+=extra.length;counts.removed+=saved.length;
  }
  // A risk that was already present is not evidence of robustness.
  const status=cut?'open':!changed.size?'unanimous':extra.length?'additional':'shared';
  return {status,start,left,right,checks,...!cut&&{introduced:extra,shared:[...changed.values()]
      .filter(t=>original.has(t.key)),...changed.size&&{avoided:saved}}};
}
export function admitEdit(review,strict=false){
  if(!review)return false;
  return review.status==='unanimous'||!strict&&review.status==='shared';
}

// Keep every viable explanation. The least revised one can propose a
// test or a path before its competitors have been distinguished. Cost
// refers to edits of the parent, not to past frequency of a response.
import {applies} from './cohorts.mjs';
import {responseAt,assess} from './condition-branches.mjs';

export function editCost(child){
  const {delta,bindings:b}=child;
  // Prefer a stable input-output relation over a change to the clock
  // when the history offers no independent evidence of a delay.
  return Object.keys(delta).length+Number(b.delay>0)+Number(b.event!=='state')+
    Number(typeof b.op==='object');
}
const rank=row=>[row.absent,editCost(row.child)];
function order(x,y){
  const [a,b]=rank(x),[c,d]=rank(y);
  return a-c||b-d;
}
export function shortlist(review){
  if(review.truncated||!review.accepted.length)return [];
  const best=review.accepted.reduce((x,y)=>order(x,y)<=0?x:y);
  return review.accepted.filter(x=>!order(x,best)).map(t=>t.child);
}
export function prediction(space,children,history){
  if(!children.length)return;
  const r=children.map(t=>responseAt(t,space.k,history));
  if(r[0]!=null&&r.every(x=>x===r[0]))return r[0];
}
// Applying the opposite sign to both ends of a change preserves the
// forecast. Anchor the polarity on the actual, still visible, result.
export function compatibleMeaning(k,children){
  let first;
  for(const child of children){
    const b=child.bindings;
    if(b.event!=='state'||b.delay)return;
    if(first){
      if(b.subject!==first.subject)return;
      for(let n=1;n<=k;n++)if((applies(b.op,n,k)!==applies(b.op,0,k))!==
        (applies(first.op,n,k)!==applies(first.op,0,k)))return;
    }else first=b;
  }
  return first;
}
export function preference(space,rows){
  const review=assess(space,rows),preferred=shortlist(review);
  const binding=compatibleMeaning(space.k,preferred);
  return {review,preferred,binding};
}

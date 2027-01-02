// Learn a local unit of depletion. Compare spans from a stationary end,
// irrespective of orientation, absolute coordinates, palette or multiplicity.
// Replenishment and carrier identity are separately defeasible conjectures.
import {readSeries} from './discrete-stock.mjs';

function contrast(before,after,g){
  if(!g.spend('inspected',before.all.length+after.all.length))return;
  const candidates=[];
  for(const a of before.all){
    if(!a.rectangular||a.a===a.b)continue;
    const axis=Number(a.a<a.b),side=1-axis;
    for(const b of after.all){
      if(!g.spend('comparisons'))return;
      if(!b.rectangular||b.color!==a.color||
        b.bbox[side]!==a.bbox[side]||b.bbox[side+2]!==a.bbox[side+2])continue;
      const diff=[0,2].map(i=>b.bbox[axis+i]-a.bbox[axis+i]);
      if(diff.filter(n=>n===0).length!==1||diff[0]<0||diff[1]>0)continue;
      const step=diff[0]-diff[1],size=a.bbox[axis+2]+1-a.bbox[axis];
      if(size%step||size<=step)continue;
      const sign=diff[0]?-1:1;
      candidates.push({axis,side,sign,step,color:a.color,anchor:a.bbox[axis+(sign<0?2:0)],
        start:a.bbox[side],end:a.bbox[side+2],last:size/step-1,hits:1});
    }
  }
  if(candidates.length===1)return candidates[0];
}
function amount(s,bar,g){
  const {axis,sign,anchor,start,end,color,step}=bar;
  const max=sign<0?anchor+1:(axis?s.h:s.w)-anchor;
  let length=0;
  for(let i=0;i<max;i++){
    if(!g.spend('inspected',end-start+1))return;
    const z=anchor+sign*i;
    let ink=0;
    for(let u=start;u<=end;u++)if((axis?s.rows[z][u]:s.rows[u][z])===color)ink++;
    if(!ink)break;
    if(ink!==end-start+1)return;
    length++;
  }
  if(length%step===0)return length/step;
}
export function monitor(x,before,after,entry,g){
  if(!x.bar){
    x.bar=contrast(before,after,g);
    return;
  }
  const b=x.bar;
  const n=b.segmented?readSeries(after,b,g):amount(after,b,g);
  if(b.segmented&&!entry&&n===b.last)return {prior:b.last,n,status:'unchanged'};
  if(n==null||n<=b.last&&n!==Math.max(0,b.last-1)){
    delete x.bar;return {status:'withdraw'};
  }
  const prior=b.last;
  b.last=n;
  if(n<prior)b.hits++;
  if(n>prior&&b.hits<2){delete x.bar;return {status:'ambiguous'}}
  if(b.hits<2)return;
  if(n<=prior)return {prior,n,status:'observed'};
  // A growth that follows a move can transfer to a similar unused site.
  // Use the signature from BEFORE entry, never the pixels of the actor.
  if(entry?.distinct){
    const known=x.stock.get(entry.token);
    const value={capacity:n,grace:prior===0};
    if(known&&(!known.capacity||known.capacity!==n))value.capacity=null;
    x.stock.set(entry.token,value);
    x.spent.add(entry.index);
    b.grace=!!(b.grace||value.grace);
  }
  return {prior,n,status:'restored',linked:!!entry?.distinct};
}

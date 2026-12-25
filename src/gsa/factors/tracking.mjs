// Two ways of recognising a translated object on a new substrate.
// The large fragment and the fragment most characteristic of the
// carrier may disagree. A neutral lesson keeps the larger one.
import {specificity} from './marks.mjs';
import {checkTree,predict} from './induction.mjs';
export const identityFeatures=['moreConcentrated'];
export const checkIdentity=t=>checkTree(t,identityFeatures);
export const reliability=(model,preferred)=>predict(model,+preferred,null,identityFeatures);

export function alternatives(z){
  const list=z.labels.map(k=>z.a.fragments.find(t=>t.tag===k))
    .filter(t=>z.m.signs.get(t.tag).length===1)
    .sort((a,b)=>b.n-a.n);
  if(!list.length)return;
  const first=list[0];
  const weight=t=>specificity(t.n,z.ink.get(t.tone));
  let second=first;
  for(const t of list)if(weight(t)>weight(second))second=t;
  return {first,second};
}
export function address(z,lesson){
  const parts=alternatives(z);
  if(!parts)return;
  const {first,second}=parts;
  if(!lesson||first===second)return {tag:first.tag};
  const scores=[reliability(lesson,false),reliability(lesson,true)];
  const keep=scores[1]>scores[0]?second:first;
  const candidates=[first,second].map(t=>({tag:t.tag,size:t.n,total:z.ink.get(t.tone)}));
  return {tag:keep.tag,comparison:{candidates,scores}};
}

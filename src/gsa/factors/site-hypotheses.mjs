// An inherited action argument is a role. The mark that realises it
// in a new frame need not have a known outline. Preserve tied marks
// until a measurement or another independent constraint selects one.
import {annotate,cues,rate} from './facets.mjs';

export const drawingCues=new Set(['tip','four','framed','enveloped','corners','middle','regular']);
// Withhold a question by backing off to the last applicable node.
// Neither branch gets the answer to the withheld question.
export function visibleRate(tree,t,omit,proof=[]){
  if(!omit?.size)return rate(tree,t,proof);
  while(tree?.test&&!omit.has(tree.test)){
    const j=cues.indexOf(tree.test);
    if(j<0)throw Error('Unknown cue');
    const yes=!!(t.mask&(1<<j));
    proof.push((yes?'':'!')+tree.test);
    tree=yes?tree.then:tree.else;
  }
  return tree?.belief??.5;
}
export function rankSites(grid,roles,{omit,includeFlat=false}={}){
  const candidates=[];
  for(const item of annotate(grid).cells){
    if(!includeFlat&&item.flat)continue;
    const record={item};
    for(const k of ['actor','finish']){
      const reasons=[];
      const value=visibleRate(roles?.[k],item,omit,reasons);
      record[k]={value,reasons};
    }
    candidates.push(record);
  }
  return candidates;
}
export function leaders(items,role,other=undefined){
  const candidates=other?items.filter(t=>t.item!==other):items;
  const best=Math.max(-Infinity,...candidates.map(t=>t[role].value));
  const top=candidates.filter(t=>t[role].value===best);
  const second=Math.max(-Infinity,...candidates.filter(t=>t[role].value<best).map(t=>t[role].value));
  return {top,value:best,margin:top.length===1?best-Math.max(0,second):0};
}
export function associateSites(candidates){
  // Maximise the product under a distinctness constraint. Only the
  // best location(s) for the second role other than the first matter.
  // Keep the factorisation when an entire population is interchangeable.
  const f=leaders(candidates,'finish');
  let score=-Infinity,groups=[],size=0;
  for(const a of candidates){
    const next=f.top.length===1&&f.top[0]===a?leaders(candidates,'finish',a.item):f;
    const count=next.top.length-Number(next===f&&a.finish.value===f.value);
    if(!count)continue;
    const value=next.value*a.actor.value;
    if(value>score){groups=[];score=value;size=0}
    if(value===score){groups.push({actor:a,others:next.top,count});size+=count}
  }
  const unique=size===1?groups[0]:undefined;
  const match=unique&&{actor:unique.actor,finish:unique.others.find(t=>t!==unique.actor)};
  return {groups,size,score,match};
}

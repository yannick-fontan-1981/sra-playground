// Retrospective question: if a known sequence is edited, which of its
// obligations might survive? No outcome of the proposed path is observable.
// Positions, colours, action numbers and examples never enter the prior.
import {encoded as key} from './collections.mjs';
import {encode,induce,predict,checkTree} from './induction.mjs';
import {editWitness} from './changes.mjs';
import {move,unit} from './scene.mjs';

const point=Array.isArray;
const match=(a,b)=>a!==undefined&&key(a)===key(b);
const signature=list=>list.map(key).sort().join(';');
const opposite=(a,b)=>move(a)&&move(b)&&unit[a].every((x,i)=>x===-unit[b][i]);
const direction=a=>Number.isInteger(a)&&move(a);
const control=a=>a==='undo'||a==='reset';
const singleWord=list=>list.length>1&&list.every(a=>match(a,list[0]));
const overlaps=(a,b)=>a&&b&&[...a].some(i=>b.has(i));

// Measurements of past public observations within the known path. In
// particular the level transition, even when available, is never included.
export function historyEffects(scenes=[]){
  const changes=[];
  for(let i=1;i<scenes.length;i++){
    const a=scenes[i-1],b=scenes[i];
    const delta=a&&b&&editWitness(a,b);
    if(!delta){changes.push(null);continue}
    const pixels=new Set(),rim=Math.min(a.w,a.h)/16;
    for(const [x,y]of delta.indices){
      if(Math.min(x,y,a.w-1-x,a.h-1-y)>=rim)pixels.add(y*a.w+x);
    }
    changes.push({pixels,changed:delta.indices.length>0,novel:delta.novel});
  }
  return changes;
}

// An edit is relative to the original plan. Calls to the host and ordinary
// inputs (including the seventh button) have different meanings.
export function editFacts(plan,edits,effects=[]){
  const removed=[],added=[],indices=[];
  let neighbor=false,crosses=false,ends=false;
  for(const [start,n,...v]of edits){
    const at=start-1;
    if(!Number.isInteger(at)||at<0||!Number.isInteger(n)||n<0||at+n>plan.length)
      throw Error('Edit outside the plan');
    const out=plan.slice(at,at+n);
    removed.push(...out);added.push(...v);
    for(let i=at;i<at+n;i++)indices.push(i);
    neighbor||=match(out[0],plan[at-1])||match(out.at(-1),plan[at+n]);
    crosses||=opposite(plan[at-1],out[0])||opposite(out.at(-1),plan[at+n]);
    ends||=at+n===plan.length;
  }
  const inputs=removed.concat(added),before=removed.length,after=added.length;
  if(inputs.length===0)throw Error('No intervention');
  const joint=before===after&&signature(removed)===signature(added);
  const directional=inputs.every(direction);
  const displacement=actions=>actions.reduce(([x,y],d)=>[x+unit[d][0],y+unit[d][1]],[0,0]);
  const nearby=before===after&&inputs.every(point)&&removed.every(([x,y],i)=>
    Math.max(Math.abs(x-added[i][0]),Math.abs(y-added[i][1]))<=1);
  const observed=indices.map(i=>effects[i]).filter(Boolean);
  const touches=observed.filter(t=>t.pixels.size);
  const full=before>0&&observed.length===before;
  const footprint=new Set();
  let conflict=false,adjacent=false;
  for(const i of indices){
    const pixels=effects[i]?.pixels;
    if(!pixels?.size)continue;
    if(overlaps(pixels,footprint))conflict=true;
    if(overlaps(pixels,effects[i-1]?.pixels)||overlaps(pixels,effects[i+1]?.pixels))adjacent=true;
    for(const j of pixels)footprint.add(j);
  }
  return {
    removal:!after,insertion:!before,shorter:after<before,longer:after>before,
    redistributed:edits.length>1,block:Math.max(before,after)>1,
    initial:edits[0][0]===1,terminal:ends,
    usesPoint:inputs.some(point),directions:directional,usesTrigger:inputs.includes(5),
    recovery:inputs.some(control),undo:inputs.includes('undo'),
    permutation:joint,sameNet:directional&&match(displacement(removed),displacement(added)),
    closeAddress:nearby,adjacentRepeat:neighbor,opposesNeighbor:crosses,
    removedRepeat:singleWord(removed),addedRepeat:singleWord(added),
    reuses:before>0&&after>0&&added.some(a=>removed.some(b=>match(a,b))),
    observed:full,silent:full&&observed.every(t=>!t.changed),
    onlyEdge:full&&!touches.length,partlySilent:observed.some(t=>!t.changed),
    overlap:conflict,independent:full&&touches.length>1&&!conflict,
    interacts:adjacent,appearance:observed.some(t=>t.novel),
    smallChange:full&&footprint.size>0&&footprint.size<=before
  };
}

export const revisionTerms=Object.freeze(Object.keys(editFacts([1],[[1,1]])));
if(revisionTerms.length>30)throw Error('Too many revision predicates');
export const editMask=(plan,edits,effects)=>encode(editFacts(plan,edits,effects),revisionTerms);
export const restrictedTerms={
  volume:['removal','insertion','shorter','longer','block','initial','terminal','redistributed'],
  commands:revisionTerms.slice(0,revisionTerms.indexOf('observed')),
  all:revisionTerms,
};
export function retainTerms(mask,terms){
  return mask&encode(Object.fromEntries(terms.map(k=>[k,true])),revisionTerms);
}

// One basket per independent donor family. A large donor cannot supply
// enough evidence on its own, even if it contains thousands of decisions.
export function learnRevisions(baskets,terms=revisionTerms){
  return learnMasks(baskets,revisionTerms,terms);
}
export function learnMasks(baskets,vocabulary,terms=vocabulary){
  if(vocabulary.length>30)throw Error('Too many conditions');
  const used=encode(Object.fromEntries(terms.map(k=>[k,true])),vocabulary);
  const training=baskets.filter(b=>b.length).map(list=>list.map(({mask,credit})=>{
    if(!Number.isSafeInteger(mask)||mask<0||mask>=(1<<vocabulary.length)||typeof credit!=='boolean')
      throw Error('Invalid revision evidence');
    const weight=1/list.length;
    return {mask:mask&used,pos:credit?weight:0,neg:credit?0:weight};
  }));
  return checkTree(induce(training,{sources:3,depth:5,vocabulary}),vocabulary);
}
export function anticipateRevision(model,mask){
  const proof=[];
  const chance=predict(model,mask,proof,revisionTerms);
  return {chance,proof};
}

// Matched questions about a completed plan. Each candidate has an unchanged
// cost, position class and edit kind relative to its partner. Select by model
// disagreement alone. An optional filter rejects exercises already performed.
export function contrastingPlans(model,plan,effects=[],eligible=()=>true){
  const groups=new Map(),seen=new Set([key(plan)]);
  function candidate(kind,i,n,...v){
    const path=plan.toSpliced(i,n,...v);
    const id=key(path);
    if(seen.has(id)||path.length>plan.length&&key(path.slice(0,plan.length))===key(plan))return;
    seen.add(id);
    if(!eligible(path))return;
    const edits=[[i+1,n,...v]];
    const mask=editMask(plan,edits,effects);
    const stratum=kind+'/'+retainTerms(mask,restrictedTerms.volume);
    const {chance,proof}=anticipateRevision(model,mask);
    const group=groups.get(stratum)??[];
    group.push({kind,edits,mask,chance,proof,predict:chance>=.5});
    groups.set(stratum,group);
  }
  // Prefer shortening the plan to shuffling or changing its controls on ties.
  for(const n of [1,2])for(let i=0;i+n<=plan.length;i++)candidate('omit'+n,i,n);
  for(let i=1;i<plan.length;i++)candidate('commute',i-1,2,plan[i],plan[i-1]);
  for(let i=3;i<plan.length;i++)
    candidate('swapPairs',i-3,4,plan[i-1],plan[i],plan[i-3],plan[i-2]);
  for(const [i,a]of plan.entries()){
    // Reuse a neighbouring argument of the same type. No move from an
    // absent action family is invented. A pointer may also move by a pixel.
    const nearby=[plan[i-1],plan[i+1],plan[i-2],plan[i+2]].filter(t=>
      point(a)?point(t):direction(a)&&direction(t));
    for(const t of nearby)candidate('replace',i,1,t);
    if(point(a))for(const [dx,dy]of unit.slice(1)){
      const p=[a[0]+dx,a[1]+dy];
      if(p.every(x=>x>=0&&x<64))candidate('replace',i,1,p);
    }
  }
  // Very short paths can offer only one deletion in each position class.
  // In that case compare two different preparations at the same boundary.
  if(![...groups.values()].some(g=>g.length>=2)){
    const known=[...new Map(plan.map(a=>[key(a),a])).values()];
    for(const [i]of plan.entries())for(const a of known){
      candidate('prepare',i,0,a);
      for(const b of known)candidate('preparePair',i,0,a,b);
    }
  }
  let best,spread=-1;
  for(const group of groups.values()){
    if(group.length<2)continue;
    // Stable tie order independent of the host, future observations and names.
    group.sort((a,b)=>b.chance-a.chance);
    const a=group[0],b=group.at(-1);
    if(a.chance-b.chance>spread){
      best=[a,b];spread=a.chance-b.chance;
    }
  }
  return best;
}

// Retrospective omission on plans already witnessed. Compare only
// contiguous interior cuts of equal cost. Cancellation and restart belong
// to the host protocol and are never synthesized as a substitute.
export function compareOmissions(model,plan,effects=[]){
  let pair,margin=-1;
  for(const n of [1,2]){
    const trials=[];
    for(let i=1;i+n<plan.length;i++){
      if(plan.slice(i,i+n).some(control))continue;
      // A deletion may slide through equivalent repeated inputs. Anchor it
      // at the first input that would actually diverge from the witness.
      if(match(plan[i],plan[i+n]))continue;
      const edits=[[i+1,n]],facts=editFacts(plan,edits,effects);
      const mask=encode(facts,revisionTerms);
      // Independent local comparator. Does the omitted segment have
      // observable effects? Prefer no change, then edge-only activity.
      const local=facts.silent?3:facts.onlyEdge?2:facts.partlySilent?1:0;
      trials.push({edits,mask,local,...anticipateRevision(model,mask)});
    }
    if(trials.length<2)continue;
    trials.sort((a,b)=>b.chance-a.chance);
    const a=trials[0],b=trials.at(-1),gap=a.chance-b.chance;
    if(gap>margin){pair=[a,b];margin=gap}
  }
  return pair;
}

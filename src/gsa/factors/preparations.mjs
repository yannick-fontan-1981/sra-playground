// Compare earlier effective interventions after a known refusal.
// All predicates use the past or the scene at issue. There is no
// placeholder for a future observation in the rule vocabulary.
import {opKey} from './effects.mjs';
import {compensations,reversedPart} from './restoration.mjs';
import {encode,predict,checkTree} from './induction.mjs';
import {move,unit,taxicab} from './scene.mjs';
export const premises=['sameMode','migration','address','opposite','turn','close',
  'sameLine','recent','lastBefore','followed','follows','repeated','series','common',
  'sole','few','coincident','similar','overlap','partial','cancels','many',
  'large','consumed','available','unchanged','renewable','renewed','isolated','shared'];
export const outcomes=['enabled','netEffect','equivalent'];
export function validateRemedies(t){
  if(!t||Object.keys(t).length!==outcomes.length||premises.length>30)throw Error('Invalid restoration lessons');
  for(const k of outcomes)checkTree(t[k],premises);
  return t;
}
function remaining(previous,scene){
  let old=0,next=0;
  for(const [i,[x,y]] of previous.changes){
    const t=scene.rows[Math.floor(i/previous.w)]?.[i%previous.w];
    old+=+(x===t);next+=+(y===t);
  }
  return {before:old/previous.changes.size,after:next/previous.changes.size};
}
function compareChanges(a,b){
  let overlap=0,equal=0;
  for(const [k,[x,y]] of a.changes){
    const u=b.changes.get(k);
    if(u)overlap++;
    if(u&&u[0]===x&&u[1]===y)equal++;
  }
  return {overlap,equal};
}
export function remedies(history,command,scene,trees){
  const target=opKey(command),map=new Map();
  for(const [i,h] of history.entries()){
    const k=opKey(h.command);
    if(!map.has(k))map.set(k,[]);
    map.get(k).push(i);
  }
  const current=map.get(target);
  if(!current)return [];
  const previous=current.at(-1),b=history[previous];
  const latest=history.findLast(t=>opKey(t.command)!==target);
  const results=[],offers=compensations(history,command);
  const before=remaining(b,scene);
  for(const [key,seen] of map){
    if(key===target)continue;
    const last=seen.at(-1),h=history[last],c=h.command;
    const offer=offers.find(t=>opKey(t.command)===key);
    const r=remaining(h,scene);
    const {overlap,equal}=compareChanges(h,b);
    const count=reversedPart(h,b);
    const mobility=move(c.d)&&move(command.d);
    const point=c.p&&command.p;
    const repeated=seen.length>1;
    const mask=encode({
      sameMode:c.d===command.d||mobility,migration:move(c.d),address:!!c.p,
      opposite:mobility&&unit[c.d].every((v,i)=>v===-unit[command.d][i]),
      turn:mobility&&unit[c.d][0]*unit[command.d][0]+unit[c.d][1]*unit[command.d][1]===0,
      close:point&&taxicab(c.p,command.p)*4<=Math.min(scene.w,scene.h),
      sameLine:point&&c.p.some((v,i)=>v===command.p[i]),
      recent:h===latest,lastBefore:last+1===previous,
      followed:seen.some(i=>current.includes(i+1)),follows:seen.some(i=>current.includes(i-1)),
      repeated,series:seen.some(i=>seen.includes(i-1)),common:seen.length>=current.length,
      sole:map.size===2,few:map.size<=4,
      coincident:equal>0,similar:equal*2>=b.changes.size,overlap:overlap>0,
      partial:!!offer,cancels:count===b.changes.size,many:offer?.ratio>=.25,
      large:h.changes.size>=b.changes.size,consumed:before.after>before.before,
      available:r.before>r.after,unchanged:r.after===1,renewable:r.before>0,renewed:r.before===1,
      isolated:[...h.tones].some(v=>!b.tones.has(v)),shared:[...h.tones].some(v=>b.tones.has(v))},premises);
    const scores={};
    if(trees)for(const k of outcomes)scores[k]=predict(trees[k],mask,undefined,premises);
    results.push({command:c,ref:h.ref,recency:last,partial:offer,mask,scores});
  }
  return results;
}

// A camera hypothesis is testable outside the putative actor. Compare
// the unchanged and the translated background on the same visible cells.
// A uniform wall alone is not evidence of a translated reference frame.
import {at,unit,key} from './scene.mjs';
export function background(m,next,offset,ignore=[]){
  const omit=new Set(ignore.map(key));
  const same=new Set(),different=new Set(),common=new Set();
  let shift=0,still=0,tied=0;
  for(const t of m.cells){
    const a=next.at(t.p),b=next.at(at(t.p,offset));
    if(!a||!b||omit.has(key(t.p))||omit.has(key(b.p)))continue;
    const fixed=t.code===a.code,moved=t.code===b.code;
    if(moved&&!fixed){shift++;different.add(t.code)}
    else if(!moved&&fixed){still++;same.add(t.code)}
    else if(moved){tied++;common.add(t.code)}
  }
  return {shift,still,tied,marks:different.size,staticMarks:same.size,
    consistent:shift>=3&&shift>2*still&&different.size>1};
}
export function interpretation(m,actor,next,after,d){
  if(!after||!actor)return {kind:'absent'};
  const expected=at(actor.p,unit[d]);
  const delta=after.p.map((v,i)=>v-expected[i]);
  if(delta.every(v=>v===0))return {kind:'step',delta};
  const stable=key(after.p)===key(actor.p);
  const trial=background(m,next,delta,[actor.p,after.p]);
  let changes=0,external=0;
  for(const t of m.cells){
    if(t.code===next.at(t.p)?.code)continue;
    changes++;
    if(t!==actor&&key(t.p)!==key(expected)&&key(t.p)!==key(after.p))external++;
  }
  return {kind:trial.consistent?'scroll':stable?!changes?'unchanged':external?'remote':'local':
    external?'displaced':'jump',delta,external,changes,trial};
}

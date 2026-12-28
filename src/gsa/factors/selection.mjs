// A change of focus is a transaction on the marks, not on the resources.
// Presenting the same marks under different controls is ambiguous.
import {encoded,sameEncoding,sameSequence} from './collections.mjs';

export const focusedView=(core,marks)=>({core,marks:Array.from(new Set(Array.from(marks,encoded))).sort()});
export function replacement(before,current,options,previous,preferred){
  if(!before?.marks.length||current==null)return;
  const views=options.filter(t=>t.control!=null&&t.marks?.length)
    .map(t=>({control:t.control,view:focusedView(before.core,t.marks)}));
  if(!views.some(t=>sameEncoding(t.control,current)&&sameEncoding(before,t.view)))return;
  const others=views.filter(t=>!sameEncoding(t.control,current)).map(t=>{
    const distinct=!sameEncoding(before,t.view);
    const unique=views.filter(u=>sameEncoding(t.view,u.view)).length===1;
    return {...t,distinct,unique};
  });
  const target=preferred!=null?others.find(t=>sameEncoding(t.control,preferred)):
    others.find(t=>t.unique)??others.find(t=>t.distinct)??others[0];
  if(!target)return;
  const {control,view,distinct,unique}=target;
  const clear=focusedView(before.core,[]);
  const restored=unique&&distinct&&sameEncoding(previous,view);
  return {before,current,control,distinct,unique,tests:[
    {method:'direct',actions:[{select:control}],expected:[view]},
    {method:'release',actions:[{select:current},{select:control}],expected:[clear,view]},
    {method:'undo',actions:restored?[{undo:true}]:[{undo:true},{select:control}],
      expected:restored?[previous]:[previous??null,view],
      unsafe:!previous||!sameEncoding(previous.core,before.core)||sameEncoding(before,previous)}
  ]};
}
export function checkReplacement(plan,method,observed){
  const trial=plan.tests.find(t=>t.method===method);
  if(!trial)throw Error('Unknown selection experiment');
  let seen=0;
  for(const [i,want] of trial.expected.entries()){
    const got=observed[i];
    if(!want||!got)return {status:'unknown',seen};
    seen++;
    if(!sameEncoding(got.core,plan.before.core))return {status:'interaction',seen};
    if(!sameSequence(want.marks,got.marks))
      return {status:sameEncoding(got,plan.before)?'unchanged':'contradiction',seen};
  }
  if(trial.unsafe)return {status:'unsafe',seen};
  if(!plan.unique||!plan.distinct)return {status:'ambiguous',seen};
  return {status:'confirmed',seen,cost:trial.actions.length};
}
export function compareReplacements(plan,observations){
  const results=plan.tests.map(t=>({method:t.method,...checkReplacement(plan,t.method,observations[t.method]??[])}));
  const shortest=results.filter(t=>t.status==='confirmed').sort((a,b)=>a.cost-b.cost);
  return {results,preferred:shortest[0]?.method??null};
}

export function recipients(options,actions,mode='exclusive'){
  const selected=new Set(),readings=[];
  for(const id of actions){
    if(!options.has(id))return;
    if(mode==='toggle'&&selected.has(id))selected.delete(id);
    else{
      if(mode==='exclusive')selected.clear();
      selected.add(id);
    }
    const visible=new Map();
    for(const owner of selected)for(const k of options.get(owner)){
      if(!visible.has(k))visible.set(k,[]);
      visible.get(k).push(owner);
    }
    readings.push({selected:[...selected],visible});
  }
  return readings;
}
export function compatibleSelections(options,actions,offers){
  return ['exclusive','cumulative','toggle'].filter(mode=>{
    const q=recipients(options,actions,mode);
    return q&&offers.every((v,i)=>v==null||q[i]?.visible.size===v.size&&[...v].every(t=>q[i].visible.has(t)));
  });
}

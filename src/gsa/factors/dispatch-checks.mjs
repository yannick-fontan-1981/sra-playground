import {advance} from './prefixes.mjs';

// A repeated symbol can be consumed once or propagate across the newly
// exposed positions. Either reading is a forecast until a display changes.
export function recipients(words,at,letter){
  const active=[],exposed=[];
  for(const [i,w]of words.entries()){
    if(at[i]>=w.length||w[at[i]]!==letter)continue;
    active.push(i);
    let q=at[i]+1;
    while(q<w.length&&w[q]===letter)exposed.push([i,q++]);
  }
  return {active,exposed};
}
export function propagation(words,at,letter,interrupt,observation){
  const {active,exposed}=recipients(words,at,letter);
  const once=advance(words,at,letter,interrupt),immediate=once.slice();
  for(const [i]of exposed)immediate[i]++;
  const agrees=x=>observation?.length===x.length&&x.every((v,i)=>v===observation[i]);
  return {active,exposed,once,immediate,...observation&&{
    compatible:['once','immediate'].filter(k=>agrees(k==='once'?once:immediate))}};
}
export function credits(words,at){
  const secured=[],partial=[];
  for(const [i,q]of at.entries()){
    if(q===words[i].length)secured.push(i);
    else if(q)partial.push(i);
  }
  return {secured,partial};
}
export function interruptions(words,at,letter){
  const quiet=advance(words,at,Symbol('unaddressed'),true);
  const success=advance(words,at,letter,true),keep=advance(words,at,letter,false);
  const before=credits(words,at),after=credits(words,success);
  const closes=after.secured.filter(i=>!before.secured.includes(i));
  return {quiet,success,keep,closes,onClosure:closes.length?success:keep,
    preserved:before.secured.filter(i=>after.secured.includes(i)),
    interrupted:before.partial.filter(i=>success[i]===0&&quiet[i]>0)};
}
export function overlap(words,at,path,interrupt){
  let state=at,finish,peak=0;
  const steps=[];
  for(const [i,letter]of path.entries()){
    const next=advance(words,state,letter,interrupt);
    const gains=next.filter((v,j)=>v>state[j]).length;
    if(gains>peak)peak=gains;
    steps.push({gains,lost:next.filter((v,j)=>v<state[j]).length});
    state=next;
    if(state.every((v,j)=>v===words[j].length)){finish=i+1;break}
  }
  return {state,finish,peak,steps};
}
export function compareRoutes(words,at,path,interrupt){
  const joint=overlap(words,at,path,interrupt);
  const simple=words.flatMap((word,i)=>Array.from(word).slice(at[i]));
  const independent=overlap(words,at,simple,interrupt);
  const pivot=joint.steps.findIndex(t=>t.gains===joint.peak&&t.gains>1);
  const omit=pivot<0?undefined:overlap(words,at,path.filter((_,i)=>i!==pivot),interrupt);
  return {joint:joint.finish,peak:joint.peak,separate:simple.length,finish:independent.finish,
    pivot,missing:omit?.state,saved:joint.finish==null?undefined:simple.length-joint.finish};
}

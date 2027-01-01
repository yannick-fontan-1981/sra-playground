// Development fixtures with public prefixes only. The chosen trial is
// recorded before revealing whether the unknown rule will accept it.
import {board,experiment,convoy,bearer} from './premise-challenges.mjs';

const block=(x,y=x)=>[[x,8,4,1,3],[y,9,4,3,7]];
function mark(x,signal,changed){
  const hue=changed?6:9;
  const places=signal==='wide'?[[17,5,2,12,hue]]:
    signal==='remote'?[[17,9,2,2,9],[4,19,2,2,hue]]:
    [[17,9,2,2,signal==='none'?9:hue]];
  return board([...block(x),...places]);
}
export function trial(signal,lifted,options={}){
  const screen=(x,changed=false)=>mark(x,signal,changed);
  const h=experiment(screen(4),screen(8),{d:4},[4,8],{validity:true,...options});
  h.play([4],()=>screen(12));
  const stop=screen(12,true);
  h.play([4],()=>stop);
  const choice=h.play([4],()=>lifted?board(block(16)):stop);
  const attempted=!!choice;
  const success=!!choice?.revision?.renewal?.passed||choice?.status==='confirmed';
  const before=structuredClone(h.trail);
  const repeat=attempted&&!success&&!!h.play([4],()=>stop);
  return {signal,lifted,attempted,success,repeat,trace:before};
}
export function redraw(change,options={}){
  const frame=(x,prefix)=>board([...block(x),[21,9,2,2,9],
    ...change==='in-place'&&prefix?[[14,9,4,3,7],[14,12,1,1,7]]:[]]);
  const h=experiment(frame(2,true),frame(8,true),{d:4},[2,8],{validity:true,...options});
  const next=change==='partial'?[[14,9,3,3,7],[14,12,1,1,7]]:
    [[14,9,4,3,7],[14,12,1,1,7]];
  const image=board([[14,8,4,1,3],...next,[21,9,2,2,9]]);
  const outcome=h.play([4],()=>image);
  return {change,report:outcome?.revision?.assembly,status:outcome?.status,trail:h.trail};
}
export const settings={
  model:{},strict:{strictBoundary:true},patch:{noMargin:true},anywhere:{worldwide:true},
  stubborn:{insistent:true},direct:{localClosure:true},single:{shortReview:true},
  flat:{flatReview:true},reverse:{reverseReview:true},passive:{cutReview:true}};
export function evaluate(){
  const rows={};
  for(const [key,opts]of Object.entries(settings)){
    const edges=[];
    for(const signal of ['local','wide','remote','none'])
      for(const lifted of [true,false])edges.push(trial(signal,lifted,opts));
    const frames=['joined','partial','in-place'].map(s=>redraw(s,opts));
    const v={...opts,validity:true};
    const motions=[true,false].map(f=>convoy(f,v));
    const substitutions=[true,false].flatMap(f=>[true,false].map(r=>bearer(f,r,v)));
    rows[key]={edges,frames,motions,substitutions};
  }
  return rows;
}

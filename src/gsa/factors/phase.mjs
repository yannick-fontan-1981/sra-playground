// When several cuts avoid splitting compact objects, a repeated wall,
// a surrounding surface or a series of centres can separate the hypotheses.
// Score an origin only by its relation to the other origins of this axis.
import {encode,checkTree,predict} from './induction.mjs';
export const phaseCues=['surrounds','outline','extent','wide','runs','unbroken','transitions','central','pairs','spans'];
export const checkPhase=tree=>checkTree(tree,phaseCues);
export const phaseScore=(tree,mask,proof)=>predict(tree,mask,proof,phaseCues);

const contours=new WeakMap();
function edges(s,k){
  let pair=contours.get(s);
  if(!pair){pair=[];contours.set(s,pair)}
  if(pair[k])return pair[k];
  const cuts=Array.from({length:k?s.h:s.w},()=>[]);
  const span=k?s.w:s.h;
  for(let i=1;i<cuts.length;i++){
    let streak=0;
    for(let j=0;j<span;j++){
      const changes=k?s.rows[i-1][j]!==s.rows[i][j]:s.rows[j][i-1]!==s.rows[j][i];
      if(changes)streak++;
      else if(streak){cuts[i].push(streak);streak=0}
    }
    if(streak)cuts[i].push(streak);
  }
  return pair[k]=cuts;
}
export function phaseSignals(s,k,d){
  const facts=Array.from({length:d},()=>Object.fromEntries(phaseCues.map(t=>[t,0])));
  // Only the observed contours contribute. No boundary is inferred
  // where the display happens to finish.
  for(const [i,list]of edges(s,k).entries()){
    const a=facts[i%d];
    for(const width of list){
      a.transitions+=width;
      if(width>=d)a.runs+=width;
      if(width>=d*2)a.unbroken+=width;
    }
  }
  const size=k?s.h:s.w;
  for(const t of s.all){
    const left=t.bbox[k],right=t.bbox[k+2]+1,len=right-left;
    if(!left||right===size)continue;
    const start=facts[left%d],end=facts[right%d];
    if(len>d){
      start.outline++;end.outline++;
      if(start===end){
        start.extent++;
        start.wide+=len;
        if(t.bbox[3-k]-t.bbox[1-k]+1>d)start.surrounds++;
      }
    }
    if(t.scale<=d){
      const centre=left+right-1;
      const mid=(centre-d+1+2*d)%(2*d);
      if(mid%2===0){
        const v=facts[mid/2];
        v.central+=t.area;
        if(t.copies>1)v.pairs+=t.area;
      }
      if(len<d&&t.area>1){start.spans++;end.spans++}
    }
  }
  const peaks=Object.fromEntries(phaseCues.map(name=>[name,Math.max(...facts.map(t=>t[name]))]));
  return facts.map(t=>encode(Object.fromEntries(phaseCues.map(key=>[key,t[key]>0&&t[key]===peaks[key]])),phaseCues));
}
export function separate(candidates,masks,tree){
  const scored=candidates.map(offset=>{
    const guards=[],mask=masks[offset];
    return {offset,mask,guards,score:phaseScore(tree,mask,guards)};
  }).sort((a,b)=>b.score-a.score);
  const [first,second]=scored;
  return {scored,selected:first.score>.5&&first.score>second.score?first.offset:undefined};
}

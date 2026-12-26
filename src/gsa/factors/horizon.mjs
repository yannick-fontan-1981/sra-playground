// A consequence may be instantaneous, alter the rate of change or
// both. Compile each choice into a contribution to *every later bound*.
// The same balance solver also handles sparse, signed coupling between
// resources. Inputs are independent of the encoding of commands.
import {solve} from './balance.mjs';

export function consequence(entry,j,elapsed){
 return (entry.impulse?.[j]??0)+(entry.rate?.[j]??0)*elapsed;
}
export function advance(state,decision){
 const {values,rate=[]}=state;
 const velocity=values.map((_,j)=>(rate[j]??0)+(decision.rate?.[j]??0));
 return {rate:velocity,values:values.map((v,j)=>v+velocity[j]+(decision.impulse?.[j]??0))};
}
export function horizon(state,sequence,{accept,limit,finalOnly=false}={}){
 const {values,limits,rate=[]}=state;
 if(!sequence.length||!values.length||values.length!==limits.length)return;
 const bounds=sequence.map((_,turn)=>!finalOnly||turn===sequence.length-1?
   limits.map(([lo,hi],j)=>{
     const background=values[j]+(turn+1)*(rate[j]??0);
     return [lo-background,hi-background];
   }):[]);
 const domains=sequence.map((options,start)=>options.map(item=>{
   const terms=[];
   for(let k=start;k<sequence.length;k++){
     for(let j=0;j<bounds[k].length;j++){
       const v=consequence(item,j,k-start+1);
       if(v)terms.push([(finalOnly?0:k*values.length)+j,v]);
     }
   }
   return {item,terms};
 }));
 const result=solve(domains,bounds.flat(),{limit,accept:accept?choices=>accept(choices.map(t=>t.item)):undefined});
 if(!result)return;
 const choice=result.choice.map(t=>t.item);
 const predictions=[];
 let current=state;
 for(const q of choice){
   current=advance(current,q);predictions.push(current);
 }
 return {...result,choice,predictions};
}
